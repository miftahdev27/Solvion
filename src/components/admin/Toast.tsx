"use client";

import { createContext, useCallback, useContext, useState, type ReactNode } from "react";

type T = { id: number; kind: "success" | "error" | "warn"; text: string };
const Ctx = createContext<{ push: (kind: T["kind"], text: string) => void }>({ push: () => {} });
export const useToast = () => {
  const { push } = useContext(Ctx);
  return {
    success: (t: string) => push("success", t),
    error: (t: string) => push("error", t),
    warn: (t: string) => push("warn", t),
  };
};

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<T[]>([]);
  const push = useCallback((kind: T["kind"], text: string) => {
    const id = Date.now() + Math.random();
    setItems((v) => [...v.slice(-3), { id, kind, text }]);
    setTimeout(() => setItems((v) => v.filter((x) => x.id !== id)), kind === "success" ? 3500 : 9000);
  }, []);
  return (
    <Ctx.Provider value={{ push }}>
      {children}
      <div className="pointer-events-none fixed bottom-4 right-4 z-[200] flex w-[min(92vw,380px)] flex-col gap-2" role="status" aria-live="polite">
        {items.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto rounded-lg border px-4 py-3 text-sm shadow-lg ${
              t.kind === "success" ? "border-emerald-500/40 bg-emerald-50 text-emerald-900" : t.kind === "warn" ? "border-amber-500/50 bg-amber-50 text-amber-900" : "border-red-500/40 bg-red-50 text-red-900"
            }`}
          >
            {t.text}
          </div>
        ))}
      </div>
    </Ctx.Provider>
  );
}
