import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getProjectDetail, toPublic } from "@/lib/content";
import { dict, loc, withLang } from "@/lib/i18n";
import { buildMetadata, siteUrl } from "@/lib/seo";
import { whatsappLink, getSettings } from "@/lib/settings";
import { BrowserFrame } from "@/components/site/BrowserFrame";
import { ButtonLink, Icon } from "@/components/site/ui";
import { Reveal } from "@/components/site/Reveal";
import { isPreview, resolveLang } from "@/components/site/CmsPage";
import type { ProjectSectionToggles } from "@/db/schema";

type Props = { params: Promise<{ lang: string; slug: string }>; searchParams: Promise<{ preview?: string }> };

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { lang: raw, slug } = await params;
  const lang = await resolveLang(raw);
  const preview = await isPreview(await searchParams);
  const d = await getProjectDetail(slug, preview);
  if (!d) return {};
  const p = d.row;
  const hasSeoTitle = p.seoTitle.bn || p.seoTitle.en;
  const hasSeoDesc = p.seoDescription.bn || p.seoDescription.en;
  return buildMetadata({
    lang,
    path: `/work/${slug}`,
    title: hasSeoTitle ? p.seoTitle : p.title,
    description: hasSeoDesc ? p.seoDescription : p.shortDescription,
    image: p.ogImage || p.coverImage || p.desktopImage,
    preview: preview || p.status !== "published",
    type: "article",
  });
}

const on = (t: ProjectSectionToggles, k: string) => t[k] !== false;

function Title({ children, id }: { children: React.ReactNode; id?: string }) {
  return (
    <h2 id={id} className="mb-10 text-2xl font-semibold tracking-tight sm:text-3xl">
      {children}
    </h2>
  );
}

