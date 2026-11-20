"use client";

import { useCallback, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import type { PublicProject } from "@/lib/content";
import { BrowserFrame } from "./BrowserFrame";
import { ProjectModal, type ModalLabels } from "./ProjectModal";

export type ShowcaseSlot = { image: string; label: string; alt: string; project: PublicProject | null };

/**
 * Desktop composition: four browser windows resting side by side in a gentle fan,
 * left to right, each a few degrees apart. Static — no scroll drift, no floating loop.
 */
const LAYOUT = [
  { w: "30.5%", left: "3%", top: "17%", rot: -8, z: 10 },
  { w: "30.5%", left: "24%", top: "16%", rot: -3, z: 20 },
  { w: "30.5%", left: "45%", top: "18%", rot: 2.5, z: 30 },
  { w: "30.5%", left: "66%", top: "12%", rot: 8, z: 40 },
];

export function HeroShowcase({ slots, labels, lang, placeholder }: { slots: ShowcaseSlot[]; labels: ModalLabels; lang: string; placeholder: string }) {
  const reduce = useReducedMotion();
  const [active, setActive] = useState<PublicProject | null>(null);
  const close = useCallback(() => setActive(null), []);

  const frame = (s: ShowcaseSlot, i: number, priority = false) => {
    const inner = (
      <BrowserFrame
        src={s.image || s.project?.image}
        alt={s.alt}
        label={s.label}
        placeholderText={s.image || s.project?.image ? undefined : placeholder}
        priority={priority}
        className="shadow-[var(--shadow)]"
      />
    );
    return s.project ? (
      <button type="button" onClick={() => setActive(s.project)} aria-label={s.project.title} className="group/frame block w-full cursor-pointer text-left">
        {inner}
      </button>
    ) : (
      <div className="group/frame">{inner}</div>
    );
  };

  const filled = [...slots];
  while (filled.length < 4) filled.push({ image: "", label: "", alt: "", project: null });

  return (
    <>
      {/* Desktop / tablet: a still, evenly fanned row of previews */}
      <div className="relative mx-auto hidden aspect-[16/5.5] w-full max-w-[1120px] md:block" aria-label="Project previews">
        {filled.slice(0, 4).map((s, i) => {
          const c = LAYOUT[i];
          return (
            <div
              key={i}
              className="absolute hover:z-50!"
              style={{ width: c.w, left: c.left, top: c.top, zIndex: c.z, transform: `rotate(${c.rot}deg)` }}
            >
              <motion.div
                className="will-change-transform"
                initial={reduce ? false : { opacity: 0, y: 34 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{ duration: 0.8, delay: 0.1 + i * 0.09, ease: [0.22, 1, 0.36, 1] }}
                whileHover={reduce ? undefined : { scale: 1.025 }}
              >
                {frame(s, i, i === 0)}
              </motion.div>
            </div>
          );
        })}
      </div>

      {/* Mobile: purpose-built snap carousel, each preview large enough to read */}
      <div className="no-scrollbar -mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-6 md:hidden" aria-label="Project previews">
        {filled.slice(0, 4).map((s, i) => (
          <motion.div
            key={i}
            className="w-[86%] shrink-0 snap-center"
            initial={reduce ? false : { opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.15 * i, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          >
            {frame(s, i, i === 0)}
          </motion.div>
        ))}
      </div>

      <ProjectModal project={active} lang={lang} labels={labels} onClose={close} />
    </>
  );
}
