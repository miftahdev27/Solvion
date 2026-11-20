import { eq, inArray } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { projects } from "@/db/schema";
import { done, guarded } from "@/lib/admin-api";

/** Reorders a subset of projects: the given ids take over the existing sort slots in the given order. */
export async function POST(req: Request) {
  return guarded(req, async () => {
    const { ids } = z.object({ ids: z.array(z.number().int()).max(1000) }).parse(await req.json());
    await db.transaction(async (tx) => {
      const rows = await tx.select({ sort: projects.sort }).from(projects).where(inArray(projects.id, ids));
      const slots = rows.map((r) => r.sort).sort((a, b) => a - b);
      const distinct = new Set(slots).size === slots.length;
      for (let i = 0; i < ids.length; i++) {
        await tx.update(projects).set({ sort: distinct ? slots[i] : i }).where(eq(projects.id, ids[i]));
      }
    });
    return done({});
  });
}
