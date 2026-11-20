"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { api } from "./api";
import { useToast } from "./Toast";
import { Badge, Btn, inputCls, Spinner } from "./ui";
import { fmtBytes, uploadFile, type Asset } from "./upload";

type ListRes = {
  items: Asset[];
  total: number;
  page: number;
  pages: number;
  stats: { count: number; bytes: number };
  configured: boolean;
  limits: { imageMB: number; videoMB: number };
  prefixes: string[];
};
type Job = { name: string; pct: number; error?: string; done?: boolean };

export const assetUrl = (a: Asset) => `/m/${a.key}`;

/** Clipboard API can be denied (e.g. insecure context or blocked permissions); fall back to a temporary selection. */
async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Permission denied — try the legacy path below.
  }
  try {
    const el = document.createElement("textarea");
    el.value = text;
    el.setAttribute("readonly", "");
    el.style.position = "fixed";
    el.style.opacity = "0";
    document.body.appendChild(el);
    el.select();
    const ok = document.execCommand("copy");
    el.remove();
    return ok;
  } catch {
    return false;
  }
}

/** Full media library; in `picker` mode clicking an item selects it. */
export function MediaLibrary({ picker, kind, onSelect }: { picker?: boolean; kind?: "image" | "video"; onSelect?: (url: string, asset: Asset) => void }) {
  const toast = useToast();
  const [data, setData] = useState<ListRes | null>(null);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [fKind, setFKind] = useState<string>(kind ?? "");
  const [prefix, setPrefix] = useState("");
  const [page, setPage] = useState(1);
  const [upPrefix, setUpPrefix] = useState("projects");
  const [jobs, setJobs] = useState<Job[]>([]);
  const [sel, setSel] = useState<Asset | null>(null);
  const [drag, setDrag] = useState(false);
  const replaceRef = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const p = new URLSearchParams({ page: String(page), size: picker ? "18" : "24" });
      if (q) p.set("q", q);
      if (fKind) p.set("kind", fKind);
      if (prefix) p.set("prefix", prefix);
      setData(await api<ListRes>(`/api/admin/media?${p}`));
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, q, fKind, prefix, picker]);

  useEffect(() => {
    const t = setTimeout(load, q ? 250 : 0);
    return () => clearTimeout(t);
  }, [load, q]);

  async function upload(files: FileList | File[]) {
    const list = Array.from(files);
    const start = jobs.length;
    setJobs((j) => [...j, ...list.map((f) => ({ name: f.name, pct: 0 }))]);
    for (let i = 0; i < list.length; i++) {
      const idx = start + i;
      const f = list[i];
      const pfx = f.type.startsWith("video/") && upPrefix !== "projects" ? "videos" : upPrefix;
      try {
        await uploadFile(f, { prefix: pfx, onProgress: (pct) => setJobs((j) => j.map((x, k) => (k === idx ? { ...x, pct } : x))) });
        setJobs((j) => j.map((x, k) => (k === idx ? { ...x, pct: 100, done: true } : x)));
      } catch (e) {
        setJobs((j) => j.map((x, k) => (k === idx ? { ...x, error: (e as Error).message } : x)));
        toast.error(`${f.name}: ${(e as Error).message}`);
      }
    }
    toast.success("Upload finished");
    setPage(1);
    load();
  }

  async function replace(file: File) {
    if (!sel) return;
    try {
      setJobs((j) => [...j, { name: `Replace ${sel.filename}`, pct: 0 }]);
      const idx = jobs.length;
      const a = await uploadFile(file, { prefix: sel.prefix, replaceId: sel.id, onProgress: (pct) => setJobs((j) => j.map((x, k) => (k === idx ? { ...x, pct } : x))) });
      setSel(a);
      toast.success("File replaced. Browsers may cache the old version briefly.");
      load();
    } catch (e) {
      toast.error((e as Error).message);
    }
  }

  async function remove(a: Asset, force = false) {
    try {
      await api(`/api/admin/media/${a.id}${force ? "?force=1" : ""}`, "DELETE");
      toast.success("File deleted");
      setSel(null);
      load();
    } catch (e) {
      const msg = (e as Error).message;
      if (/used in/.test(msg) && confirm(`${msg}\n\nDelete anyway?`)) return remove(a, true);
      toast.error(msg);
    }
  }

  async function saveAlt(a: Asset) {
    try {
      const r = await api<{ asset: Asset; warnings?: string[] }>(`/api/admin/media/${a.id}`, "PATCH", { alt: a.alt });
      setSel(r.asset);
      r.warnings?.forEach(toast.warn);
      toast.success("Alt text saved");
      load();
    } catch (e) {
      toast.error((e as Error).message);
    }
  }

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDrag(true);
      }}
      onDragLeave={() => setDrag(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDrag(false);
        if (e.dataTransfer.files.length) upload(e.dataTransfer.files);
      }}
      className={`rounded-xl transition-colors ${drag ? "bg-surface outline-2 outline-dashed outline-fg" : ""}`}
    >
      {data && !data.configured && (
        <div className="mb-4 rounded-lg border border-amber-500/50 bg-amber-50 p-4 text-sm text-amber-900">
          <b>Object storage is not configured.</b> Set <code>AWS_ACCESS_KEY_ID</code>, <code>AWS_SECRET_ACCESS_KEY</code>, <code>AWS_ENDPOINT_URL_S3</code>, <code>AWS_REGION</code> and <code>NEON_STORAGE_BUCKET</code> to enable uploads.
        </div>
      )}

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <input className={`${inputCls} max-w-56`} placeholder="Search files or alt text…" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} />
        {!kind && (
          <select className={`${inputCls} w-auto`} value={fKind} onChange={(e) => { setFKind(e.target.value); setPage(1); }}>
            <option value="">All types</option>
            <option value="image">Images</option>
            <option value="video">Videos</option>
          </select>
        )}
        <select className={`${inputCls} w-auto`} value={prefix} onChange={(e) => { setPrefix(e.target.value); setPage(1); }}>
          <option value="">All folders</option>
          {data?.prefixes.map((p) => <option key={p} value={p}>/{p}/</option>)}
        </select>
        <div className="ml-auto flex items-center gap-2">
          <select className={`${inputCls} w-auto`} value={upPrefix} onChange={(e) => setUpPrefix(e.target.value)} aria-label="Upload folder">
            {data?.prefixes.filter((p) => p !== "videos" || true).map((p) => <option key={p} value={p}>Upload to /{p}/</option>) ?? <option value="projects">Upload to /projects/</option>}
          </select>
          <label className="inline-flex h-10 cursor-pointer items-center rounded-md bg-fg px-4 text-sm font-medium text-bg hover:opacity-85">
            Upload files
            <input type="file" multiple hidden accept={kind === "video" ? "video/*" : kind === "image" ? "image/*" : "image/*,video/*"} onChange={(e) => { if (e.target.files?.length) upload(e.target.files); e.target.value = ""; }} />
          </label>
        </div>
      </div>

      {jobs.length > 0 && (
        <ul className="mb-4 space-y-2 rounded-lg border border-line p-3 text-xs">
          {jobs.slice(-6).map((j, i) => (
            <li key={i}>
              <div className="mb-1 flex justify-between"><span className="truncate">{j.name}</span><span className={j.error ? "text-red-600" : "text-muted"}>{j.error ? "Failed" : j.done ? "Done" : `${j.pct}%`}</span></div>
              <div className="h-1 overflow-hidden rounded bg-surface"><div className={`h-full transition-all ${j.error ? "bg-red-500" : "bg-fg"}`} style={{ width: `${j.pct}%` }} /></div>
              {j.error && <p className="mt-1 text-red-600">{j.error}</p>}
            </li>
          ))}
          <li><button className="text-muted underline" onClick={() => setJobs([])}>Clear</button></li>
        </ul>
      )}

      <div className={`grid gap-6 ${sel && !picker ? "lg:grid-cols-[1fr_320px]" : ""}`}>
        <div>
          {loading && !data ? (
            <div className="grid place-items-center py-20"><Spinner /></div>
          ) : data && data.items.length === 0 ? (
            <div className="rounded-xl border border-dashed border-line p-14 text-center text-sm text-muted">
              No media found. Drag files here or use “Upload files”.
              <br />Images up to {data.limits.imageMB} MB, videos up to {data.limits.videoMB} MB.
            </div>
          ) : (
            <ul className={`grid gap-3 ${picker ? "grid-cols-2 sm:grid-cols-3 md:grid-cols-4" : "grid-cols-2 sm:grid-cols-3 xl:grid-cols-4"}`}>
              {data?.items.map((a) => (
                <li key={a.id}>
                  <button
                    type="button"
                    onClick={() => (picker ? onSelect?.(assetUrl(a), a) : setSel(a))}
                    className={`group block w-full overflow-hidden rounded-lg border text-left transition-colors hover:border-fg ${sel?.id === a.id ? "border-fg" : "border-line"}`}
                  >
                    <div className="relative aspect-[4/3] bg-surface">
                      {a.kind === "image" ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={assetUrl(a)} alt={a.alt.en || a.filename} loading="lazy" className="size-full object-cover" />
                      ) : (
                        <div className="grid size-full place-items-center text-xs text-muted">▶ Video</div>
                      )}
                    </div>
                    <div className="p-2 text-xs">
                      <p className="truncate font-medium">{a.filename}</p>
                      <p className="text-muted">{fmtBytes(a.size)} · /{a.prefix}/</p>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}
          {data && data.pages > 1 && (
            <div className="mt-5 flex items-center justify-center gap-3 text-sm">
              <Btn variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</Btn>
              <span className="text-muted">Page {data.page} of {data.pages} · {data.total} files</span>
              <Btn variant="outline" size="sm" disabled={page >= data.pages} onClick={() => setPage(page + 1)}>Next</Btn>
            </div>
          )}
        </div>

        {sel && !picker && (
          <aside className="h-fit space-y-4 rounded-xl border border-line p-4 lg:sticky lg:top-20">
            <div className="overflow-hidden rounded-lg bg-surface">
              {sel.kind === "image" ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={assetUrl(sel)} alt="" className="w-full" />
              ) : (
                <video src={assetUrl(sel)} controls preload="metadata" className="w-full" />
              )}
            </div>
            <div className="space-y-1 text-xs text-muted">
              <p className="break-all font-medium text-fg">{sel.filename}</p>
              <p><Badge>{sel.mime}</Badge> {fmtBytes(sel.size)}{sel.width ? ` · ${sel.width}×${sel.height}` : ""}</p>
              <p className="break-all">URL: {assetUrl(sel)}</p>
            </div>
            <label className="block text-xs font-medium">Alt text (BN)
              <input className={`${inputCls} mt-1`} value={sel.alt.bn} onChange={(e) => setSel({ ...sel, alt: { ...sel.alt, bn: e.target.value } })} />
            </label>
            <label className="block text-xs font-medium">Alt text (EN)
              <input className={`${inputCls} mt-1`} value={sel.alt.en} onChange={(e) => setSel({ ...sel, alt: { ...sel.alt, en: e.target.value } })} />
            </label>
            <div className="flex flex-wrap gap-2">
              <Btn size="sm" onClick={() => saveAlt(sel)}>Save alt text</Btn>
              <Btn size="sm" variant="outline" onClick={async () => {
                const ok = await copyText(assetUrl(sel));
                if (ok) toast.success("URL copied");
                else toast.error("Could not copy automatically — please copy the URL from the field above.");
              }}>Copy URL</Btn>
              <Btn size="sm" variant="outline" onClick={() => replaceRef.current?.click()}>Replace file</Btn>
              <Btn size="sm" variant="danger" onClick={() => confirm("Delete this file permanently?") && remove(sel)}>Delete</Btn>
              <input ref={replaceRef} type="file" hidden accept={sel.mime} onChange={(e) => { const f = e.target.files?.[0]; if (f) replace(f); e.target.value = ""; }} />
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}
