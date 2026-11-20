"use client";

import { useEffect, useState } from "react";
import { api } from "./api";
import { useToast } from "./Toast";
import { Btn, Card, inputCls, PageTitle, Spinner } from "./ui";

type P = { id: number; title: { bn: string; en: string }; status: string; featured: boolean; featuredOrder: number; desktopImage: string };

export function FeaturedManager() {
  const toast = useToast();
  const [all, setAll] = useState<P[] | null>(null);
  const [slots, setSlots] = useState<(number | null)[]>([null, null, null, null]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api<{ projects: P[] }>("/api/admin/projects/featured")
      .then((r) => {
        setAll(r.projects);
        const f = r.projects.filter((p) => p.featured).sort((a, b) => a.featuredOrder - b.featuredOrder).map((p) => p.id);
        setSlots([0, 1, 2, 3].map((i) => f[i] ?? null));
      })
      .catch((e) => toast.error(e.message));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const published = (all ?? []).filter((p) => p.status === "published");
  const swap = (i: number, j: number) => {
    if (j < 0 || j > 3) return;
    const n = [...slots];
    [n[i], n[j]] = [n[j], n[i]];
    setSlots(n);
  };

  async function save() {
    setBusy(true);
    try {
      await api("/api/admin/projects/featured", "PUT", { ids: slots.filter((x): x is number => x !== null) });
      toast.success("Homepage featured work updated");
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  if (!all) return <div className="grid place-items-center py-16"><Spinner /></div>;
  return (
    <>
      <PageTitle title="Featured on homepage" desc="Choose up to four published projects and set their order. The homepage Selected Work section updates automatically." actions={<Btn onClick={save} disabled={busy}>{busy && <Spinner />} Save selection</Btn>} />
      {published.length === 0 && <p className="mb-4 rounded-lg border border-dashed border-line p-4 text-sm text-muted">No published projects yet. Publish a project first.</p>}
      <div className="grid gap-4 sm:grid-cols-2">
        {slots.map((id, i) => {
          const p = all.find((x) => x.id === id);
          return (
            <Card key={i} title={`Position ${i + 1}`} actions={<div className="flex gap-1"><Btn size="sm" variant="ghost" disabled={i === 0} onClick={() => swap(i, i - 1)}>↑</Btn><Btn size="sm" variant="ghost" disabled={i === 3} onClick={() => swap(i, i + 1)}>↓</Btn></div>}>
              <div className="mb-3 aspect-[16/10] overflow-hidden rounded-md border border-line bg-surface">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {p?.desktopImage && <img src={p.desktopImage} alt="" className="size-full object-cover object-top" />}
              </div>
              <select
                className={inputCls}
                value={id ?? ""}
                onChange={(e) => setSlots(slots.map((s, k) => (k === i ? (e.target.value ? Number(e.target.value) : null) : s)))}
              >
                <option value="">— Empty —</option>
                {published.map((x) => (
                  <option key={x.id} value={x.id} disabled={slots.includes(x.id) && x.id !== id}>{x.title.en || x.title.bn}</option>
                ))}
              </select>
            </Card>
          );
        })}
      </div>
      <p className="mt-6 text-sm text-muted">The four hero-showcase previews are separate: edit them in Pages → Home → Hero (images and linked projects).</p>
    </>
  );
}
