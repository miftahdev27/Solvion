"use client";

import { useEffect, useState } from "react";
import { SETTINGS_FORMS, type SettingKey } from "@/lib/settings-schema";
import { api } from "./api";
import { FieldForm } from "./fields";
import { useToast } from "./Toast";
import { Badge, Btn, Card, PageTitle, Spinner } from "./ui";

export function SettingsForm({ k }: { k: SettingKey }) {
  const def = SETTINGS_FORMS[k];
  const toast = useToast();
  const [value, setValue] = useState<Record<string, unknown> | null>(null);
  const [provider, setProvider] = useState("none");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api<{ value: Record<string, unknown>; provider: string }>(`/api/admin/settings/${k}`)
      .then((r) => {
        setValue(r.value);
        setProvider(r.provider);
      })
      .catch((e) => toast.error(e.message));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [k]);

  async function save() {
    setBusy(true);
    try {
      const r = await api<{ value: Record<string, unknown> }>(`/api/admin/settings/${k}`, "PUT", value);
      setValue(r.value);
      r.warnings?.forEach(toast.warn);
      toast.success("Settings saved — the website is updated");
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <PageTitle title={def.title} desc={def.description} actions={<Btn onClick={save} disabled={busy || !value}>{busy && <Spinner />} Save changes</Btn>} />
      {k === "language" && (
        <Card className="mb-6" title="Automatic translation">
          <p className="text-sm text-muted">
            Bengali is the source language. When an English field is empty, it is translated server-side and stored in the database (never on page load). Manually edited English is never overwritten.
          </p>
          <p className="mt-3 text-sm">
            Provider:{" "}
            {provider === "none" ? <Badge tone="amber">Not configured — set GEMINI_API_KEY or GOOGLE_TRANSLATE_API_KEY</Badge> : <Badge tone="green">{provider === "google" ? "Google Cloud Translation" : "Gemini"}</Badge>}
          </p>
        </Card>
      )}
      <Card>{value ? <FieldForm defs={def.fields} value={value} onChange={setValue} /> : <div className="grid place-items-center py-10"><Spinner /></div>}</Card>
    </>
  );
}
