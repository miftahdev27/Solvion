import { eq, sql } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { mediaAssets } from "@/db/schema";
import { done, guarded, json, Lz } from "@/lib/admin-api";
import { deleteObject, keyToUrl, storageConfigured } from "@/lib/storage";
import { translateDeep } from "@/lib/translate";

type Ctx = { params: Promise<{ id: string }> };

async function usageCount(url: string): Promise<number> {
  const p = `%${url}%`;
  const r = await db.execute(sql`select (
    (select count(*) from projects where projects::text like ${p}) +
    (select count(*) from project_media where project_media::text like ${p}) +
    (select count(*) from pages where pages::text like ${p}) +
    (select count(*) from page_sections where page_sections::text like ${p}) +
    (select count(*) from services where services::text like ${p}) +
    (select count(*) from testimonials where testimonials::text like ${p}) +
    (select count(*) from site_settings where site_settings::text like ${p})
  )::int as n`);
  return Number((r.rows[0] as { n: number }).n);
}

export async function PATCH(req: Request, ctx: Ctx) {
  return guarded(req, async () => {
    const id = Number((await ctx.params).id);
    const { alt } = z.object({ alt: Lz }).parse(await req.json());
    const { value, report } = await translateDeep(alt, { type: "media", id });
    const [row] = await db.update(mediaAssets).set({ alt: value }).where(eq(mediaAssets.id, id)).returning();
    return done({ asset: row }, report);
  });
}

export async function DELETE(req: Request, ctx: Ctx) {
  return guarded(req, async () => {
    const id = Number((await ctx.params).id);
    const force = new URL(req.url).searchParams.get("force") === "1";
    const [asset] = await db.select().from(mediaAssets).where(eq(mediaAssets.id, id));
    if (!asset) return json({ error: "Not found" }, 404);
    const used = await usageCount(keyToUrl(asset.key));
    if (used > 0 && !force) {
      return json({ error: `This file is used in ${used} place(s). Remove it from those first, or delete anyway.`, inUse: used }, 409);
    }
    if (storageConfigured()) await deleteObject(asset.key);
    await db.delete(mediaAssets).where(eq(mediaAssets.id, id));
    return done({});
  });
}
