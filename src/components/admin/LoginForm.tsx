"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { inputCls, Spinner } from "./ui";

export function LoginForm() {
  const router = useRouter();
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErr("");
    try {
      const res = await fetch("/api/admin/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password: pw }) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Login failed");
      router.replace("/admin");
      router.refresh();
    } catch (e) {
      setErr((e as Error).message);
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="mt-6 space-y-4">
      <label className="block text-xs font-medium">Password
        <input type="password" autoFocus autoComplete="current-password" required className={`${inputCls} mt-1.5 h-11`} value={pw} onChange={(e) => setPw(e.target.value)} />
      </label>
      {err && <p role="alert" className="text-sm text-red-600">{err}</p>}
      <button type="submit" disabled={busy || !pw} className="flex h-11 w-full items-center justify-center gap-2 rounded-md bg-fg text-sm font-medium text-bg transition-opacity hover:opacity-85 disabled:opacity-50">
        {busy && <Spinner />} Sign in
      </button>
    </form>
  );
}
