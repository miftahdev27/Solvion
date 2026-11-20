import { KEY_RE, publicOrSignedUrl, storageConfigured } from "@/lib/storage";

export const dynamic = "force-dynamic";

/** Media gateway: redirects to the public object URL (or a short-lived signed URL). Bytes never pass through this function. */
export async function GET(_req: Request, ctx: { params: Promise<{ key: string[] }> }) {
  const key = (await ctx.params).key.map(decodeURIComponent).join("/");
  if (!KEY_RE.test(key) || key.includes("..")) return new Response("Not found", { status: 404 });
  if (!storageConfigured()) return new Response("Storage not configured", { status: 503 });
  try {
    const url = await publicOrSignedUrl(key);
    return new Response(null, {
      status: 302,
      headers: { Location: url, "Cache-Control": "public, max-age=600, s-maxage=600" },
    });
  } catch {
    return new Response("Unavailable", { status: 502 });
  }
}
