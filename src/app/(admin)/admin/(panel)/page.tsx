import Link from "next/link";
import { desc, sql } from "drizzle-orm";
import { db } from "@/db";
import { contentRevisions, faqs, mediaAssets, pages, projects, services, translationMetadata } from "@/db/schema";
import { Badge, Card, PageTitle } from "@/components/admin/ui";
import { storageConfigured } from "@/lib/storage";
import { translationProvider } from "@/lib/translate";

export const dynamic = "force-dynamic";

const fmt = (n: number) => (n > 1073741824 ? `${(n / 1073741824).toFixed(2)} GB` : n > 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.round(n / 1024)} KB`);

export default async function Overview() {
  const [[pc], [pp], [sv], [fq], [pg], [ma], recentProjects, recentRevs, recentTr] = await Promise.all([
    db.select({ n: sql<number>`count(*)::int` }).from(projects),
    db.select({ n: sql<number>`count(*)::int` }).from(projects).where(sql`status = 'published'`),
    db.select({ n: sql<number>`count(*)::int` }).from(services),
    db.select({ n: sql<number>`count(*)::int` }).from(faqs),
    db.select({ n: sql<number>`count(*)::int` }).from(pages),
    db.select({ n: sql<number>`count(*)::int`, bytes: sql<number>`coalesce(sum(size),0)::float8` }).from(mediaAssets),
    db.select({ id: projects.id, title: projects.title, status: projects.status, at: projects.updatedAt }).from(projects).orderBy(desc(projects.updatedAt)).limit(5),
    db.select().from(contentRevisions).orderBy(desc(contentRevisions.createdAt)).limit(5),
    db.select().from(translationMetadata).orderBy(desc(translationMetadata.createdAt)).limit(5),
  ]);
  const provider = translationProvider();
  const activity = [
    ...recentProjects.map((p) => ({ at: p.at, text: `Project “${p.title.en || p.title.bn}” updated (${p.status})`, href: `/admin/projects/${p.id}` })),
    ...recentRevs.map((r) => ({ at: r.createdAt, text: `Page published — revision saved`, href: `/admin/pages/${r.entityId}` })),
    ...recentTr.map((t) => ({ at: t.createdAt, text: `${t.fields} field(s) ${t.status} (${t.entityType})`, href: "/admin/language" })),
  ].sort((a, b) => b.at.getTime() - a.at.getTime()).slice(0, 8);

  const stats = [
    { label: "Projects", value: pc.n, sub: `${pp.n} published`, href: "/admin/projects" },
    { label: "Services", value: sv.n, sub: "managed", href: "/admin/services" },
    { label: "FAQs", value: fq.n, sub: "managed", href: "/admin/faqs" },
    { label: "Pages", value: pg.n, sub: "section-based", href: "/admin/pages" },
    { label: "Media files", value: ma.n, sub: fmt(ma.bytes), href: "/admin/media" },
  ];

  return (
    <>
      <PageTitle title="Overview" desc="Everything you change here is live on the website as soon as it is saved or published." />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        {stats.map((s) => (
          <Link key={s.label} href={s.href} className="rounded-xl border border-line bg-card p-4 transition-colors hover:border-fg">
            <p className="text-xs text-muted">{s.label}</p>
            <p className="mt-1 text-3xl font-semibold tabular-nums tracking-tight">{s.value}</p>
            <p className="text-xs text-muted">{s.sub}</p>
          </Link>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card title="Quick actions" className="lg:col-span-1">
          <div className="grid gap-2 text-sm">
            {[
              ["/admin/projects/new", "+ New project"],
              ["/admin/projects/featured", "Choose featured work"],
              ["/admin/media", "Upload media"],
              ["/admin/pages", "Edit homepage sections"],
              ["/admin/settings", "Contact & WhatsApp"],
            ].map(([h, l]) => (
              <Link key={h} href={h} className="rounded-md border border-line px-3 py-2.5 hover:border-fg">{l}</Link>
            ))}
          </div>
        </Card>
        <Card title="Recent activity" className="lg:col-span-2">
          {activity.length === 0 ? <p className="text-sm text-muted">No activity yet.</p> : (
            <ul className="divide-y divide-line">
              {activity.map((a, i) => (
                <li key={i} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                  <Link href={a.href} className="truncate hover:underline">{a.text}</Link>
                  <span className="shrink-0 text-xs text-muted">{a.at.toLocaleString()}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card title="System status" className="lg:col-span-3">
          <ul className="grid gap-4 text-sm sm:grid-cols-3">
            <li className="flex items-center justify-between gap-3"><span>Neon Object Storage</span>{storageConfigured() ? <Badge tone="green">Connected config</Badge> : <Badge tone="amber">Not configured</Badge>}</li>
            <li className="flex items-center justify-between gap-3"><span>Auto-translation</span>{provider === "none" ? <Badge tone="amber">Not configured</Badge> : <Badge tone="green">{provider}</Badge>}</li>
            <li className="flex items-center justify-between gap-3"><span>Storage used</span><Badge>{fmt(ma.bytes)}</Badge></li>
          </ul>
        </Card>
      </div>
    </>
  );
}
