"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { f } from "@/lib/fields";
import { PROJECT_SECTION_KEYS } from "@/lib/sections";
import type { L } from "@/lib/i18n";
import { api } from "./api";
import { FieldForm, ImageField, LField } from "./fields";
import { useToast } from "./Toast";
import { Badge, Btn, Card, inputCls, PageTitle, Spinner } from "./ui";
import { statusTone } from "@/lib/status-tone";

/* eslint-disable @typescript-eslint/no-explicit-any */
type Media = { kind: "gallery" | "desktop" | "mobile" | "video"; url: string; poster: string; caption: L };
type Form = {
  slug: string; status: string; title: L; shortDescription: L; longDescription: L; problem: L; solution: L;
  features: { title: L; text: L }[]; categoryId: number | null; desktopImage: string; coverImage: string; liveUrl: string; liveLabel: L;
  showLiveButton: boolean; technologies: string[]; year: number | null; projectStatus: string; seoTitle: L; seoDescription: L; ogImage: string;
  relatedIds: number[]; sectionToggles: Record<string, boolean>; featured: boolean; media: Media[];
};
const E = (): L => ({ bn: "", en: "" });
const EMPTY: Form = {
  slug: "", status: "draft", title: E(), shortDescription: E(), longDescription: E(), problem: E(), solution: E(), features: [], categoryId: null,
  desktopImage: "", coverImage: "", liveUrl: "", liveLabel: E(), showLiveButton: true, technologies: [], year: new Date().getFullYear(), projectStatus: "",
  seoTitle: E(), seoDescription: E(), ogImage: "", relatedIds: [], sectionToggles: {}, featured: false, media: [],
};
const KINDS: { kind: Media["kind"]; label: string }[] = [
  { kind: "gallery", label: "Gallery images" },
  { kind: "desktop", label: "Desktop screenshots" },
  { kind: "mobile", label: "Mobile screenshots" },
  { kind: "video", label: "Videos / demonstrations" },
];

