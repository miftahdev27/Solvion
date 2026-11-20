"use client";

import { useState } from "react";
import { api } from "./api";
import { useToast } from "./Toast";
import { Badge, Btn, Card } from "./ui";

export function SecurityPanel({ attempts, checks }: { attempts: { ip: string; count: number; lockedUntil: string | null }[]; checks: { password: boolean; secret: boolean; secure: boolean } }) {
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const row = (ok: boolean, label: string, hint: string) => (
    <li className="flex items-start justify-between gap-4 py-3 text-sm">
      <div><p className="font-medium">{label}</p><p className="text-xs text-muted">{hint}</p></div>
      <Badge tone={ok ? "green" : "amber"}>{ok ? "OK" : "Action needed"}</Badge>
    </li>
  );
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card title="Configuration checks">
        <ul className="divide-y divide-line">
          {row(checks.password, "ADMIN_PASSWORD", "Set in .env.local (local) or Vercel Environment Variables (production). Change it there and redeploy.")}
          {row(checks.secret, "ADMIN_SESSION_SECRET", "32+ random characters used to sign session cookies.")}
          {row(checks.secure, "Secure cookies", "Cookies are marked Secure automatically in production (HTTPS).")}
        </ul>
      </Card>
      <Card title="Sessions">
        <p className="text-sm text-muted">Sessions last 12 hours, are HTTP-only and SameSite=Lax. Signing out everywhere invalidates every other browser immediately and clears login lockouts.</p>
        <Btn className="mt-4" variant="outline" disabled={busy} onClick={async () => {
          setBusy(true);
          try { await api("/api/admin/security", "POST"); toast.success("All other sessions were signed out"); } catch (e) { toast.error((e as Error).message); } finally { setBusy(false); }
        }}>Sign out all other sessions</Btn>
      </Card>
      <Card title="Login rate limiting" className="lg:col-span-2">
        <p className="mb-3 text-sm text-muted">5 failed attempts within 15 minutes lock that IP address for 15 minutes.</p>
        {attempts.length === 0 ? <p className="text-sm text-muted">No failed attempts recorded.</p> : (
          <ul className="divide-y divide-line text-sm">
            {attempts.map((a) => (
              <li key={a.ip} className="flex justify-between py-2"><span>{a.ip}</span><span className="text-muted">{a.count} failed{a.lockedUntil && new Date(a.lockedUntil) > new Date() ? " · locked" : ""}</span></li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
