"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { SECTION_TYPES, newSectionData, sectionTypeList } from "@/lib/sections";
import type { L } from "@/lib/i18n";
import { api } from "./api";
import { FieldForm, ImageField, LField } from "./fields";
import { useToast } from "./Toast";
import { Badge, Btn, Card, inputCls, PageTitle, Spinner } from "./ui";
import { statusTone } from "@/lib/status-tone";

/* eslint-disable @typescript-eslint/no-explicit-any */
type Section = { id: string; type: string; variant: string; visible: boolean; data: Record<string, any> };
type Meta = { title: L; seoTitle: L; seoDescription: L; ogImage: string; status: string };
type Load = { page: Meta & { id: number; slug: string }; sections: Section[]; hasDraft: boolean; revisions: { id: number; label: string; createdAt: string }[]; provider: string };

const uid = () => `s-${Math.random().toString(36).slice(2, 9)}`;

export function PageEditor({ id }: { id: number }) {
  const toast = useToast();
  const [data, setData] = useState<Load | null>(null);
  const [sections, setSections] = useState<Section[]>([]);
  const [meta, setMeta] = useState<Meta | null>(null);
  const [hasDraft, setHasDraft] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const [tab, setTab] = useState<"sections" | "settings" | "revisions">("sections");
  const [addType, setAddType] = useState("textImage");
  const [dragIdx, setDragIdx] = useState<number | null>(null);

  const load = useCallback(async () => {
    const r = await api<Load>(`/api/admin/pages/${id}`);
    setData(r);
    setSections(r.sections);
    setMeta({ title: r.page.title, seoTitle: r.page.seoTitle, seoDescription: r.page.seoDescription, ogImage: r.page.ogImage, status: r.page.status });
    setHasDraft(r.hasDraft);
    setDirty(false);
  }, [id]);
  useEffect(() => void load().catch((e) => toast.error(e.message)), [load]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const h = (e: BeforeUnloadEvent) => dirty && e.preventDefault();
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, [dirty]);

  const edit = (next: Section[]) => {
    setSections(next);
    setDirty(true);
  };
  const patch = (i: number, p: Partial<Section>) => edit(sections.map((s, k) => (k === i ? { ...s, ...p } : s)));
  const move = (from: number, to: number) => {
    if (to < 0 || to >= sections.length || from === to) return;
    const n = [...sections];
    const [m] = n.splice(from, 1);
    n.splice(to, 0, m);
    edit(n);
  };

  async function run(action: "save-draft" | "publish" | "discard-draft", label: string) {
    setBusy(action);
    try {
      const r = await api<{ sections: Section[] }>(`/api/admin/pages/${id}`, "PUT", { action, sections });
      setSections(r.sections);
      setHasDraft(action === "save-draft");
      setDirty(false);
      r.warnings?.forEach(toast.warn);
      toast.success(label);
      await load();
      return true;
    } catch (e) {
      toast.error((e as Error).message);
      return false;
    } finally {
      setBusy("");
    }
  }

  async function preview(lang: "en" | "bn") {
    if (dirty && !(await run("save-draft", "Draft saved"))) return;
    const slug = data?.page.slug;
    window.open(`/${lang}${slug === "home" ? "" : `/${slug}`}?preview=1`, "_blank");
  }

  async function saveMeta() {
    setBusy("meta");
    try {
      const r = await api<{ meta: Meta }>(`/api/admin/pages/${id}`, "PUT", { action: "meta", meta });
      setMeta(r.meta);
      r.warnings?.forEach(toast.warn);
      toast.success("Page settings saved");
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setBusy("");
    }
  }

  async function restore(revisionId: number) {
    if (!confirm("Load this revision into your draft? The live page is not changed until you publish.")) return;
    try {
      await api(`/api/admin/pages/${id}`, "PUT", { action: "restore", revisionId });
      toast.success("Revision loaded into draft — review and publish");
      await load();
      setTab("sections");
    } catch (e) {
      toast.error((e as Error).message);
    }
  }

  const typeOptions = useMemo(() => sectionTypeList, []);
  if (!data || !meta) return <div className="grid place-items-center py-20"><Spinner /></div>;

  return (
    <>
      <PageTitle
        title={`Edit page: ${data.page.title.en || data.page.title.bn}`}
        desc={`/${data.page.slug === "home" ? "" : data.page.slug} · Changes stay in a private draft until you publish.`}
        actions={
          <>
            <Btn variant="outline" onClick={() => preview("en")}>Preview EN ↗</Btn>
            <Btn variant="outline" onClick={() => preview("bn")}>Preview BN ↗</Btn>
            {hasDraft && <Btn variant="ghost" onClick={() => confirm("Discard the draft and return to the published version?") && run("discard-draft", "Draft discarded")}>Discard draft</Btn>}
            <Btn variant="outline" disabled={!!busy || !dirty} onClick={() => run("save-draft", "Draft saved")}>{busy === "save-draft" && <Spinner />} Save draft</Btn>
            <Btn disabled={!!busy || (!dirty && !hasDraft)} onClick={() => run("publish", "Published — the website is updated")}>{busy === "publish" && <Spinner />} Publish</Btn>
          </>
        }
      />
      <div className="mb-5 flex flex-wrap items-center gap-2">
        <Badge tone={statusTone(meta.status)}>{meta.status}</Badge>
        {hasDraft && <Badge tone="amber">Unpublished draft</Badge>}
        {dirty && <Badge tone="red">Unsaved changes</Badge>}
      </div>

      <div className="mb-6 flex gap-1 border-b border-line">
        {(["sections", "settings", "revisions"] as const).map((t) => (
          <button key={t} onClick={() => setTab(t)} className={`-mb-px border-b-2 px-4 py-2 text-sm capitalize ${tab === t ? "border-fg font-medium" : "border-transparent text-muted"}`}>
            {t === "settings" ? "Page settings & SEO" : t}
          </button>
        ))}
      </div>

      {tab === "sections" && (
        <div className="space-y-3">
          {sections.length === 0 && <div className="rounded-xl border border-dashed border-line p-10 text-center text-sm text-muted">This page has no sections yet.</div>}
          {sections.map((s, i) => {
            const def = SECTION_TYPES[s.type];
            const isOpen = open === s.id;
            return (
              <div
                key={s.id}
                draggable
                onDragStart={() => setDragIdx(i)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => {
                  if (dragIdx !== null) move(dragIdx, i);
                  setDragIdx(null);
                }}
                className={`rounded-xl border bg-card ${dragIdx === i ? "opacity-40" : ""} ${s.visible ? "border-line" : "border-dashed border-line"}`}
              >
                <div className="flex flex-wrap items-center gap-3 px-4 py-3">
                  <span className="cursor-grab select-none text-muted" title="Drag to reorder" aria-hidden>⋮⋮</span>
                  <button className="min-w-0 flex-1 text-left" onClick={() => setOpen(isOpen ? null : s.id)} aria-expanded={isOpen}>
                    <p className="truncate text-sm font-medium">{def?.label ?? s.type}</p>
                    <p className="truncate text-xs text-muted">{(s.data.title?.en || s.data.headline?.en || s.data.eyebrow?.en || s.data.title?.bn || "") as string}</p>
                  </button>
                  {!s.visible && <Badge tone="amber">Hidden</Badge>}
                  <div className="flex flex-wrap gap-1">
                    <Btn size="sm" variant="ghost" aria-label="Move up" disabled={i === 0} onClick={() => move(i, i - 1)}>↑</Btn>
                    <Btn size="sm" variant="ghost" aria-label="Move down" disabled={i === sections.length - 1} onClick={() => move(i, i + 1)}>↓</Btn>
                    <Btn size="sm" variant="outline" onClick={() => patch(i, { visible: !s.visible })}>{s.visible ? "Hide" : "Show"}</Btn>
                    <Btn size="sm" variant="outline" onClick={() => { const c = { ...structuredClone(s), id: uid() }; edit([...sections.slice(0, i + 1), c, ...sections.slice(i + 1)]); setOpen(c.id); }}>Duplicate</Btn>
                    <Btn size="sm" variant="outline" onClick={() => setOpen(isOpen ? null : s.id)}>{isOpen ? "Close" : "Edit"}</Btn>
                    <Btn size="sm" variant="danger" onClick={() => confirm("Delete this section?") && edit(sections.filter((_, k) => k !== i))}>Delete</Btn>
                  </div>
                </div>
                {isOpen && def && (
                  <div className="space-y-5 border-t border-line p-5">
                    {def.variants.length > 1 && (
                      <label className="block text-xs font-medium">Layout variant
                        <select className={`${inputCls} mt-1.5 max-w-xs`} value={s.variant} onChange={(e) => patch(i, { variant: e.target.value })}>
                          {def.variants.map((v) => <option key={v.value} value={v.value}>{v.label}</option>)}
                        </select>
                      </label>
                    )}
                    <p className="text-xs text-muted">{def.description}</p>
                    <FieldForm defs={def.fields} value={s.data} onChange={(d) => patch(i, { data: d })} />
                  </div>
                )}
              </div>
            );
          })}

          <Card className="mt-6">
            <div className="flex flex-wrap items-end gap-3">
              <label className="block text-xs font-medium">Add a section
                <select className={`${inputCls} mt-1.5 w-64`} value={addType} onChange={(e) => setAddType(e.target.value)}>
                  {typeOptions.map((t) => <option key={t.type} value={t.type}>{t.label}</option>)}
                </select>
              </label>
              <Btn onClick={() => { const n: Section = { id: uid(), type: addType, variant: SECTION_TYPES[addType].variants[0].value, visible: true, data: newSectionData(addType) }; edit([...sections, n]); setOpen(n.id); }}>+ Add section</Btn>
            </div>
          </Card>
        </div>
      )}

      {tab === "settings" && (
        <Card>
          <div className="space-y-5">
            <LField label="Page title" required value={meta.title} onChange={(v) => setMeta({ ...meta, title: v })} />
            <LField label="SEO title" value={meta.seoTitle} onChange={(v) => setMeta({ ...meta, seoTitle: v })} />
            <LField label="SEO description" multiline value={meta.seoDescription} onChange={(v) => setMeta({ ...meta, seoDescription: v })} />
            <ImageField label="Social sharing image" value={meta.ogImage} onChange={(v) => setMeta({ ...meta, ogImage: v })} />
            <label className="block text-xs font-medium">Status
              <select className={`${inputCls} mt-1.5 max-w-xs`} value={meta.status} onChange={(e) => setMeta({ ...meta, status: e.target.value })}>
                <option value="published">Published</option>
                <option value="draft">Draft (hidden from visitors)</option>
                <option value="archived">Archived (hidden from visitors)</option>
              </select>
            </label>
            <Btn onClick={saveMeta} disabled={busy === "meta"}>{busy === "meta" && <Spinner />} Save page settings</Btn>
          </div>
        </Card>
      )}

      {tab === "revisions" && (
        <Card title="Revision history">
          <p className="mb-4 text-sm text-muted">A snapshot of the live page is saved each time you publish. Restoring loads a revision into your draft — it never changes the live page directly.</p>
          {data.revisions.length === 0 ? <p className="text-sm text-muted">No revisions yet.</p> : (
            <ul className="divide-y divide-line">
              {data.revisions.map((r) => (
                <li key={r.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                  <span>{r.label || "Revision"} · <span className="text-muted">{new Date(r.createdAt).toLocaleString()}</span></span>
                  <Btn size="sm" variant="outline" onClick={() => restore(r.id)}>Restore to draft</Btn>
                </li>
              ))}
            </ul>
          )}
        </Card>
      )}
    </>
  );
}
