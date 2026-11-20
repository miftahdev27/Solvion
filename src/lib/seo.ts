import "server-only";
import type { Metadata } from "next";
import { getSettings } from "@/lib/settings";
import { loc, LANGS, type Lang, type L } from "@/lib/i18n";

export function siteUrl(): string {
  const u = process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");
  return u.replace(/\/$/, "");
}

export async function buildMetadata(opts: {
  lang: Lang;
  path: string; // without lang, e.g. "/work"
  title: L | string;
  description: L | string;
  image?: string;
  preview?: boolean;
  noindex?: boolean;
  type?: "website" | "article";
}): Promise<Metadata> {
  const { general, seo } = await getSettings();
  const raw = typeof opts.title === "string" ? opts.title : loc(opts.title, opts.lang);
  const title = raw ? seo.titleTemplate.replace("%s", raw) : general.brandName;
  const description = (typeof opts.description === "string" ? opts.description : loc(opts.description, opts.lang)) || loc(seo.defaultDescription, opts.lang);
  const p = opts.path === "/" ? "" : opts.path;
  const url = `${siteUrl()}/${opts.lang}${p}`;
  const image = opts.image || seo.ogImage;
  const images = image ? [{ url: new URL(image, siteUrl()).toString() }] : undefined;
  return {
    title: { absolute: title },
    description,
    alternates: {
      canonical: url,
      languages: { ...Object.fromEntries(LANGS.map((l) => [l, `${siteUrl()}/${l}${p}`])), "x-default": `${siteUrl()}/${(await getSettings()).language.default}${p}` },
    },
    openGraph: {
      title,
      description,
      url,
      siteName: general.brandName,
      locale: opts.lang === "bn" ? "bn_BD" : "en_US",
      type: opts.type ?? "website",
      images,
    },
    twitter: {
      card: images ? "summary_large_image" : "summary",
      title,
      description,
      images: images?.map((i) => i.url),
      site: seo.twitterHandle || undefined,
    },
    robots: opts.preview || opts.noindex ? { index: false, follow: false } : undefined,
  };
}
