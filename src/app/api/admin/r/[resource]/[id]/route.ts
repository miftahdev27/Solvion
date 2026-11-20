import { eq } from "drizzle-orm";
import { db } from "@/db";
import { done, guarded, json } from "@/lib/admin-api";
import { RESOURCES } from "@/lib/resources";
import { translateDeep } from "@/lib/translate";

type Ctx = { params: Promise<{ resource: string; id: string }> };

export async function PUT(req: Request, ctx: Ctx) {
  return guarded(req, async () => {
    const { resource, id } = await ctx.params;
    const cfg = RESOURCES[resource];
    if (!cfg) return json({ error: "Unknown resource" }, 404);
    const body = cfg.schema.parse(await req.json());
    const { value, report } = await translateDeep(body, { type: cfg.entity, id });
    const [row] = await db.update(cfg.table).set(value).where(eq(cfg.table.id, Number(id))).returning();
    if (!row) return json({ error: "Not found" }, 404);
    return done({ item: row }, report);
  });
}

export async function DELETE(req: Request, ctx: Ctx) {
  return guarded(req, async () => {
    const { resource, id } = await ctx.params;
    const cfg = RESOURCES[resource];
    if (!cfg) return json({ error: "Unknown resource" }, 404);
    await db.delete(cfg.table).where(eq(cfg.table.id, Number(id)));
    return done({});
  });
}
