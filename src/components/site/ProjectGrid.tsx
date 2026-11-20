"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { PublicProject } from "@/lib/content";
import { BrowserFrame } from "./BrowserFrame";
import { Icon } from "./ui";

export function ProjectGrid({
  projects,
  categories,
  allLabel,
  empty,
  lang,
}: {
  projects: PublicProject[];
  categories: { slug: string; name: string }[];
  allLabel: string;
  empty: string;
  lang: string;
}) {
  const [cat, setCat] = useState("all");
  const used = useMemo(() => categories.filter((c) => projects.some((p) => p.categorySlug === c.slug)), [categories, projects]);
  const list = cat === "all" ? projects : projects.filter((p) => p.categorySlug === cat);

  return (
    <div>
      {used.length > 0 && (
        <div role="tablist" aria-label="Categories" className="no-scrollbar -mx-5 mb-12 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:flex-wrap sm:px-0">
          {[{ slug: "all", name: allLabel }, ...used].map((c) => (
            <button
              key={c.slug}
              role="tab"
              aria-selected={cat === c.slug}
              onClick={() => setCat(c.slug)}
              className={`h-10 shrink-0 rounded-full border px-5 text-sm transition-colors ${
                cat === c.slug ? "border-fg bg-fg text-bg" : "border-line text-muted hover:border-fg hover:text-fg"
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>
      )}

      {projects.length === 0 ? (
        <div className="rounded-xl border border-dashed border-line p-16 text-center text-muted">{empty}</div>
      ) : (
        <motion.ul layout className="grid gap-x-8 gap-y-16 md:grid-cols-2">
          <AnimatePresence mode="popLayout">
            {list.map((p) => (
              <motion.li
                layout
                key={p.id}
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              >
                <Link href={`/${lang}/work/${p.slug}`} className="group group/frame block">
                  <div className="transition-transform duration-500 ease-out group-hover:-translate-y-2">
                    <BrowserFrame
                      src={p.image}
                      alt={p.title}
                      label={p.liveUrl ? p.liveUrl.replace(/^https?:\/\//, "").replace(/\/$/, "") : undefined}
                      className="shadow-[var(--shadow)]"
                    />
                  </div>
                  <div className="mt-6 flex items-start justify-between gap-4 border-t border-line pt-5">
                    <div>
                      {p.category && <p className="eyebrow">{p.category}</p>}
                      <h3 className="mt-2 text-2xl font-semibold tracking-tight">{p.title}</h3>
                      {p.description && <p className="mt-2 max-w-md text-[0.95rem] leading-relaxed text-muted">{p.description}</p>}
                    </div>
                    <span className="mt-1 grid size-10 shrink-0 place-items-center rounded-full border border-line transition-all duration-300 group-hover:border-fg group-hover:bg-fg group-hover:text-bg">
                      <Icon name="arrow-ur" />
                    </span>
                  </div>
                </Link>
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>
      )}
    </div>
  );
}
