import "server-only";
import { createHmac, createHash, timingSafeEqual } from "node:crypto";
import { cookies, headers } from "next/headers";
import { db } from "@/db";
import { loginAttempts } from "@/db/schema";
import { eq } from "drizzle-orm";

export const SESSION_COOKIE = "sv_admin";
const SESSION_TTL_MS = 1000 * 60 * 60 * 12;
const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000;
const LOCK_MS = 15 * 60 * 1000;

function secret(): string {
  const s = process.env.ADMIN_SESSION_SECRET;
  if (s && s.length >= 16) return s;
  // Fallback derived from the password so sessions still work if the secret is missing.
  return createHash("sha256")
    .update(`solvion-session:${process.env.ADMIN_PASSWORD ?? ""}`)
    .digest("hex");
}

const sign = (payload: string) => createHmac("sha256", secret()).update(payload).digest("base64url");

export function safeEqual(a: string, b: string): boolean {
  const ha = createHash("sha256").update(a).digest();
  const hb = createHash("sha256").update(b).digest();
  return timingSafeEqual(ha, hb);
}

export function adminConfigured(): boolean {
  return Boolean(process.env.ADMIN_PASSWORD);
}

export function verifyPassword(input: string): boolean {
  const pw = process.env.ADMIN_PASSWORD;
  if (!pw) return false;
  return safeEqual(input, pw);
}

export function createSessionToken(epoch: number): string {
  const payload = `${Date.now() + SESSION_TTL_MS}.${epoch}`;
  return `${payload}.${sign(payload)}`;
}

export async function getEpoch(): Promise<number> {
  const { getSettingRaw } = await import("@/lib/settings");
  const sec = await getSettingRaw("security");
  return Number((sec as { epoch?: number } | null)?.epoch ?? 0);
}

export async function verifySessionToken(token: string | undefined): Promise<boolean> {
  if (!token) return false;
  const parts = token.split(".");
  if (parts.length !== 3) return false;
  const [exp, epoch, sig] = parts;
  const expected = sign(`${exp}.${epoch}`);
  if (!safeEqual(sig, expected)) return false;
  if (Number(exp) < Date.now()) return false;
  return Number(epoch) === (await getEpoch());
}

export async function isAdmin(): Promise<boolean> {
  if (!adminConfigured()) return false;
  const jar = await cookies();
  return verifySessionToken(jar.get(SESSION_COOKIE)?.value);
}

export async function setSessionCookie() {
  const jar = await cookies();
  jar.set(SESSION_COOKIE, createSessionToken(await getEpoch()), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_TTL_MS / 1000,
  });
}

export async function clearSessionCookie() {
  const jar = await cookies();
  jar.delete(SESSION_COOKIE);
}

/** Throws a Response-able error when not authorized. Use inside API route handlers. */
export async function requireAdmin(): Promise<Response | null> {
  if (await isAdmin()) return null;
  return Response.json({ error: "Unauthorized" }, { status: 401 });
}

export async function clientIp(): Promise<string> {
  const h = await headers();
  return (h.get("x-forwarded-for")?.split(",")[0] ?? h.get("x-real-ip") ?? "local").trim();
}

export async function checkRateLimit(ip: string): Promise<{ blocked: boolean; retryAfter: number }> {
  const [row] = await db.select().from(loginAttempts).where(eq(loginAttempts.ip, ip));
  if (row?.lockedUntil && row.lockedUntil.getTime() > Date.now()) {
    return { blocked: true, retryAfter: Math.ceil((row.lockedUntil.getTime() - Date.now()) / 1000) };
  }
  return { blocked: false, retryAfter: 0 };
}

export async function recordFailure(ip: string) {
  const now = new Date();
  const [row] = await db.select().from(loginAttempts).where(eq(loginAttempts.ip, ip));
  if (!row || now.getTime() - row.firstAttemptAt.getTime() > WINDOW_MS) {
    await db
      .insert(loginAttempts)
      .values({ ip, count: 1, firstAttemptAt: now, lockedUntil: null })
      .onConflictDoUpdate({
        target: loginAttempts.ip,
        set: { count: 1, firstAttemptAt: now, lockedUntil: null },
      });
    return;
  }
  const count = row.count + 1;
  await db
    .update(loginAttempts)
    .set({ count, lockedUntil: count >= MAX_ATTEMPTS ? new Date(now.getTime() + LOCK_MS) : null })
    .where(eq(loginAttempts.ip, ip));
}

export async function clearFailures(ip: string) {
  await db.delete(loginAttempts).where(eq(loginAttempts.ip, ip));
}
