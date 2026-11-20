"use client";

import type { ButtonHTMLAttributes, ReactNode } from "react";
import type { Tone } from "@/lib/status-tone";

export const inputCls =
  "w-full rounded-md border border-line bg-card px-3 py-2 text-sm outline-none transition-colors placeholder:text-muted/60 focus:border-fg disabled:opacity-50";

export function Btn({
  variant = "primary",
  size = "md",
  className = "",
  ...p
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "outline" | "danger" | "ghost"; size?: "sm" | "md" }) {
  const v = {
    primary: "bg-fg text-bg hover:opacity-85",
    outline: "border border-line hover:border-fg",
    danger: "border border-red-500/40 text-red-600 hover:bg-red-600 hover:text-white",
    ghost: "hover:bg-surface",
  }[variant];
  return (
    <button
      type="button"
      {...p}
      className={`inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md font-medium transition-all active:scale-[0.98] disabled:pointer-events-none disabled:opacity-40 ${
        size === "sm" ? "h-8 px-3 text-xs" : "h-10 px-4 text-sm"
      } ${v} ${className}`}
    />
  );
}

export function Card({ children, className = "", title, actions }: { children: ReactNode; className?: string; title?: ReactNode; actions?: ReactNode }) {
  return (
    <section className={`rounded-xl border border-line bg-card ${className}`}>
      {(title || actions) && (
        <header className="flex items-center justify-between gap-3 border-b border-line px-5 py-3.5">
          <h2 className="text-sm font-semibold">{title}</h2>
          {actions}
        </header>
      )}
      <div className="p-5">{children}</div>
    </section>
  );
}

export function Badge({ children, tone = "gray" }: { children: ReactNode; tone?: Tone }) {
  const c = {
    gray: "bg-surface text-muted",
    green: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
    amber: "bg-amber-500/15 text-amber-700 dark:text-amber-400",
    red: "bg-red-500/10 text-red-600",
  }[tone];
  return <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium ${c}`}>{children}</span>;
}

export function PageTitle({ title, desc, actions }: { title: string; desc?: string; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        {desc && <p className="mt-1 max-w-2xl text-sm text-muted">{desc}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function Spinner() {
  return <span className="inline-block size-4 animate-spin rounded-full border-2 border-current border-t-transparent" aria-label="Loading" />;
}
