"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { PublicProject } from "@/lib/content";
import { BrowserFrame } from "./BrowserFrame";
import { Icon } from "./ui";

export type ModalLabels = { viewProject: string; close: string; year: string; status: string; tech: string };

export function ProjectModal({
  project,
  lang,
  labels,
  onClose,
}: {
  project: PublicProject | null;
  lang: string;
  labels: ModalLabels;
  onClose: () => void;
}) {
  const panel = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const opener = useRef<Element | null>(null);

  useEffect(() => {
    if (!project) return;
    opener.current = document.activeElement;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeBtn.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key !== "Tab" || !panel.current) return;
      const f = panel.current.querySelectorAll<HTMLElement>('a[href],button:not([disabled]),[tabindex]:not([tabindex="-1"])');
      if (!f.length) return;
      const first = f[0];
      const last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
      (opener.current as HTMLElement | null)?.focus?.();
    };
  }, [project, onClose]);

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          key="overlay"
          className="fixed inset-0 z-[100] flex items-end justify-center bg-black/60 backdrop-blur-sm sm:items-center sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            ref={panel}
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-modal-title"
            className="relative grid max-h-[94dvh] w-full max-w-6xl overflow-y-auto rounded-t-2xl border border-line bg-bg shadow-2xl sm:rounded-2xl lg:grid-cols-[1.35fr_1fr] lg:overflow-hidden"
            initial={{ opacity: 0, y: 40, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.98 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          >
            <button
              ref={closeBtn}
              type="button"
              onClick={onClose}
              aria-label={labels.close}
              className="absolute right-3 top-3 z-10 grid size-10 place-items-center rounded-full border border-line bg-bg/90 backdrop-blur transition-colors hover:bg-fg hover:text-bg"
            >
              <Icon name="close" className="size-[18px]" />
            </button>

            <div className="group/frame flex items-center bg-surface p-5 pt-16 sm:p-8 lg:p-10">
              <BrowserFrame
                src={project.image}
                alt={project.title}
                label={project.liveUrl ? project.liveUrl.replace(/^https?:\/\//, "").replace(/\/$/, "") : undefined}
                className="w-full shadow-[var(--shadow)]"
              />
            </div>

            <div className="flex flex-col p-6 sm:p-8 lg:overflow-y-auto lg:p-10">
              {project.category && <p className="eyebrow mb-3">{project.category}</p>}
              <h2 id="project-modal-title" className="text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
                {project.title}
              </h2>
              {project.description && <p className="mt-4 leading-relaxed text-muted">{project.description}</p>}
              {project.long && <p className="mt-4 line-clamp-6 text-[0.95rem] leading-relaxed text-muted">{project.long}</p>}

              <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-line pt-5 text-sm">
                {project.year && (
                  <div>
                    <dt className="eyebrow">{labels.year}</dt>
                    <dd className="mt-1">{project.year}</dd>
                  </div>
                )}
                {project.status && (
                  <div>
                    <dt className="eyebrow">{labels.status}</dt>
                    <dd className="mt-1">{project.status}</dd>
                  </div>
                )}
              </dl>
              {project.tech.length > 0 && (
                <ul className="mt-5 flex flex-wrap gap-2" aria-label={labels.tech}>
                  {project.tech.map((t) => (
                    <li key={t} className="rounded-full border border-line px-3 py-1 text-xs text-muted">
                      {t}
                    </li>
                  ))}
                </ul>
              )}

              <Link
                href={`/${lang}/work/${project.slug}`}
                className="group mt-8 inline-flex min-h-13 items-center justify-center gap-2 rounded-full bg-fg px-7 font-medium text-bg transition-opacity hover:opacity-85 lg:mt-auto"
              >
                {labels.viewProject}
                <Icon name="arrow-ur" className="size-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </Link>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
