import { and, desc, eq, ilike, or, sql, asc } from "drizzle-orm";
import { db } from "@/db";
import { projectCategories, projects } from "@/db/schema";
import { done, guarded, json } from "@/lib/admin-api";
import { projectInput, saveProject } from "@/lib/project-service";

export async function GET(req: Request) {
  return guarded(req, async () => {
    const u = new URL(req.url);
    const page = Math.max(1, Number(u.searchParams.get("page") ?? 1));
    const size = 12;
    const q = u.searchParams.get("q")?.trim();
    const status = u.searchParams.get("status");
    const where = and(
      q ? or(ilike(projects.slug, `%${q}%`), sql`${projects.title}->>'bn' ilike ${"%" + q + "%"}`, sql`${projects.title}->>'en' ilike ${"%" + q + "%"}`) : undefined,
      status && ["draft", "published", "archived"].includes(status) ? eq(projects.status, status as "draft") : undefined,
    );
    const [{ n }] = await db.select({ n: sql<number>`count(*)::int` }).from(projects).where(where);
    const rows = await db
      .select({
        id: projects.id,
        slug: projects.slug,
        status: projects.status,
        title: projects.title,
        desktopImage: projects.desktopImage,
        featured: projects.featured,
        sort: projects.sort,
        categoryId: projects.categoryId,
        updatedAt: projects.updatedAt,
      })
      .from(projects)
      .where(where)
      .orderBy(asc(projects.sort), desc(projects.id))
      .limit(size)
      .offset((page - 1) * size);
    const cats = await db.select().from(projectCategories);
    return json({ items: rows, total: n, page, pages: Math.max(1, Math.ceil(n / size)), categories: cats });
  });
}

export async function POST(req: Request) {
  return guarded(req, async () => {
    const input = projectInput.parse(await req.json());
    const { project, report } = await saveProject(null, input);
    return done({ id: project.id }, report);
  });
}

