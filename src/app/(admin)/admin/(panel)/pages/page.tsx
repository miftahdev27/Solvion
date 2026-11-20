import Link from "next/link";
import { asc } from "drizzle-orm";
import { db } from "@/db";
import { pages } from "@/db/schema";
import { Badge, PageTitle } from "@/components/admin/ui";
import { statusTone } from "@/lib/status-tone";

export const dynamic = "force-dynamic";

export default async function PagesList() {
  const rows = await db.select().from(pages).orderBy(asc(pages.id));
  return (
    <>
      <PageTitle title="Pages" desc="Each page is built from reusable sections. Edit text, images, buttons, order and visibility — then preview and publish." />
      <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-card">
        {rows.map((p) => (
          <li key={p.id} className="flex flex-wrap items-center gap-4 px-5 py-4">
            <div className="min-w-0 flex-1">
              <p className="font-medium">{p.title.en || p.title.bn}</p>
              <p className="text-xs text-muted">/{p.slug === "home" ? "" : p.slug}</p>
            </div>
            {p.draftSections && <Badge tone="amber">Unpublished draft</Badge>}
            <Badge tone={statusTone(p.status)}>{p.status}</Badge>
            <Link href={`/admin/pages/${p.id}`} className="rounded-md bg-fg px-4 py-2 text-sm font-medium text-bg hover:opacity-85">Edit</Link>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-xs text-muted">The Work page grid, Services page list and FAQ content come from Projects, Services and FAQs. Project detail pages are managed under Work / Projects.</p>
    </>
  );
}
