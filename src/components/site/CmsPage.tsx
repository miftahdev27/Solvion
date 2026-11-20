import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getPage } from "@/lib/content";
import { isAdmin } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import { isLang, type Lang } from "@/lib/i18n";
import { buildMetadata } from "@/lib/seo";
import { SectionRenderer } from "./sections";

export type PageProps = {
  params: Promise<{ lang: string }>;
  searchParams: Promise<{ preview?: string }>;
};

export async function resolveLang(raw: string): Promise<Lang> {
  if (isLang(raw)) return raw;
  notFound();
}

export async function isPreview(sp: { preview?: string }) {
  return sp.preview === "1" && (await isAdmin());
}

export async function cmsMetadata(slug: string, path: string, { params, searchParams }: PageProps): Promise<Metadata> {
  const lang = await resolveLang((await params).lang);
  const preview = await isPreview(await searchParams);
  const data = await getPage(slug, preview);
  if (!data) return {};
  return buildMetadata({
    lang,
    path,
    title: data.page.seoTitle.bn || data.page.seoTitle.en ? data.page.seoTitle : data.page.title,
    description: data.page.seoDescription,
    image: data.page.ogImage,
    preview,
  });
}

export async function CmsPage({ slug, props }: { slug: string; props: PageProps }) {
  const lang = await resolveLang((await props.params).lang);
  const preview = await isPreview(await props.searchParams);
  const data = await getPage(slug, preview);
  if (!data) notFound();
  await getSettings();
  return (
    <>
      {preview && (
        <div className="sticky top-[68px] z-40 border-b border-amber-500/40 bg-amber-100 px-4 py-2 text-center text-xs font-medium text-amber-900">
          Preview — unpublished changes are visible only to you.
        </div>
      )}
      <SectionRenderer sections={data.sections} lang={lang} preview={preview} />
    </>
  );
}
