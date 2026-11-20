import { asc, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { projectMedia, projects } from "@/db/schema";
import { done, guarded, json } from "@/lib/admin-api";
import { projectInput, saveProject } from "@/lib/project-service";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(req: Request, ctx: Ctx) {
  return guarded(req, async () => {
    const id = Number((await ctx.params).id);
    const [project] = await db.select().from(projects).where(eq(projects.id, id));
    if (!project) return json({ error: "Not found" }, 404);
    const media = await db.select().from(projectMedia).where(eq(projectMedia.projectId, id)).orderBy(asc(projectMedia.sort), asc(projectMedia.id));
    const all = await db.select({ id: projects.id, title: projects.title, slug: projects.slug }).from(projects);
    return json({ project, media, all });
  });
}

export async function PUT(req: Request, ctx: Ctx) {
  return guarded(req, async () => {
    const id = Number((await ctx.params).id);
    const input = projectInput.parse(await req.json());
    const { project, report } = await saveProject(id, input);
    return done({ id: project.id }, report);
  });
}

/** Quick status change (publish / unpublish / archive) with the same publish rules. */
export async function PATCH(req: Request, ctx: Ctx) {
  return guarded(req, async () => {
    const id = Number((await ctx.params).id);
    const { status } = z.object({ status: z.enum(["draft", "published", "archived"]) }).parse(await req.json());
    const [p] = await db.select().from(projects).where(eq(projects.id, id));
    if (!p) return json({ error: "Not found" }, 404);
    if (status === "published" && !p.desktopImage) return json({ error: "A desktop screenshot is required before publishing." }, 400);
    await db
      .update(projects)
      .set({ status, publishedAt: status === "published" ? p.publishedAt ?? new Date() : p.publishedAt, ...(status !== "published" ? { featured: false, featuredOrder: 0 } : {}) })
      .where(eq(projects.id, id));
    return done({});
  });
}

export async function DELETE(req: Request, ctx: Ctx) {
  return guarded(req, async () => {
    await db.delete(projects).where(eq(projects.id, Number((await ctx.params).id)));
    return done({});
  });
}