export function ProjectEditor({ id }: { id: number | null }) {
  const toast = useToast();
  const router = useRouter();
  const [form, setForm] = useState<Form | null>(id ? null : EMPTY);
  const [cats, setCats] = useState<any[]>([]);
  const [others, setOthers] = useState<{ id: number; title: L; slug: string }[]>([]);
  const [busy, setBusy] = useState("");
  const [slugTouched, setSlugTouched] = useState(!!id);

  useEffect(() => {
    api<any>("/api/admin/r/categories").then((r) => setCats(r.items)).catch(() => {});
    if (!id) return;
    api<any>(`/api/admin/projects/${id}`)
      .then((r) => {
        const { id: _i, createdAt, updatedAt, publishedAt, sort, featuredOrder, ...p } = r.project;
        void _i; void createdAt; void updatedAt; void publishedAt; void sort; void featuredOrder;
        setForm({ ...p, media: r.media.map((m: any) => ({ kind: m.kind, url: m.url, poster: m.poster, caption: m.caption })) });
        setOthers(r.all.filter((x: any) => x.id !== id));
      })
      .catch((e) => toast.error(e.message));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);
  useEffect(() => {
    if (!id) api<any>("/api/admin/projects?page=1").then((r) => setOthers(r.items.map((x: any) => ({ id: x.id, title: x.title, slug: x.slug })))).catch(() => {});
  }, [id]);

  if (!form) return <div className="grid place-items-center py-20"><Spinner /></div>;
  const set = <K extends keyof Form>(k: K, v: Form[K]) => setForm((p) => ({ ...p!, [k]: v }));

  async function save(status?: string, thenPreview = false) {
    setBusy(status ?? "save");
    try {
      const body = { ...form!, status: status ?? form!.status };
      const r = id ? await api<{ id: number }>(`/api/admin/projects/${id}`, "PUT", body) : await api<{ id: number }>("/api/admin/projects", "POST", body);
      r.warnings?.forEach(toast.warn);
      toast.success(body.status === "published" ? "Project published" : "Project saved");
      if (thenPreview) window.open(`/en/work/${body.slug}?preview=1`, "_blank");
      if (!id) router.replace(`/admin/projects/${r.id}`);
      else setForm({ ...form!, status: body.status });
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setBusy("");
    }
  }

  const slugify = (s: string) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

  return (
    <>
      <PageTitle
        title={id ? "Edit project" : "New project"}
        desc="Bengali is required to publish. Leave English empty to have it translated automatically."
        actions={
          <>
            <Link href="/admin/projects" className="inline-flex h-10 items-center rounded-md border border-line px-4 text-sm hover:border-fg">← All projects</Link>
            {form.slug && <Btn variant="outline" onClick={() => save(undefined, true)} disabled={!!busy}>Save & preview ↗</Btn>}
            <Btn variant="outline" onClick={() => save()} disabled={!!busy}>{busy === "save" && <Spinner />} Save</Btn>
            {form.status !== "published" ? (
              <Btn onClick={() => save("published")} disabled={!!busy}>{busy === "published" && <Spinner />} Publish</Btn>
            ) : (
              <Btn variant="outline" onClick={() => save("draft")} disabled={!!busy}>Unpublish</Btn>
            )}
          </>
        }
      />
      <div className="mb-5"><Badge tone={statusTone(form.status)}>{form.status}</Badge></div>

      <div className="space-y-6">
        <Card title="Basics">
          <div className="space-y-5">
            <LField label="Project title" required value={form.title} onChange={(v) => { set("title", v); if (!slugTouched) set("slug", slugify(v.en)); }} />
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-xs font-medium">Slug (URL)
                <input className={`${inputCls} mt-1.5`} value={form.slug} onChange={(e) => { setSlugTouched(true); set("slug", slugify(e.target.value)); }} placeholder="my-project" />
                <span className="mt-1 block text-[11px] text-muted">/work/{form.slug || "…"}</span>
              </label>
              <label className="block text-xs font-medium">Category
                <select className={`${inputCls} mt-1.5`} value={form.categoryId ?? ""} onChange={(e) => set("categoryId", e.target.value ? Number(e.target.value) : null)}>
                  <option value="">— None —</option>
                  {cats.map((c) => <option key={c.id} value={c.id}>{c.name.en || c.name.bn}</option>)}
                </select>
              </label>
              <label className="block text-xs font-medium">Year
                <input type="number" className={`${inputCls} mt-1.5`} value={form.year ?? ""} onChange={(e) => set("year", e.target.value ? Number(e.target.value) : null)} />
              </label>
              <label className="block text-xs font-medium">Project status label
                <input className={`${inputCls} mt-1.5`} value={form.projectStatus} placeholder="e.g. Live, In development" onChange={(e) => set("projectStatus", e.target.value)} />
              </label>
              <label className="block text-xs font-medium">Publishing status
                <select className={`${inputCls} mt-1.5`} value={form.status} onChange={(e) => set("status", e.target.value)}>
                  <option value="draft">Draft</option><option value="published">Published</option><option value="archived">Archived</option>
                </select>
              </label>
              <label className="flex items-end gap-3 pb-2 text-sm">
                <input type="checkbox" className="size-4 accent-black" checked={form.featured} onChange={(e) => set("featured", e.target.checked)} /> Featured on homepage (max 4)
              </label>
            </div>
          </div>
        </Card>

        <Card title="Images">
          <div className="grid gap-5 md:grid-cols-2">
            <ImageField label="Desktop screenshot (required to publish)" value={form.desktopImage} onChange={(v) => set("desktopImage", v)} hint="Shown inside the desktop browser frame. 16:10 works best." />
            <ImageField label="Main cover image (optional)" value={form.coverImage} onChange={(v) => set("coverImage", v)} />
          </div>
        </Card>

        <Card title="Description">
          <div className="space-y-5">
            <LField label="Short description" multiline value={form.shortDescription} onChange={(v) => set("shortDescription", v)} />
            <LField label="Long description / overview" multiline value={form.longDescription} onChange={(v) => set("longDescription", v)} />
            <LField label="Problem / challenge" multiline value={form.problem} onChange={(v) => set("problem", v)} />
            <LField label="Solution" multiline value={form.solution} onChange={(v) => set("solution", v)} />
            <FieldForm defs={[f.list("features", "Features & functionality", [f.l("title", "Title"), f.lt("text", "Description")], "Feature")]} value={{ features: form.features }} onChange={(v) => set("features", v.features as Form["features"])} />
          </div>
        </Card>

        <Card title="Live website">
          <div className="space-y-5">
            <label className="block text-xs font-medium">External live URL
              <input className={`${inputCls} mt-1.5`} value={form.liveUrl} placeholder="https://example.com" onChange={(e) => set("liveUrl", e.target.value)} />
            </label>
            <LField label="Button label" hint="Default: Visit Live Website" value={form.liveLabel} onChange={(v) => set("liveLabel", v)} />
            <label className="flex items-center gap-3 text-sm"><input type="checkbox" className="size-4 accent-black" checked={form.showLiveButton} onChange={(e) => set("showLiveButton", e.target.checked)} /> Show the live button</label>
          </div>
        </Card>

        <Card title="Gallery & media">
          <div className="space-y-8">
            {KINDS.map((k) => {
              const items = form.media.map((m, i) => ({ m, i })).filter((x) => x.m.kind === k.kind);
              return (
                <div key={k.kind}>
                  <p className="mb-3 text-xs font-semibold">{k.label}</p>
                  <div className="space-y-3">
                    {items.map(({ m, i }) => (
                      <div key={i} className="grid gap-3 rounded-lg border border-line p-3 md:grid-cols-[1fr_1fr_auto]">
                        <ImageField label="File" kind={k.kind === "video" ? "video" : "image"} value={m.url} onChange={(v) => set("media", form.media.map((x, j) => (j === i ? { ...x, url: v } : x)))} />
                        <LField label="Caption / alt" value={m.caption} onChange={(v) => set("media", form.media.map((x, j) => (j === i ? { ...x, caption: v } : x)))} />
                        <div className="flex gap-1 md:flex-col">
                          <Btn size="sm" variant="ghost" disabled={items[0]?.i === i} onClick={() => { const p = items[items.findIndex((x) => x.i === i) - 1]; if (!p) return; const n = [...form.media]; [n[i], n[p.i]] = [n[p.i], n[i]]; set("media", n); }}>↑</Btn>
                          <Btn size="sm" variant="ghost" onClick={() => set("media", form.media.filter((_, j) => j !== i))}>Remove</Btn>
                        </div>
                      </div>
                    ))}
                    <Btn size="sm" variant="outline" onClick={() => set("media", [...form.media, { kind: k.kind, url: "", poster: "", caption: E() }])}>+ Add {k.kind === "video" ? "video" : "image"}</Btn>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        <Card title="Technologies & related projects">
          <div className="space-y-5">
            <label className="block text-xs font-medium">Technologies (comma separated)
              <input className={`${inputCls} mt-1.5`} defaultValue={form.technologies.join(", ")} onBlur={(e) => set("technologies", e.target.value.split(",").map((s) => s.trim()).filter(Boolean))} placeholder="Next.js, PostgreSQL, Tailwind CSS" />
            </label>
            <div>
              <p className="mb-2 text-xs font-medium">Related projects <span className="font-normal text-muted">(leave empty to auto-select the same category)</span></p>
              {others.length === 0 ? <p className="text-xs text-muted">No other projects yet.</p> : (
                <div className="flex flex-wrap gap-2">
                  {others.map((o) => {
                    const on = form.relatedIds.includes(o.id);
                    return <button type="button" key={o.id} onClick={() => set("relatedIds", on ? form.relatedIds.filter((x) => x !== o.id) : [...form.relatedIds, o.id])} className={`rounded-full border px-3 py-1 text-xs ${on ? "border-fg bg-fg text-bg" : "border-line"}`}>{o.title.en || o.title.bn}</button>;
                  })}
                </div>
              )}
            </div>
          </div>
        </Card>

        <Card title="Page sections shown on the project page">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {PROJECT_SECTION_KEYS.map((s) => (
              <label key={s.key} className="flex items-center gap-3 text-sm">
                <input type="checkbox" className="size-4 accent-black" checked={form.sectionToggles[s.key] !== false} onChange={(e) => set("sectionToggles", { ...form.sectionToggles, [s.key]: e.target.checked })} /> {s.label}
              </label>
            ))}
          </div>
        </Card>

        <Card title="SEO">
          <div className="space-y-5">
            <LField label="SEO title" value={form.seoTitle} onChange={(v) => set("seoTitle", v)} />
            <LField label="SEO description" multiline value={form.seoDescription} onChange={(v) => set("seoDescription", v)} />
            <ImageField label="Social sharing image" value={form.ogImage} onChange={(v) => set("ogImage", v)} />
          </div>
        </Card>

        {id && (
          <Card title="Danger zone">
            <Btn variant="danger" onClick={async () => { if (!confirm("Delete this project permanently?")) return; try { await api(`/api/admin/projects/${id}`, "DELETE"); toast.success("Deleted"); router.replace("/admin/projects"); } catch (e) { toast.error((e as Error).message); } }}>Delete project</Btn>
          </Card>
        )}
      </div>
    </>
  );
}
