import { desc, and, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { contentRevisions, pageSections, pages, type StoredSection } from "@/db/schema";
import { done, guarded, json, Lz } from "@/lib/admin-api";
import { SECTION_TYPES } from "@/lib/sections";
import { translateDeep, translationProvider } from "@/lib/translate";

type Ctx = { params: Promise<{ id: string }> };

const sectionSchema = z.object({
  id: z.string().min(1).max(60),
  type: z.string().refine((t) => t in SECTION_TYPES, "Unknown section type"),
  variant: z.string().max(40),
  visible: z.boolean(),
  data: z.record(z.string(), z.unknown()),
});
const sectionsSchema = z.array(sectionSchema).max(60);

async function publishedSections(pageId: number): Promise<StoredSection[]> {
  const rows = await db.select().from(pageSections).where(eq(pageSections.pageId, pageId)).orderBy(pageSections.sort);
  return rows.map((r) => ({ id: r.uid, type: r.type, variant: r.variant, visible: r.visible, data: r.data }));
}

export async function GET(req: Request, ctx: Ctx) {
  return guarded(req, async () => {
    const id = Number((await ctx.params).id);
    const [page] = await db.select().from(pages).where(eq(pages.id, id));
    if (!page) return json({ error: "Not found" }, 404);
    const published = await publishedSections(id);
    const revisions = await db
      .select({ id: contentRevisions.id, label: contentRevisions.label, createdAt: contentRevisions.createdAt })
      .from(contentRevisions)
      .where(and(eq(contentRevisions.entityType, "page"), eq(contentRevisions.entityId, id)))
      .orderBy(desc(contentRevisions.createdAt))
      .limit(20);
    return json({
      page,
      sections: page.draftSections ?? published,
      hasDraft: !!page.draftSections,
      revisions,
      provider: translationProvider(),
    });
  });
}

const metaSchema = z.object({
  title: Lz,
  seoTitle: Lz,
  seoDescription: Lz,
  ogImage: z.string().max(600),
  status: z.enum(["draft", "published", "archived"]),
});

const body = z.discriminatedUnion("action", [
  z.object({ action: z.literal("save-draft"), sections: sectionsSchema }),
  z.object({ action: z.literal("publish"), sections: sectionsSchema }),
  z.object({ action: z.literal("discard-draft") }),
  z.object({ action: z.literal("meta"), meta: metaSchema }),
  z.object({ action: z.literal("restore"), revisionId: z.number().int() }),
]);

export async function PUT(req: Request, ctx: Ctx) {
  return guarded(req, async () => {
    const id = Number((await ctx.params).id);
    const [page] = await db.select().from(pages).where(eq(pages.id, id));
    if (!page) return json({ error: "Not found" }, 404);
    const b = body.parse(await req.json());

    if (b.action === "save-draft") {
      const { value, report } = await translateDeep(b.sections, { type: "page", id });
      await db.update(pages).set({ draftSections: value, draftUpdatedAt: new Date() }).where(eq(pages.id, id));
      return done({ sections: value }, report);
    }

    if (b.action === "publish") {
      const { value, report } = await translateDeep(b.sections, { type: "page", id });
      const current = await publishedSections(id);
      await db.transaction(async (tx) => {
        await tx.insert(contentRevisions).values({ entityType: "page", entityId: id, label: "Before publish", snapshot: current });
        await tx.delete(pageSections).where(eq(pageSections.pageId, id));
        if (value.length) {
          await tx.insert(pageSections).values(
            value.map((s, i) => ({ pageId: id, uid: s.id, type: s.type, variant: s.variant, visible: s.visible, data: s.data, sort: i })),
          );
        }
        await tx.update(pages).set({ draftSections: null, draftUpdatedAt: null }).where(eq(pages.id, id));
      });
      return done({ sections: value }, report);
    }

    if (b.action === "discard-draft") {
      await db.update(pages).set({ draftSections: null, draftUpdatedAt: null }).where(eq(pages.id, id));
      return done({ sections: await publishedSections(id) });
    }

    if (b.action === "restore") {
      const [rev] = await db.select().from(contentRevisions).where(and(eq(contentRevisions.id, b.revisionId), eq(contentRevisions.entityId, id)));
      if (!rev) return json({ error: "Revision not found" }, 404);
      const sections = sectionsSchema.parse(rev.snapshot);
      // Restoring never touches the live page: it is loaded into the draft for review.
      await db.update(pages).set({ draftSections: sections, draftUpdatedAt: new Date() }).where(eq(pages.id, id));
      return done({ sections });
    }

    const { value, report } = await translateDeep(b.meta, { type: "page-meta", id });
    await db
      .update(pages)
      .set({ title: value.title, seoTitle: value.seoTitle, seoDescription: value.seoDescription, ogImage: value.ogImage, status: value.status })
      .where(eq(pages.id, id));
    return done({ meta: value }, report);
  });
}
