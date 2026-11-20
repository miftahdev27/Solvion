import "server-only";
import { and, eq, ne, sql } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { projectMedia, projects } from "@/db/schema";
import { Lz } from "@/lib/admin-api";
import { translateDeep, type TranslationReport } from "@/lib/translate";

export const projectInput = z
  .object({
    slug: z.string().min(1).max(80).regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Slug: lowercase letters, numbers and hyphens only"),
    status: z.enum(["draft", "published", "archived"]),
    title: Lz,
    shortDescription: Lz,
    longDescription: Lz,
    problem: Lz,
    solution: Lz,
    features: z.array(z.object({ title: Lz, text: Lz })).max(30),
    categoryId: z.number().int().nullable(),
    desktopImage: z.string().max(600),
    coverImage: z.string().max(600),
    liveUrl: z.string().max(500).refine((v) => v === "" || /^https?:\/\/.+/i.test(v), "Live URL must start with http:// or https://"),
    liveLabel: Lz,
    showLiveButton: z.boolean(),
    technologies: z.array(z.string().max(60)).max(40),
    year: z.number().int().min(1990).max(2100).nullable(),
    projectStatus: z.string().max(60),
    seoTitle: Lz,
    seoDescription: Lz,
    ogImage: z.string().max(600),
    relatedIds: z.array(z.number().int()).max(12),
    sectionToggles: z.record(z.string(), z.boolean()),
    featured: z.boolean(),
    media: z
      .array(z.object({ kind: z.enum(["gallery", "desktop", "mobile", "video"]), url: z.string().min(1).max(600), poster: z.string().max(600), caption: Lz }))
      .max(80),
  })
  .superRefine((v, ctx) => {
    if (v.status === "published") {
      if (!v.title.bn.trim()) ctx.addIssue({ code: "custom", path: ["title"], message: "Bengali title is required to publish" });
      if (!v.desktopImage.trim()) ctx.addIssue({ code: "custom", path: ["desktopImage"], message: "A desktop screenshot is required before publishing" });
    }
  });

export type ProjectInput = z.infer<typeof projectInput>;

export async function saveProject(id: number | null, input: ProjectInput): Promise<{ project: typeof projects.$inferSelect; report: TranslationReport }> {
  const { value, report } = await translateDeep(input, { type: "project", id: id ?? "new" });
  const { media, featured, ...fields } = value;

  const project = await db.transaction(async (tx) => {
    let featuredOrder: number | undefined;
    if (featured) {
      const others = await tx
        .select({ id: projects.id, o: projects.featuredOrder })
        .from(projects)
        .where(and(eq(projects.featured, true), id ? ne(projects.id, id) : undefined));
      if (others.length >= 4) throw new Error("Only four projects can be featured on the homepage. Remove one first.");
      featuredOrder = others.length ? Math.max(...others.map((o) => o.o)) + 1 : 0;
    }
    const base = { ...fields, featured };
    let row: typeof projects.$inferSelect;
    if (id) {
      const [prev] = await tx.select().from(projects).where(eq(projects.id, id));
      if (!prev) throw new Error("Project not found");
      [row] = await tx
        .update(projects)
        .set({
          ...base,
          publishedAt: fields.status === "published" ? prev.publishedAt ?? new Date() : prev.publishedAt,
          featuredOrder: featured ? (prev.featured ? prev.featuredOrder : featuredOrder ?? 0) : 0,
        })
        .where(eq(projects.id, id))
        .returning();
    } else {
      const [{ max }] = await tx.select({ max: sql<number>`coalesce(max(${projects.sort}), -1)::int` }).from(projects);
      [row] = await tx
        .insert(projects)
        .values({ ...base, sort: max + 1, featuredOrder: featuredOrder ?? 0, publishedAt: fields.status === "published" ? new Date() : null })
        .returning();
    }
    await tx.delete(projectMedia).where(eq(projectMedia.projectId, row.id));
    if (media.length) await tx.insert(projectMedia).values(media.map((m, i) => ({ ...m, projectId: row.id, sort: i })));
    return row;
  });
  return { project, report };
}

export async function duplicateProject(id: number) {
  const [src] = await db.select().from(projects).where(eq(projects.id, id));
  if (!src) throw new Error("Project not found");
  const media = await db.select().from(projectMedia).where(eq(projectMedia.projectId, id));
  let slug = `${src.slug}-copy`;
  for (let n = 2; (await db.select({ id: projects.id }).from(projects).where(eq(projects.slug, slug))).length; n++) slug = `${src.slug}-copy-${n}`;
  const [{ max }] = await db.select({ max: sql<number>`coalesce(max(${projects.sort}), -1)::int` }).from(projects);
  const { id: _id, createdAt: _c, updatedAt: _u, publishedAt: _p, ...rest } = src;
  void _id; void _c; void _u; void _p;
  const [copy] = await db
    .insert(projects)
    .values({ ...rest, slug, status: "draft", featured: false, featuredOrder: 0, sort: max + 1, publishedAt: null })
    .returning();
  if (media.length) await db.insert(projectMedia).values(media.map(({ id: _m, projectId: _pid, ...m }) => ({ ...m, projectId: copy.id })));
  return copy;
}
