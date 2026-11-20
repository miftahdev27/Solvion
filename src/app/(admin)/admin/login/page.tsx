import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/LoginForm";
import { adminConfigured, isAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  if (await isAdmin()) redirect("/admin");
  return (
    <main className="relative grid min-h-dvh place-items-center overflow-hidden px-5">
      <div className="dots-bg pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_center,#000_20%,transparent_70%)]" aria-hidden />
      <div className="relative w-full max-w-sm">
        <p className="mb-8 text-center text-lg font-semibold tracking-[0.3em]">SOLVION</p>
        <div className="rounded-2xl border border-line bg-card p-8 shadow-[var(--shadow)]">
          <h1 className="text-xl font-semibold tracking-tight">Admin sign in</h1>
          <p className="mt-1 text-sm text-muted">Enter the owner password to manage the website.</p>
          {!adminConfigured() && (
            <p className="mt-4 rounded-md border border-amber-500/50 bg-amber-50 p-3 text-xs text-amber-900">
              ADMIN_PASSWORD is not set on the server. Add it to your environment variables to enable login.
            </p>
          )}
          <LoginForm />
        </div>
      </div>
    </main>
  );
}