export default async function ProjectPage({ params, searchParams }: Props) {
  const { lang: raw, slug } = await params;
  const lang = await resolveLang(raw);
  const preview = await isPreview(await searchParams);
  const d = await getProjectDetail(slug, preview);
  if (!d) notFound();
  const t = dict[lang];
  const { row: p, category } = d;
  const pub = toPublic(p, category, lang);
  const tg = p.sectionToggles;
  const { general } = await getSettings();
  const wa = whatsappLink(general.whatsappNumber, loc(general.whatsappMessage, lang));
  const gallery = d.media.filter((m) => m.kind === "gallery");
  const desktop = d.media.filter((m) => m.kind === "desktop");
  const mobile = d.media.filter((m) => m.kind === "mobile");
  const videos = d.media.filter((m) => m.kind === "video");
  const host = p.liveUrl ? p.liveUrl.replace(/^https?:\/\//, "").replace(/\/$/, "") : undefined;

  const ld = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: pub.title,
    description: pub.description,
    url: `${siteUrl()}/${lang}/work/${p.slug}`,
    image: p.ogImage || p.coverImage || p.desktopImage ? new URL(p.ogImage || p.coverImage || p.desktopImage, siteUrl()).toString() : undefined,
    dateCreated: p.year ? String(p.year) : undefined,
    creator: { "@type": "Organization", name: general.brandName },
    keywords: p.technologies.join(", ") || undefined,
  };

  return (
    <article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      {(preview || p.status !== "published") && (
        <div className="border-b border-amber-500/40 bg-amber-100 px-4 py-2 text-center text-xs font-medium text-amber-900">Preview — this project is not published ({p.status}).</div>
      )}

      <header className="container-x pt-14 sm:pt-20">
        <Link href={withLang("/work", lang)} className="mb-10 inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-fg">
          <Icon name="arrow" className="size-4 rotate-180" /> {dict[lang].allWork} · Work
        </Link>
        <div className="grid items-end gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8">
            {pub.category && <p className="eyebrow mb-5">{pub.category}</p>}
            <h1 className="display text-[clamp(2.4rem,6.4vw,5.5rem)]">{pub.title}</h1>
            {pub.description && <p className="lead mt-6">{pub.description}</p>}
          </div>
          <div className="lg:col-span-4 lg:justify-self-end">
            {pub.showLive && (
              <ButtonLink href={p.liveUrl} external arrow>
                {pub.liveLabel || (lang === "bn" ? "লাইভ ওয়েবসাইট দেখুন" : "Visit Live Website")}
              </ButtonLink>
            )}
          </div>
        </div>
        <dl className="mt-12 grid grid-cols-2 gap-6 border-y border-line py-6 text-sm sm:grid-cols-4">
          {pub.category && <Meta k={t.category} v={pub.category} />}
          {p.year && <Meta k={t.year} v={String(p.year)} />}
          {p.projectStatus && <Meta k={t.status} v={p.projectStatus} />}
          {host && <Meta k="URL" v={host} />}
        </dl>
        <div className="group/frame mt-12">
          <BrowserFrame src={p.desktopImage} alt={pub.title} label={host} priority className="shadow-[var(--shadow)]" />
        </div>
      </header>

      {on(tg, "overview") && pub.long && (
        <section className="container-x grid gap-8 py-20 lg:grid-cols-12 sm:py-28" aria-label={t.overview}>
          <p className="eyebrow lg:col-span-3">{t.overview}</p>
          <p className="whitespace-pre-line text-xl leading-relaxed tracking-tight lg:col-span-8 sm:text-2xl">{pub.long}</p>
        </section>
      )}

      {on(tg, "problemSolution") && (loc(p.problem, lang) || loc(p.solution, lang)) && (
        <section className="border-y border-line bg-surface">
          <div className="container-x grid gap-12 py-20 md:grid-cols-2 sm:py-24">
            {loc(p.problem, lang) && (
              <Reveal>
                <p className="eyebrow mb-4">{t.problem}</p>
                <p className="whitespace-pre-line text-lg leading-relaxed">{loc(p.problem, lang)}</p>
              </Reveal>
            )}
            {loc(p.solution, lang) && (
              <Reveal delay={0.1}>
                <p className="eyebrow mb-4">{t.solution}</p>
                <p className="whitespace-pre-line text-lg leading-relaxed">{loc(p.solution, lang)}</p>
              </Reveal>
            )}
          </div>
        </section>
      )}

      {on(tg, "features") && p.features.length > 0 && (
        <section className="container-x py-20 sm:py-28">
          <Title>{t.features}</Title>
          <ul className="grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
            {p.features.map((f, i) => (
              <li key={i} className="border-t border-fg pb-10 pt-5">
                <span className="text-sm tabular-nums text-muted">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="mt-4 text-lg font-semibold">{loc(f.title, lang)}</h3>
                <p className="mt-2 text-[0.95rem] leading-relaxed text-muted">{loc(f.text, lang)}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      {on(tg, "gallery") && gallery.length > 0 && (
        <section className="container-x py-12 sm:py-20">
          <Title>{t.gallery}</Title>
          <div className="grid gap-4 sm:grid-cols-2">
            {gallery.map((m) => (
              <Reveal key={m.id}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={m.url} alt={loc(m.caption, lang) || pub.title} loading="lazy" className="w-full rounded-lg border border-line" />
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {on(tg, "desktop") && desktop.length > 0 && (
        <section className="container-x py-12 sm:py-20">
          <Title>{t.desktop}</Title>
          <div className="grid gap-10">
            {desktop.map((m) => (
              <Reveal key={m.id}>
                <div className="group/frame">
                  <BrowserFrame src={m.url} alt={loc(m.caption, lang) || pub.title} label={host} className="shadow-[var(--shadow)]" />
                </div>
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {on(tg, "mobile") && mobile.length > 0 && (
        <section className="container-x py-12 sm:py-20">
          <Title>{t.mobile}</Title>
          <div className="no-scrollbar -mx-5 flex gap-6 overflow-x-auto px-5 pb-4 sm:mx-0 sm:flex-wrap sm:px-0">
            {mobile.map((m) => (
              <div key={m.id} className="w-56 shrink-0 overflow-hidden rounded-[28px] border-[6px] border-fg/90 bg-card shadow-[var(--shadow)] sm:w-60">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={m.url} alt={loc(m.caption, lang) || pub.title} loading="lazy" className="aspect-[9/19] w-full object-cover object-top" />
              </div>
            ))}
          </div>
        </section>
      )}

      {on(tg, "videos") && videos.length > 0 && (
        <section className="container-x py-12 sm:py-20">
          <Title>{t.videos}</Title>
          <div className="grid gap-6 md:grid-cols-2">
            {videos.map((m) => (
              <video key={m.id} src={m.url} poster={m.poster || undefined} controls preload="metadata" playsInline className="w-full rounded-lg border border-line bg-black" />
            ))}
          </div>
        </section>
      )}

      {on(tg, "tech") && p.technologies.length > 0 && (
        <section className="container-x py-12 sm:py-20">
          <Title>{t.tech}</Title>
          <ul className="flex flex-wrap gap-3">
            {p.technologies.map((x) => (
              <li key={x} className="rounded-full border border-line px-5 py-2.5 text-sm">
                {x}
              </li>
            ))}
          </ul>
        </section>
      )}

      {on(tg, "related") && d.related.length > 0 && (
        <section className="container-x py-20 sm:py-28">
          <Title>{t.related}</Title>
          <div className="grid gap-10 md:grid-cols-3">
            {d.related.map((r) => {
              const rp = toPublic(r.row, r.cat, lang);
              return (
                <Link key={rp.id} href={withLang(`/work/${rp.slug}`, lang)} className="group group/frame block">
                  <div className="transition-transform duration-500 group-hover:-translate-y-2">
                    <BrowserFrame src={rp.image} alt={rp.title} />
                  </div>
                  <p className="eyebrow mt-5">{rp.category}</p>
                  <h3 className="mt-1 text-lg font-semibold">{rp.title}</h3>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {on(tg, "prevNext") && (d.prev || d.next) && (
        <nav className="container-x grid border-y border-line sm:grid-cols-2" aria-label="Project navigation">
          {d.prev ? (
            <Link href={withLang(`/work/${d.prev.row.slug}`, lang)} className="group flex flex-col gap-2 border-b border-line py-10 transition-colors hover:bg-surface sm:border-b-0 sm:border-r sm:pr-8">
              <span className="eyebrow flex items-center gap-2"><Icon name="arrow" className="size-3.5 rotate-180" />{t.previous}</span>
              <span className="text-2xl font-semibold tracking-tight">{loc(d.prev.row.title, lang)}</span>
            </Link>
          ) : <span />}
          {d.next && (
            <Link href={withLang(`/work/${d.next.row.slug}`, lang)} className="group flex flex-col gap-2 py-10 transition-colors hover:bg-surface sm:items-end sm:pl-8 sm:text-right">
              <span className="eyebrow flex items-center gap-2">{t.next}<Icon name="arrow" className="size-3.5" /></span>
              <span className="text-2xl font-semibold tracking-tight">{loc(d.next.row.title, lang)}</span>
            </Link>
          )}
        </nav>
      )}

      {on(tg, "cta") && (
        <section className="container-x py-20 sm:py-28">
          <div className="relative overflow-hidden rounded-2xl bg-inv px-6 py-20 text-center text-inv-fg sm:px-16">
            <div className="grid-bg absolute inset-0" aria-hidden />
            <div className="relative">
              <h2 className="display mx-auto max-w-[20ch] text-[clamp(2rem,5vw,4rem)]">
                {lang === "bn" ? "আপনার প্রজেক্ট নিয়ে কথা বলুন।" : "Have a project in mind? Let's talk."}
              </h2>
              <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
                <ButtonLink href={withLang("/contact", lang)} variant="inverse" arrow>
                  {lang === "bn" ? "প্রজেক্ট শুরু করুন" : "Start a Project"}
                </ButtonLink>
                {wa && (
                  <ButtonLink href={wa} variant="ghost-inv" external>
                    <Icon name="whatsapp" className="size-[18px]" /> WhatsApp
                  </ButtonLink>
                )}
              </div>
            </div>
          </div>
        </section>
      )}
    </article>
  );
}

function Meta({ k, v }: { k: string; v: string }) {
  return (
    <div>
      <dt className="eyebrow">{k}</dt>
      <dd className="mt-1.5 break-all font-medium">{v}</dd>
    </div>
  );
}
