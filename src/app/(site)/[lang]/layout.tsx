import type { Metadata } from "next";
import { cookies } from "next/headers";
import type { ReactNode } from "react";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { WhatsAppFloat } from "@/components/site/WhatsAppFloat";
import { getNav } from "@/lib/content";
import { getSettings, whatsappLink } from "@/lib/settings";
import { dict, isLang, loc, withLang } from "@/lib/i18n";
import { siteUrl } from "@/lib/seo";
import "../../globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const { general, seo } = await getSettings();
  return {
    metadataBase: new URL(siteUrl()),
    applicationName: general.brandName,
    icons: { icon: general.favicon || "/favicon.ico" },
    robots: seo.indexSite ? undefined : { index: false, follow: false },
  };
}

export default async function SiteLayout({ children, params }: { children: ReactNode; params: Promise<{ lang: string }> }) {
  const [{ lang: raw }, settings] = await Promise.all([params, getSettings()]);
  const lang = isLang(raw) ? raw : settings.language.default;
  const { general, appearance } = settings;
  const navItems = await getNav("header");
  const t = dict[lang];
  const wa = general.floatingWhatsApp ? whatsappLink(general.whatsappNumber, loc(general.whatsappMessage, lang)) : "";

  // Apply the theme on the server from a cookie. Rendering an inline <script>
  // in the root layout breaks when React re-renders it on the client (e.g. on
  // a language switch), because React never executes scripts created there.
  const savedTheme = (await cookies()).get("sv-theme")?.value;
  const darkTheme = (savedTheme || appearance.defaultTheme) === "dark";
  const org = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: general.brandName,
    url: siteUrl(),
    logo: general.logo ? new URL(general.logo, siteUrl()).toString() : undefined,
    description: loc(general.description, lang),
    email: general.email || undefined,
    sameAs: Object.values(general.social).filter(Boolean),
  };

  return (
    <html lang={lang} className={darkTheme ? "dark" : undefined} suppressHydrationWarning>
      <head>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(org) }} />
      </head>
      <body className="min-h-dvh">
        <Header
          lang={lang}
          brand={general.brandName}
          logo={general.logo}
          nav={navItems.map((n) => ({ label: loc(n.label, lang), href: withLang(n.href, lang) }))}
          cta={{ label: loc(general.headerCtaLabel, lang), href: withLang(general.headerCtaHref || "/contact", lang) }}
          showTheme={appearance.showThemeToggle}
          labels={{ menu: t.menu, theme: t.theme, close: t.close, language: t.language }}
        />
        <main id="main">{children}</main>
        <Footer lang={lang} />
        <WhatsAppFloat href={wa} label={t.whatsapp} />
      </body>
    </html>
  );
}
