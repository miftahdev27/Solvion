"use client";

import { useCallback, useEffect, useState } from "react";
import { defaultsFor } from "@/lib/fields";
import { api } from "./api";
import { FieldForm } from "./fields";
import { RESOURCE_UI } from "./resource-ui";
import { useToast } from "./Toast";
import { Badge, Btn, Card, PageTitle, Spinner } from "./ui";

/* eslint-disable @typescript-eslint/no-explicit-any */
type Item = Record<string, any> & { id: number };

export function CrudManager({ resource }: { resource: string }) {
  const ui = RESOURCE_UI[resource];
  const toast = useToast();
  const [items, setItems] = useState<Item[] | null>(null);
  const [editing, setEditing] = useState<{ id: number | null; data: Record<string, any> } | null>(null);
  const [busy, setBusy] = useState(false);
  const [dragIdx, setDragIdx] = useState<number | null>(null);

  const keys = ui.fields.map((f) => f.key);
  const pick = (it: Record<string, any>) => Object.fromEntries(keys.map((k) => [k, it[k]]));

  const load = useCallback(async () => {
    try {
      setItems((await api<{ items: Item[] }>(`/api/admin/r/${resource}`)).items);
    } catch (e) {
      toast.error((e as Error).message);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resource]);
  useEffect(() => void load(), [load]);

  const report = (r: { warnings?: string[] }) => r.warnings?.forEach(toast.warn);

  async function save() {
    if (!editing) return;
    setBusy(true);
    try {
      const data = { ...editing.data };
      if (resource === "categories" && !data.slug) data.slug = (data.name?.en || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
      const r = editing.id ? await api(`/api/admin/r/${resource}/${editing.id}`, "PUT", data) : await api(`/api/admin/r/${resource}`, "POST", data);
      report(r);
      toast.success(`${ui.noun[0].toUpperCase()}${ui.noun.slice(1)} saved`);
      setEditing(null);
      await load();
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function remove(it: Item) {
    if (!confirm(`Delete this ${ui.noun}? This cannot be undone.`)) return;
    try {
      await api(`/api/admin/r/${resource}/${it.id}`, "DELETE");
      toast.success("Deleted");
      load();
    } catch (e) {
      toast.error((e as Error).message);
    }
  }

  async function toggle(it: Item) {
    try {
      await api(`/api/admin/r/${resource}/${it.id}`, "PUT", { ...pick(it), visible: !it.visible });
      load();
    } catch (e) {
      toast.error((e as Error).message);
    }
  }

  async function move(from: number, to: number) {
    if (!items || to < 0 || to >= items.length || from === to) return;
    const next = [...items];
    const [m] = next.splice(from, 1);
    next.splice(to, 0, m);
    setItems(next);
    try {
      await api(`/api/admin/r/${resource}/reorder`, "POST", { ids: next.map((i) => i.id) });
    } catch (e) {
      toast.error((e as Error).message);
      load();
    }
  }

  return (
    <>
      <PageTitle
        title={ui.title}
        desc={ui.desc}
        actions={<Btn onClick={() => setEditing({ id: null, data: { ...defaultsFor(ui.fields), ...ui.defaults } })}>+ Add {ui.noun}</Btn>}
      />

      {editing && (
        <Card className="mb-6" title={editing.id ? `Edit ${ui.noun}` : `New ${ui.noun}`}>
          <FieldForm defs={ui.fields} value={editing.data} onChange={(data) => setEditing({ ...editing, data })} />
          <div className="mt-6 flex gap-2">
            <Btn onClick={save} disabled={busy}>{busy && <Spinner />} Save</Btn>
            <Btn variant="outline" onClick={() => setEditing(null)}>Cancel</Btn>
          </div>
        </Card>
      )}

      {!items ? (
        <div className="grid place-items-center py-16"><Spinner /></div>
      ) : items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-line p-12 text-center text-sm text-muted">No {ui.noun}s yet. Add your first one.</div>
      ) : (
        <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-card">
          {items.map((it, i) => (
            <li
              key={it.id}
              draggable
              onDragStart={() => setDragIdx(i)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                if (dragIdx !== null) move(dragIdx, i);
                setDragIdx(null);
              }}
              className={`flex flex-wrap items-center gap-3 px-4 py-3 ${dragIdx === i ? "opacity-40" : ""}`}
            >
              <span className="cursor-grab select-none text-muted" aria-hidden title="Drag to reorder">⋮⋮</span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{ui.rowTitle(it) || "(untitled)"}</p>
                {ui.rowSub && <p className="truncate text-xs text-muted">{ui.rowSub(it)}</p>}
              </div>
              {ui.hasVisible && <Badge tone={it.visible ? "green" : "amber"}>{it.visible ? "Visible" : "Hidden"}</Badge>}
              <div className="flex gap-1">
                <Btn size="sm" variant="ghost" aria-label="Move up" disabled={i === 0} onClick={() => move(i, i - 1)}>↑</Btn>
                <Btn size="sm" variant="ghost" aria-label="Move down" disabled={i === items.length - 1} onClick={() => move(i, i + 1)}>↓</Btn>
                {ui.hasVisible && <Btn size="sm" variant="outline" onClick={() => toggle(it)}>{it.visible ? "Hide" : "Show"}</Btn>}
                <Btn size="sm" variant="outline" onClick={() => { setEditing({ id: it.id, data: pick(it) }); window.scrollTo({ top: 0, behavior: "smooth" }); }}>Edit</Btn>
                <Btn size="sm" variant="danger" onClick={() => remove(it)}>Delete</Btn>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
