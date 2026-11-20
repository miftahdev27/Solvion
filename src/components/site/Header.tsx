"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Icon } from "./ui";

export type HeaderProps = {
  lang: "en" | "bn";
  brand: string;
  logo: string;
  nav: { label: string; href: string }[];
  cta: { label: string; href: string };
  showTheme: boolean;
  labels: { menu: string; theme: string; close: string; language: string };
};

export function Logo({ brand, logo, className = "" }: { brand: string; logo: string; className?: string }) {
  if (logo) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={logo} alt={brand} className={`h-7 w-auto dark:invert-0 ${className}`} />;
  }
  return <span className={`text-[1.15rem] font-semibold tracking-[0.22em] ${className}`}>{brand}</span>;
}

function ThemeToggle({ label }: { label: string }) {
  const [dark, setDark] = useState(false);
  useEffect(() => setDark(document.documentElement.classList.contains("dark")), []);
  return (
    <button
      type="button"
      aria-label={label}
      onClick={() => {
        const next = !document.documentElement.classList.contains("dark");
        document.documentElement.classList.toggle("dark", next);
        try {
          const value = next ? "dark" : "light";
          localStorage.setItem("sv-theme", value);
          // The server reads this cookie so the correct theme is applied on the
          // first paint, including after a language/layout change.
          document.cookie = `sv-theme=${value};path=/;max-age=31536000;samesite=lax`;
        } catch {}
        setDark(next);
      }}
      className="grid size-10 place-items-center rounded-full border border-line transition-colors hover:border-fg"
    >
      <Icon name={dark ? "sun" : "moon"} className="size-[18px]" />
    </button>
  );
}

export function Header(p: HeaderProps) {
  const pathname = usePathname() || "/";
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const other = p.lang === "en" ? "bn" : "en";
  const switchHref = (() => {
    const parts = pathname.split("/");
    parts[1] = other;
    return parts.join("/") || `/${other}`;
  })();
  const isActive = (href: string) => (href === `/${p.lang}` ? pathname === href : pathname.startsWith(href));

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-300 ${
        scrolled || open ? "border-b border-line bg-bg/80 backdrop-blur-xl" : "border-b border-transparent"
      }`}
    >
      <div className="container-x grid h-[68px] grid-cols-[1fr_auto] items-center gap-4 lg:grid-cols-[1fr_auto_1fr]">
        <Link href={`/${p.lang}`} aria-label={p.brand} className="justify-self-start">
          <Logo brand={p.brand} logo={p.logo} />
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
          {p.nav.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              aria-current={isActive(n.href) ? "page" : undefined}
              className={`relative rounded-full px-4 py-2 text-[0.92rem] transition-colors ${
                isActive(n.href) ? "text-fg" : "text-muted hover:text-fg"
              }`}
            >
              {n.label}
              {isActive(n.href) && <motion.span layoutId="nav-dot" className="absolute inset-x-4 -bottom-0.5 h-px bg-fg" />}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2 justify-self-end">
          <Link
            href={switchHref}
            hrefLang={other}
            aria-label={`${p.labels.language}: ${other.toUpperCase()}`}
            title={`${p.labels.language}: ${other.toUpperCase()}`}
            className="grid size-10 place-items-center rounded-full border border-line leading-none transition-colors hover:border-fg"
          >
            <span className="text-xs font-medium tracking-wider">{other.toUpperCase()}</span>
          </Link>
          {p.showTheme && <ThemeToggle label={p.labels.theme} />}
          <Link
            href={p.cta.href}
            className="hidden h-10 items-center rounded-full bg-fg px-5 text-sm font-medium text-bg transition-opacity hover:opacity-85 sm:inline-flex"
          >
            {p.cta.label}
          </Link>
          <button
            type="button"
            aria-label={open ? p.labels.close : p.labels.menu}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
            className="grid size-10 place-items-center rounded-full border border-line lg:hidden"
          >
            <Icon name={open ? "close" : "menu"} className="size-[18px]" />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-x-0 top-[68px] z-40 h-[calc(100dvh-68px)] bg-bg lg:hidden"
          >
            <nav aria-label="Mobile" className="container-x flex h-full flex-col py-8">
              {p.nav.map((n, i) => (
                <motion.div key={n.href} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 + i * 0.05 }}>
                  <Link href={n.href} className="flex items-center justify-between border-b border-line py-5 text-3xl font-semibold tracking-tight">
                    {n.label}
                    <Icon name="arrow" className="size-5 text-muted" />
                  </Link>
                </motion.div>
              ))}
              <Link href={p.cta.href} className="mt-auto flex h-14 items-center justify-center rounded-full bg-fg text-base font-medium text-bg">
                {p.cta.label}
              </Link>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
