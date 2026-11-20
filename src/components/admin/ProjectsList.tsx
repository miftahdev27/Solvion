"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { api } from "./api";
import { useToast } from "./Toast";
import { Badge, Btn, inputCls, PageTitle, Spinner } from "./ui";
import { statusTone } from "@/lib/status-tone";

/* eslint-disable @typescript-eslint/no-explicit-any */
type Row = { id: number; slug: string; status: string; title: { bn: string; en: string }; desktopImage: string; featured: boolean; categoryId: number | null };

export function ProjectsList() {
  const toast = useToast();
  const [rows, setRows] = useState<Row[] | null>(null);
  const [cats, setCats] = useState<any[]>([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");

  const load = useCallback(async () => {
    try {
      const p = new URLSearchParams({ page: String(page) });
      if (q) p.set("q", q);
      if (status) p.set("status", status);
      const r = await api<any>(`/api/admin/projects?${p}`);
      setRows(r.items);
      setPages(r.pages);
      setTotal(r.total);
      setCats(r.categories);
    } catch (e) {
      toast.error((e as Error).message);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, q, status]);
  useEffect(() => {
    const t = setTimeout(load, q ? 250 : 0);
    return () => clearTimeout(t);
  }, [load, q]);

  const act = async (fn: () => Promise<unknown>, msg: string) => {
    try {
      await fn();
      toast.success(msg);
      load();
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  const move = (i: number, d: number) => {
    if (!rows) return;
    const n = [...rows];
    const j = i + d;
    if (j < 0 || j >= n.length) return;
    [n[i], n[j]] = [n[j], n[i]];
    setRows(n);
    api("/api/admin/projects/reorder", "POST", { ids: n.map((r) => r.id) }).catch((e) => { toast.error(e.message); load(); });
  };

  return (
    <>
      <PageTitle
        title="Work / Projects"
        desc="Create and manage portfolio projects. A desktop screenshot is required before a project can be published."
        actions={
          <>
            <Link href="/admin/projects/featured" className="inline-flex h-10 items-center rounded-md border border-line px-4 text-sm font-medium hover:border-fg">Featured on homepage</Link>
            <Link href="/admin/projects/new" className="inline-flex h-10 items-center rounded-md bg-fg px-4 text-sm font-medium text-bg hover:opacity-85">+ New project</Link>
          </>
        }
      />
      <div className="mb-4 flex flex-wrap gap-2">
        <input className={`${inputCls} max-w-64`} placeholder="Search projects…" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} />
        <select className={`${inputCls} w-auto`} value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
          <option value="">All statuses</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
          <option value="archived">Archived</option>
        </select>
      </div>

      {!rows ? (
        <div className="grid place-items-center py-16"><Spinner /></div>
      ) : rows.length === 0 ? (
        <div className="rounded-xl border border-dashed border-line p-14 text-center text-sm text-muted">No projects yet. Create your first project to populate the Work page.</div>
      ) : (
        <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-card">
          {rows.map((r, i) => (
            <li key={r.id} className="flex flex-wrap items-center gap-4 px-4 py-3">
              <div className="h-12 w-20 shrink-0 overflow-hidden rounded border border-line bg-surface">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {r.desktopImage && <img src={r.desktopImage} alt="" className="size-full object-cover object-top" />}
              </div>
              <div className="min-w-0 flex-1">
                <Link href={`/admin/projects/${r.id}`} className="block truncate text-sm font-medium hover:underline">{r.title.en || r.title.bn || "(untitled)"}</Link>
                <p className="truncate text-xs text-muted">/{r.slug} · {cats.find((c) => c.id === r.categoryId)?.name.en ?? "No category"}</p>
              </div>
              {r.featured && <Badge tone="gray">★ Featured</Badge>}
              <Badge tone={statusTone(r.status)}>{r.status}</Badge>
              <div className="flex flex-wrap gap-1">
                <Btn size="sm" variant="ghost" aria-label="Move up" disabled={i === 0} onClick={() => move(i, -1)}>↑</Btn>
                <Btn size="sm" variant="ghost" aria-label="Move down" disabled={i === rows.length - 1} onClick={() => move(i, 1)}>↓</Btn>
                <Link href={`/admin/projects/${r.id}`} className="inline-flex h-8 items-center rounded-md border border-line px-3 text-xs font-medium hover:border-fg">Edit</Link>
                <Btn size="sm" variant="outline" onClick={() => act(() => api(`/api/admin/projects/${r.id}`, "PATCH", { status: r.status === "published" ? "draft" : "published" }), r.status === "published" ? "Unpublished" : "Published")}>
                  {r.status === "published" ? "Unpublish" : "Publish"}
                </Btn>
                <Btn size="sm" variant="outline" onClick={() => act(() => api(`/api/admin/projects/${r.id}/duplicate`, "POST"), "Duplicated as draft")}>Duplicate</Btn>
                <Btn size="sm" variant="danger" onClick={() => confirm("Delete this project permanently?") && act(() => api(`/api/admin/projects/${r.id}`, "DELETE"), "Project deleted")}>Delete</Btn>
              </div>
            </li>
          ))}
        </ul>
      )}
      {pages > 1 && (
        <div className="mt-5 flex items-center justify-center gap-3 text-sm">
          <Btn variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</Btn>
          <span className="text-muted">Page {page} of {pages} · {total} projects</span>
          <Btn variant="outline" size="sm" disabled={page >= pages} onClick={() => setPage(page + 1)}>Next</Btn>
        </div>
      )}
    </>
  );
}
