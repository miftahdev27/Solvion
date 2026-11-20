import "server-only";
import { ZodError, z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { revalidateContent } from "@/lib/revalidate";
import type { TranslationReport } from "@/lib/translate";

export const Lz = z.object({
  bn: z.string().max(20000),
  en: z.string().max(20000),
  auto: z.boolean().optional(),
  stale: z.boolean().optional(),
});
/** Bengali is mandatory for anything that is published. */
export const LzReq = Lz.refine((v) => v.bn.trim().length > 0, { message: "Bengali text is required" });

export function json(data: unknown, init?: number | ResponseInit) {
  return Response.json(data, typeof init === "number" ? { status: init } : init);
}

/** Auth + same-origin check + uniform error handling for every admin API handler. */
export async function guarded(req: Request, fn: () => Promise<Response>): Promise<Response> {
  const denied = await requireAdmin();
  if (denied) return denied;
  if (!["GET", "HEAD"].includes(req.method)) {
    const origin = req.headers.get("origin");
    const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
    if (origin && host && new URL(origin).host !== host) return json({ error: "Cross-origin request blocked" }, 403);
  }
  try {
    return await fn();
  } catch (e) {
    if (e instanceof ZodError) {
      return json({ error: "Validation failed: " + e.issues.map((i) => `${i.path.join(".")} ${i.message}`).slice(0, 4).join("; ") }, 400);
    }
    const msg = e instanceof Error ? e.message : "Server error";
    if (/duplicate key|unique/i.test(msg)) return json({ error: "That value is already in use (duplicate slug or key)." }, 409);
    console.error("[admin-api]", msg);
    return json({ error: msg }, 500);
  }
}

export function done(data: Record<string, unknown>, report?: TranslationReport) {
  revalidateContent();
  return json({ ok: true, ...data, warnings: report?.warnings ?? [], translated: report?.translated ?? 0 });
}

export const slugify = (s: string) =>
  s
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
