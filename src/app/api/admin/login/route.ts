import { z } from "zod";
import { adminConfigured, checkRateLimit, clearFailures, clientIp, recordFailure, setSessionCookie, verifyPassword } from "@/lib/auth";

export async function POST(req: Request) {
  if (!adminConfigured()) {
    return Response.json({ error: "ADMIN_PASSWORD is not configured on the server." }, { status: 503 });
  }
  const origin = req.headers.get("origin");
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  if (origin && host && new URL(origin).host !== host) return Response.json({ error: "Blocked" }, { status: 403 });

  const parsed = z.object({ password: z.string().min(1).max(500) }).safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Password required" }, { status: 400 });

  const ip = await clientIp();
  const rl = await checkRateLimit(ip);
  if (rl.blocked) {
    return Response.json(
      { error: `Too many attempts. Try again in ${Math.ceil(rl.retryAfter / 60)} minute(s).` },
      { status: 429, headers: { "Retry-After": String(rl.retryAfter) } },
    );
  }
  if (!verifyPassword(parsed.data.password)) {
    await recordFailure(ip);
    await new Promise((r) => setTimeout(r, 600));
    return Response.json({ error: "Incorrect password." }, { status: 401 });
  }
  await clearFailures(ip);
  await setSessionCookie();
  return Response.json({ ok: true });
}
