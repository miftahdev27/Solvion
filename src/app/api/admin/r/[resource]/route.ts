import { asc, sql } from "drizzle-orm";
import { db } from "@/db";
import { done, guarded, json } from "@/lib/admin-api";
import { RESOURCES } from "@/lib/resources";
import { translateDeep } from "@/lib/translate";

type Ctx = { params: Promise<{ resource: string }> };

export async function GET(req: Request, ctx: Ctx) {
  return guarded(req, async () => {
    const cfg = RESOURCES[(await ctx.params).resource];
    if (!cfg) return json({ error: "Unknown resource" }, 404);
    const rows = await db.select().from(cfg.table).orderBy(asc(cfg.table.sort), asc(cfg.table.id));
    return json({ items: rows });
  });
}

export async function POST(req: Request, ctx: Ctx) {
  return guarded(req, async () => {
    const cfg = RESOURCES[(await ctx.params).resource];
    if (!cfg) return json({ error: "Unknown resource" }, 404);
    const body = cfg.schema.parse(await req.json());
    const { value, report } = await translateDeep(body, { type: cfg.entity, id: "new" });
    const maxRows = (await db.select({ max: sql<number>`coalesce(max(${cfg.table.sort}), -1)::int` }).from(cfg.table)) as unknown as { max: number }[];
    const inserted = (await db.insert(cfg.table).values({ ...value, sort: (maxRows[0]?.max ?? -1) + 1 }).returning()) as unknown as Record<string, unknown>[];
    const row = inserted[0];
    return done({ item: row }, report);
  });
}
