"use client";

import { useCallback, useState } from "react";
import type { PublicProject } from "@/lib/content";
import { BrowserFrame } from "./BrowserFrame";
import { ProjectModal, type ModalLabels } from "./ProjectModal";
import { Reveal } from "./Reveal";
import { Icon } from "./ui";
import Link from "next/link";

const SPANS = [
  "md:col-span-7",
  "md:col-span-5 md:mt-28",
  "md:col-span-5 md:-mt-8",
  "md:col-span-7 md:mt-16",
];

export function FeaturedWork({
  projects,
  variant,
  lang,
  labels,
  empty,
}: {
  projects: PublicProject[];
  variant: string;
  lang: string;
  labels: ModalLabels;
  empty: string;
}) {
  const [active, setActive] = useState<PublicProject | null>(null);
  const close = useCallback(() => setActive(null), []);

  if (projects.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-line p-12 text-center text-muted">
        <div className="mx-auto mb-6 max-w-xs opacity-60">
          <BrowserFrame />
        </div>
        {empty}
      </div>
    );
  }

  return (
    <>
      <ul className={`grid gap-x-8 gap-y-14 md:grid-cols-12 ${variant === "grid" ? "" : ""}`}>
        {projects.map((p, i) => (
          <li key={p.id} className={variant === "grid" ? "md:col-span-6" : SPANS[i % 4]}>
            <Reveal delay={(i % 2) * 0.1}>
              <button type="button" onClick={() => setActive(p)} className="group/frame group block w-full cursor-pointer text-left" aria-haspopup="dialog">
                <div className="relative transition-transform duration-500 ease-out group-hover:-translate-y-2">
                  <BrowserFrame src={p.image} alt={p.title} className="shadow-[var(--shadow)]" />
                  <span className="absolute bottom-4 right-4 inline-flex items-center gap-2 rounded-full bg-inv px-4 py-2 text-xs font-medium text-inv-fg opacity-0 transition-all duration-300 group-hover:opacity-100 max-sm:opacity-100">
                    {labels.viewProject}
                    <Icon name="arrow-ur" className="size-3.5" />
                  </span>
                </div>
                <div className="mt-6 flex items-start justify-between gap-6 border-t border-line pt-5">
                  <div>
                    <p className="eyebrow">
                      {String(i + 1).padStart(2, "0")}
                      {p.category ? ` — ${p.category}` : ""}
                    </p>
                    <h3 className="mt-2 text-2xl font-semibold tracking-tight">{p.title}</h3>
                    {p.description && <p className="mt-2 max-w-md text-[0.95rem] leading-relaxed text-muted">{p.description}</p>}
                  </div>
                  {p.year && <span className="pt-1 text-sm tabular-nums text-muted">{p.year}</span>}
                </div>
              </button>
            </Reveal>
          </li>
        ))}
      </ul>
      <ProjectModal project={active} lang={lang} labels={labels} onClose={close} />
    </>
  );
}

/** Distinctive "Explore All Work" call to action: oversized type, inverting fill on hover. */
export function ExploreAll({ href, label }: { href: string; label: string }) {
  return (
    <Reveal>
      <Link
        href={href}
        className="group relative mt-24 flex items-center justify-between gap-6 overflow-hidden rounded-2xl border border-line px-6 py-8 sm:px-12 sm:py-14"
      >
        <span aria-hidden className="absolute inset-0 origin-bottom scale-y-0 bg-inv transition-transform duration-[600ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-y-100" />
        <span className="relative text-[clamp(2rem,7vw,5.5rem)] font-semibold leading-none tracking-[-0.04em] transition-colors duration-500 group-hover:text-inv-fg">
          {label}
        </span>
        <span className="relative grid size-14 shrink-0 place-items-center rounded-full border border-line transition-all duration-500 group-hover:rotate-45 group-hover:border-inv-fg group-hover:bg-inv-fg group-hover:text-inv sm:size-24">
          <Icon name="arrow" className="size-6 sm:size-9" />
        </span>
      </Link>
    </Reveal>
  );
}
