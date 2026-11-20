import "server-only";
import { unstable_cache } from "next/cache";
import { and, asc, eq } from "drizzle-orm";
import { db } from "@/db";
import {
  faqs,
  navigationItems,
  pageSections,
  pages,
  projectCategories,
  projectMedia,
  projects,
  services,
  testimonials,
  type StoredSection,
} from "@/db/schema";
import { CONTENT_TAG } from "@/lib/revalidate";
import { ensureSeeded } from "@/lib/seed";
import { loc, type Lang } from "@/lib/i18n";

const cached = <A extends unknown[], R>(key: string, fn: (...a: A) => Promise<R>) =>
  unstable_cache(fn, [key], { tags: [CONTENT_TAG], revalidate: 300 });

/* ---------- pages ---------- */
async function loadPage(slug: string, preview: boolean) {
  await ensureSeeded();
  const [page] = await db.select().from(pages).where(eq(pages.slug, slug));
  if (!page) return null;
  if (!preview && page.status !== "published") return null;
  let sections: StoredSection[];
  if (preview && page.draftSections) {
    sections = page.draftSections;
  } else {
    const rows = await db.select().from(pageSections).where(eq(pageSections.pageId, page.id)).orderBy(asc(pageSections.sort));
    sections = rows.map((r) => ({ id: r.uid, type: r.type, variant: r.variant, visible: r.visible, data: r.data }));
  }
  return { page, sections };
}
const loadPageCached = cached("page", (slug: string) => loadPage(slug, false));
export const getPage = (slug: string, preview = false) => (preview ? loadPage(slug, true) : loadPageCached(slug));

/* ---------- small collections ---------- */
export const getServices = cached("services", async () => {
  await ensureSeeded();
  return db.select().from(services).where(eq(services.visible, true)).orderBy(asc(services.sort), asc(services.id));
});
export const getFaqs = cached("faqs", async () => {
  await ensureSeeded();
  return db.select().from(faqs).where(eq(faqs.visible, true)).orderBy(asc(faqs.sort), asc(faqs.id));
});
export const getNav = cached("nav", async (location: string) => {
  await ensureSeeded();
  return db
    .select()
    .from(navigationItems)
    .where(and(eq(navigationItems.location, location), eq(navigationItems.visible, true)))
    .orderBy(asc(navigationItems.sort), asc(navigationItems.id));
});
export const getCategories = cached("categories", async () => {
  await ensureSeeded();
  return db.select().from(projectCategories).orderBy(asc(projectCategories.sort), asc(projectCategories.id));
});
export const getTestimonials = cached("testimonials", async () =>
  db.select().from(testimonials).where(eq(testimonials.visible, true)).orderBy(asc(testimonials.sort), asc(testimonials.id)),
);

/* ---------- projects ---------- */
export type PublicProject = {
  id: number;
  slug: string;
  title: string;
  category: string;
  categorySlug: string;
  description: string;
  long: string;
  image: string;
  cover: string;
  year: number | null;
  tech: string[];
  status: string;
  liveUrl: string;
  liveLabel: string;
  showLive: boolean;
};

type ProjectRow = typeof projects.$inferSelect;
type CatRow = typeof projectCategories.$inferSelect;

export function toPublic(p: ProjectRow, cat: CatRow | undefined, lang: Lang): PublicProject {
  return {
    id: p.id,
    slug: p.slug,
    title: loc(p.title, lang),
    category: cat ? loc(cat.name, lang) : "",
    categorySlug: cat?.slug ?? "",
    description: loc(p.shortDescription, lang),
    long: loc(p.longDescription, lang),
    image: p.desktopImage,
    cover: p.coverImage || p.desktopImage,
    year: p.year,
    tech: p.technologies,
    status: p.projectStatus,
    liveUrl: p.liveUrl,
    liveLabel: loc(p.liveLabel, lang),
    showLive: p.showLiveButton && !!p.liveUrl,
  };
}

async function loadProjects(opts: { featured?: boolean; preview?: boolean }) {
  await ensureSeeded();
  const cats = await db.select().from(projectCategories);
  const catMap = new Map(cats.map((c) => [c.id, c]));
  const where = [] as ReturnType<typeof eq>[];
  if (!opts.preview) where.push(eq(projects.status, "published"));
  if (opts.featured) where.push(eq(projects.featured, true));
  const rows = await db
    .select()
    .from(projects)
    .where(where.length ? and(...where) : undefined)
    .orderBy(opts.featured ? asc(projects.featuredOrder) : asc(projects.sort), asc(projects.id))
    .limit(opts.featured ? 4 : 500);
  return rows.map((p) => ({ row: p, cat: p.categoryId ? catMap.get(p.categoryId) : undefined }));
}
const loadProjectsCached = cached("projects", (featured: boolean) => loadProjects({ featured }));

export async function getProjects(lang: Lang, opts: { featured?: boolean; preview?: boolean } = {}): Promise<PublicProject[]> {
  const rows = opts.preview ? await loadProjects(opts) : await loadProjectsCached(!!opts.featured);
  return rows.map((r) => toPublic(r.row, r.cat, lang));
}

export async function getProjectDetail(slug: string, preview: boolean) {
  await ensureSeeded();
  const [row] = await db.select().from(projects).where(eq(projects.slug, slug));
  if (!row || (!preview && row.status !== "published")) return null;
  const [cats, media, published] = await Promise.all([
    db.select().from(projectCategories),
    db.select().from(projectMedia).where(eq(projectMedia.projectId, row.id)).orderBy(asc(projectMedia.sort), asc(projectMedia.id)),
    db.select().from(projects).where(eq(projects.status, "published")).orderBy(asc(projects.sort), asc(projects.id)),
  ]);
  const catMap = new Map(cats.map((c) => [c.id, c]));
  const idx = published.findIndex((p) => p.id === row.id);
  const prev = idx > 0 ? published[idx - 1] : published.length > 1 && idx === 0 ? published[published.length - 1] : null;
  const next = idx >= 0 && idx < published.length - 1 ? published[idx + 1] : published.length > 1 ? published[0] : null;
  const relatedRows = row.relatedIds.length
    ? published.filter((p) => row.relatedIds.includes(p.id) && p.id !== row.id)
    : published.filter((p) => p.id !== row.id && p.categoryId && p.categoryId === row.categoryId).slice(0, 3);
  return {
    row,
    category: row.categoryId ? catMap.get(row.categoryId) : undefined,
    media,
    prev: prev && prev.id !== row.id ? { row: prev, cat: prev.categoryId ? catMap.get(prev.categoryId) : undefined } : null,
    next: next && next.id !== row.id ? { row: next, cat: next.categoryId ? catMap.get(next.categoryId) : undefined } : null,
    related: relatedRows.map((p) => ({ row: p, cat: p.categoryId ? catMap.get(p.categoryId) : undefined })),
  };
}

export async function getSitemapData() {
  await ensureSeeded();
  const [pg, pr] = await Promise.all([
    db.select({ slug: pages.slug, updatedAt: pages.updatedAt }).from(pages).where(eq(pages.status, "published")),
    db.select({ slug: projects.slug, updatedAt: projects.updatedAt }).from(projects).where(eq(projects.status, "published")),
  ]);
  return { pages: pg, projects: pr };
}

