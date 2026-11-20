"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";

const NAV: { group: string; items: { href: string; label: string }[] }[] = [
  {
    group: "Content",
    items: [
      { href: "/admin", label: "Overview" },
      { href: "/admin/pages", label: "Pages" },
      { href: "/admin/projects", label: "Work / Projects" },
      { href: "/admin/categories", label: "Project Categories" },
      { href: "/admin/services", label: "Services" },
      { href: "/admin/faqs", label: "FAQs" },
      { href: "/admin/testimonials", label: "Testimonials" },
      { href: "/admin/media", label: "Media Library" },
      { href: "/admin/navigation", label: "Navigation" },
    ],
  },
  {
    group: "Site",
    items: [
      { href: "/admin/appearance", label: "Theme / Appearance" },
      { href: "/admin/seo", label: "SEO Settings" },
      { href: "/admin/language", label: "Language Settings" },
      { href: "/admin/settings", label: "General Settings" },
      { href: "/admin/security", label: "Admin Security" },
    ],
  },
];

export function AdminShell({ children }: { children: ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const active = (h: string) => (h === "/admin" ? path === h : path.startsWith(h));

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.replace("/admin/login");
    router.refresh();
  }

  const nav = (
    <nav className="flex h-full flex-col gap-6 overflow-y-auto p-4" aria-label="Admin">
      <Link href="/admin" className="px-2 pt-1 text-sm font-semibold tracking-[0.22em]" onClick={() => setOpen(false)}>
        SOLVION <span className="ml-1 rounded bg-fg px-1.5 py-0.5 text-[9px] tracking-wider text-bg">CMS</span>
      </Link>
      {NAV.map((g) => (
        <div key={g.group}>
          <p className="mb-2 px-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">{g.group}</p>
          <ul className="space-y-0.5">
            {g.items.map((i) => (
              <li key={i.href}>
                <Link
                  href={i.href}
                  onClick={() => setOpen(false)}
                  aria-current={active(i.href) ? "page" : undefined}
                  className={`block rounded-md px-2.5 py-2 text-sm transition-colors ${active(i.href) ? "bg-fg font-medium text-bg" : "text-muted hover:bg-surface hover:text-fg"}`}
                >
                  {i.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[250px_1fr]">
      <aside className="sticky top-0 hidden h-dvh border-r border-line bg-card lg:block">{nav}</aside>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" onMouseDown={(e) => e.target === e.currentTarget && setOpen(false)}>
          <div className="absolute inset-0 bg-black/40" />
          <aside className="relative h-full w-72 max-w-[85vw] border-r border-line bg-card shadow-xl">{nav}</aside>
        </div>
      )}
      <div className="min-w-0">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-line bg-bg/85 px-4 backdrop-blur sm:px-6">
          <button type="button" className="grid size-9 place-items-center rounded-md border border-line lg:hidden" aria-label="Open menu" onClick={() => setOpen(true)}>
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
          </button>
          <span className="hidden text-sm text-muted lg:block">Content management</span>
          <div className="flex items-center gap-2">
            <a href="/" target="_blank" rel="noopener" className="rounded-md border border-line px-3 py-1.5 text-xs font-medium hover:border-fg">View site ↗</a>
            <button type="button" onClick={logout} className="rounded-md bg-fg px-3 py-1.5 text-xs font-medium text-bg hover:opacity-85">Log out</button>
          </div>
        </header>
        <main className="mx-auto max-w-6xl p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
