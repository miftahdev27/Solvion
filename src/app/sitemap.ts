import type { MetadataRoute } from "next";
import { getSitemapData } from "@/lib/content";
import { siteUrl } from "@/lib/seo";
import { LANGS } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const { pages, projects } = await getSitemapData();
  const entries: { path: string; updated: Date }[] = [
    ...pages.map((p) => ({ path: p.slug === "home" ? "" : `/${p.slug}`, updated: new Date(p.updatedAt) })),
    ...projects.map((p) => ({ path: `/work/${p.slug}`, updated: new Date(p.updatedAt) })),
  ];
  return entries.flatMap((e) =>
    LANGS.map((l) => ({
      url: `${base}/${l}${e.path}`,
      lastModified: e.updated,
      alternates: { languages: Object.fromEntries(LANGS.map((x) => [x, `${base}/${x}${e.path}`])) },
    })),
  );
}
