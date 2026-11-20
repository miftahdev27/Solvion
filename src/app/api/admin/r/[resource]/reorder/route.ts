import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { done, guarded, json } from "@/lib/admin-api";
import { RESOURCES } from "@/lib/resources";

export async function POST(req: Request, ctx: { params: Promise<{ resource: string }> }) {
  return guarded(req, async () => {
    const cfg = RESOURCES[(await ctx.params).resource];
    if (!cfg) return json({ error: "Unknown resource" }, 404);
    const { ids } = z.object({ ids: z.array(z.number().int()).max(500) }).parse(await req.json());
    await db.transaction(async (tx) => {
      for (let i = 0; i < ids.length; i++) await tx.update(cfg.table).set({ sort: i }).where(eq(cfg.table.id, ids[i]));
    });
    return done({});
  });
}
