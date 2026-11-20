import { asc, eq, inArray } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { projects } from "@/db/schema";
import { done, guarded, json } from "@/lib/admin-api";

export async function GET(req: Request) {
  return guarded(req, async () => {
    const all = await db
      .select({ id: projects.id, title: projects.title, status: projects.status, featured: projects.featured, featuredOrder: projects.featuredOrder, desktopImage: projects.desktopImage })
      .from(projects)
      .orderBy(asc(projects.featuredOrder), asc(projects.id));
    return json({ projects: all });
  });
}

/** Replace the whole featured selection (max 4, published only), in order. */
export async function PUT(req: Request) {
  return guarded(req, async () => {
    const { ids } = z.object({ ids: z.array(z.number().int()).max(4) }).parse(await req.json());
    if (new Set(ids).size !== ids.length) return json({ error: "Duplicate project selected." }, 400);
    if (ids.length) {
      const rows = await db.select({ id: projects.id, status: projects.status }).from(projects).where(inArray(projects.id, ids));
      if (rows.length !== ids.length || rows.some((r) => r.status !== "published")) return json({ error: "Only published projects can be featured." }, 400);
    }
    await db.transaction(async (tx) => {
      await tx.update(projects).set({ featured: false, featuredOrder: 0 });
      for (let i = 0; i < ids.length; i++) await tx.update(projects).set({ featured: true, featuredOrder: i }).where(eq(projects.id, ids[i]));
    });
    return done({});
  });
}
