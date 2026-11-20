"use client";

import { useState } from "react";
import type { FieldDef } from "@/lib/fields";
import { emptyL, type L } from "@/lib/i18n";
import { Btn, Badge, inputCls } from "./ui";
import { MediaLibrary } from "./MediaLibrary";

/* ---------- Bilingual field ---------- */
export function LField({ label, value, onChange, multiline, hint, required }: { label: string; value: L | undefined; onChange: (v: L) => void; multiline?: boolean; hint?: string; required?: boolean }) {
  const v = value ?? emptyL();
  const Tag = multiline ? "textarea" : "input";
  const rows = multiline ? { rows: 3 } : {};
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium">
          {label}
          {required && <span className="text-red-600"> *</span>}
        </span>
        {hint && <span className="text-[11px] text-muted">{hint}</span>}
      </div>
      <div className="grid gap-2 md:grid-cols-2">
        <div className="relative">
          <Tag
            {...rows}
            lang="bn"
            className={`${inputCls} pr-9`}
            placeholder="বাংলা"
            value={v.bn}
            onChange={(e) => onChange({ ...v, bn: e.target.value, stale: v.auto ? true : v.stale })}
          />
          <span className="pointer-events-none absolute right-2 top-2 text-[10px] font-semibold text-muted">BN</span>
        </div>
        <div className="relative">
          <Tag
            {...rows}
            className={`${inputCls} pr-9`}
            placeholder="English (auto-translated from Bengali when empty)"
            value={v.en}
            onChange={(e) => onChange({ ...v, en: e.target.value, auto: false, stale: false })}
          />
          <span className="pointer-events-none absolute right-2 top-2 text-[10px] font-semibold text-muted">EN</span>
          {(v.auto || v.stale) && (
            <div className="mt-1 flex items-center gap-2">
              <Badge tone="amber">{v.stale ? "Auto — will refresh on save" : "Auto-translated"}</Badge>
              <button type="button" className="text-[11px] text-muted underline" onClick={() => onChange({ ...v, en: "", auto: false, stale: false })}>
                Regenerate
              </button>
            </div>
          )}
          {!v.auto && v.en && v.bn && (
            <button type="button" className="mt-1 block text-[11px] text-muted underline" onClick={() => confirm("Replace the English text with a fresh automatic translation on save?") && onChange({ ...v, en: "" })}>
              Re-translate from Bengali
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/* ---------- Media picker ---------- */
export function MediaPickerModal({ kind, onPick, onClose }: { kind?: "image" | "video"; onPick: (url: string) => void; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center bg-black/50 p-3 sm:p-8" role="dialog" aria-modal="true" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="max-h-full w-full max-w-4xl overflow-y-auto rounded-xl border border-line bg-bg p-5 shadow-2xl">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-semibold">Choose from media library</h3>
          <Btn variant="ghost" size="sm" onClick={onClose}>Close</Btn>
        </div>
        <MediaLibrary picker kind={kind} onSelect={(url) => { onPick(url); onClose(); }} />
      </div>
    </div>
  );
}

export function ImageField({ label, value, onChange, kind = "image", hint }: { label: string; value: string; onChange: (v: string) => void; kind?: "image" | "video"; hint?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="space-y-1.5">
      <span className="text-xs font-medium">{label}</span>
      {hint && <p className="text-[11px] text-muted">{hint}</p>}
      <div className="flex items-center gap-3 rounded-lg border border-line p-2">
        <div className="grid size-16 shrink-0 place-items-center overflow-hidden rounded-md bg-surface text-[10px] text-muted">
          {value ? kind === "image" ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={value} alt="" className="size-full object-cover" />
          ) : <span>▶ video</span> : "Empty"}
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <input className={`${inputCls} h-8 text-xs`} value={value} placeholder="Paste a URL or choose from library" onChange={(e) => onChange(e.target.value)} />
          <div className="flex gap-2">
            <Btn size="sm" variant="outline" onClick={() => setOpen(true)}>Choose</Btn>
            {value && <Btn size="sm" variant="ghost" onClick={() => onChange("")}>Remove</Btn>}
          </div>
        </div>
      </div>
      {open && <MediaPickerModal kind={kind} onPick={onChange} onClose={() => setOpen(false)} />}
    </div>
  );
}

/* ---------- Schema-driven form ---------- */
type Obj = Record<string, unknown>;

export function FieldForm({ defs, value, onChange }: { defs: FieldDef[]; value: Obj; onChange: (v: Obj) => void }) {
  const set = (k: string, v: unknown) => onChange({ ...value, [k]: v });
  return (
    <div className="space-y-5">
      {defs.map((d) => {
        const v = value[d.key];
        switch (d.kind) {
          case "l":
          case "lt":
            return <LField key={d.key} label={d.label} hint={d.hint} multiline={d.kind === "lt"} value={v as L} onChange={(x) => set(d.key, x)} />;
          case "image":
            return <ImageField key={d.key} label={d.label} hint={d.hint} value={(v as string) ?? ""} onChange={(x) => set(d.key, x)} />;
          case "bool":
            return (
              <label key={d.key} className="flex items-start gap-3 text-sm">
                <input type="checkbox" className="mt-1 size-4 accent-black" checked={!!v} onChange={(e) => set(d.key, e.target.checked)} />
                <span>{d.label}{d.hint && <span className="block text-xs text-muted">{d.hint}</span>}</span>
              </label>
            );
          case "select":
            return (
              <label key={d.key} className="block text-xs font-medium">{d.label}
                <select className={`${inputCls} mt-1.5`} value={(v as string) ?? ""} onChange={(e) => set(d.key, e.target.value)}>
                  {d.options?.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              </label>
            );
          case "number":
            return (
              <label key={d.key} className="block text-xs font-medium">{d.label}
                <input type="number" className={`${inputCls} mt-1.5`} value={(v as number | null) ?? ""} onChange={(e) => set(d.key, e.target.value === "" ? null : Number(e.target.value))} />
              </label>
            );
          case "textarea":
            return (
              <label key={d.key} className="block text-xs font-medium">{d.label}
                <textarea rows={4} className={`${inputCls} mt-1.5`} value={(v as string) ?? ""} onChange={(e) => set(d.key, e.target.value)} />
              </label>
            );
          case "group":
            return (
              <fieldset key={d.key} className="rounded-lg border border-line p-4">
                <legend className="px-1 text-xs font-semibold">{d.label}</legend>
                <FieldForm defs={d.fields ?? []} value={(v as Obj) ?? {}} onChange={(x) => set(d.key, x)} />
              </fieldset>
            );
          case "list": {
            const items = (v as Obj[]) ?? [];
            const move = (i: number, dir: number) => {
              const n = [...items];
              const j = i + dir;
              if (j < 0 || j >= n.length) return;
              [n[i], n[j]] = [n[j], n[i]];
              set(d.key, n);
            };
            return (
              <div key={d.key} className="space-y-3">
                <p className="text-xs font-semibold">{d.label}</p>
                {items.map((it, i) => (
                  <div key={i} className="rounded-lg border border-line bg-surface/40 p-4">
                    <div className="mb-3 flex items-center justify-between">
                      <span className="text-xs font-medium text-muted">{d.itemLabel} {i + 1}</span>
                      <div className="flex gap-1">
                        <Btn size="sm" variant="ghost" aria-label="Move up" disabled={i === 0} onClick={() => move(i, -1)}>↑</Btn>
                        <Btn size="sm" variant="ghost" aria-label="Move down" disabled={i === items.length - 1} onClick={() => move(i, 1)}>↓</Btn>
                        <Btn size="sm" variant="ghost" onClick={() => set(d.key, items.filter((_, k) => k !== i))}>Remove</Btn>
                      </div>
                    </div>
                    <FieldForm defs={d.fields ?? []} value={it} onChange={(x) => set(d.key, items.map((o, k) => (k === i ? x : o)))} />
                  </div>
                ))}
                {(!d.max || items.length < d.max) && (
                  <Btn size="sm" variant="outline" onClick={() => set(d.key, [...items, blank(d.fields ?? [])])}>+ Add {d.itemLabel?.toLowerCase()}</Btn>
                )}
              </div>
            );
          }
          default:
            return (
              <label key={d.key} className="block text-xs font-medium">{d.label}
                {d.hint && <span className="ml-2 font-normal text-muted">{d.hint}</span>}
                <input className={`${inputCls} mt-1.5`} value={(v as string) ?? ""} onChange={(e) => set(d.key, e.target.value)} />
              </label>
            );
        }
      })}
    </div>
  );
}

export function blank(defs: FieldDef[]): Obj {
  const o: Obj = {};
  for (const d of defs) {
    o[d.key] =
      d.kind === "l" || d.kind === "lt" ? { bn: "", en: "" } : d.kind === "bool" ? true : d.kind === "list" ? [] : d.kind === "group" ? blank(d.fields ?? []) : d.kind === "number" ? null : "";
  }
  return o;
}
