import { and, desc, eq, ilike, or, sql } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { mediaAssets } from "@/db/schema";
import { guarded, json } from "@/lib/admin-api";
import { LIMITS, PREFIXES, storageConfigured } from "@/lib/storage";

export async function GET(req: Request) {
  return guarded(req, async () => {
    const u = new URL(req.url);
    const page = Math.max(1, Number(u.searchParams.get("page") ?? 1));
    const size = Math.min(60, Number(u.searchParams.get("size") ?? 24));
    const q = u.searchParams.get("q")?.trim();
    const kind = z.enum(["image", "video"]).safeParse(u.searchParams.get("kind"));
    const prefix = u.searchParams.get("prefix");
    const where = and(
      q ? or(ilike(mediaAssets.filename, `%${q}%`), sql`${mediaAssets.alt}->>'en' ilike ${"%" + q + "%"}`, sql`${mediaAssets.alt}->>'bn' ilike ${"%" + q + "%"}`) : undefined,
      kind.success ? eq(mediaAssets.kind, kind.data) : undefined,
      prefix && (PREFIXES as readonly string[]).includes(prefix) ? eq(mediaAssets.prefix, prefix) : undefined,
    );
    const [{ n }] = await db.select({ n: sql<number>`count(*)::int` }).from(mediaAssets).where(where);
    const items = await db.select().from(mediaAssets).where(where).orderBy(desc(mediaAssets.createdAt)).limit(size).offset((page - 1) * size);
    const [stats] = await db.select({ count: sql<number>`count(*)::int`, bytes: sql<number>`coalesce(sum(${mediaAssets.size}),0)::bigint::float8` }).from(mediaAssets);
    return json({
      items,
      total: n,
      page,
      pages: Math.max(1, Math.ceil(n / size)),
      stats,
      configured: storageConfigured(),
      limits: { imageMB: LIMITS.imageBytes / 1048576, videoMB: LIMITS.videoBytes / 1048576, partSize: LIMITS.partSize, multipartThreshold: LIMITS.multipartThreshold },
      prefixes: PREFIXES,
    });
  });
}
