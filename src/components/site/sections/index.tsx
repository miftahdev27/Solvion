import Link from "next/link";
import type { ReactNode } from "react";
import type { StoredSection } from "@/db/schema";
import { dict, loc, withLang, type Lang } from "@/lib/i18n";
import { getCategories, getFaqs, getProjects, getServices, getTestimonials } from "@/lib/content";
import { getSettings, whatsappLink } from "@/lib/settings";
import { ButtonLink, Icon, SectionHead } from "../ui";
import { Reveal } from "../Reveal";
import { HeroShowcase, type ShowcaseSlot } from "../HeroShowcase";
import { ExploreAll, FeaturedWork } from "../FeaturedWork";
import { ProjectGrid } from "../ProjectGrid";

type Ctx = { lang: Lang; preview: boolean; wa: string };
// Section data is validated on write by the CMS; renderers read it defensively.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type D = Record<string, any>;
type Props = { s: StoredSection; ctx: Ctx; d: D };

const resolveHref = (h: string | undefined, ctx: Ctx) => (h === "whatsapp" ? ctx.wa : h ? withLang(h, ctx.lang) : "");

function Wrap({ children, id, className = "" }: { children: ReactNode; id?: string; className?: string }) {
  return (
    <section id={id} className={`container-x py-20 sm:py-28 ${className}`}>
      {children}
    </section>
  );
}

/* ---------------- Hero ---------------- */
async function Hero({ ctx, d }: Props) {
  const { lang } = ctx;
  const t = dict[lang];
  const projects = await getProjects(lang, { preview: ctx.preview });
  const slots: ShowcaseSlot[] = ((d.slots as D[]) ?? []).slice(0, 4).map((s) => {
    const project = projects.find((p) => p.slug === s.projectSlug) ?? null;
    return { image: s.image || "", label: loc(s.label, lang), alt: project?.title ?? "", project };
  });
  const p1 = resolveHref(d.primaryCta?.href, ctx);
  const p2 = resolveHref(d.secondaryCta?.href, ctx);
  return (
    <section className="relative overflow-hidden pb-10 pt-14 sm:pt-20">
      <div className="dots-bg pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_50%_20%,#000_10%,transparent_65%)]" aria-hidden />
      <div className="container-x relative text-center">
        {loc(d.badge, lang) && (
          <Reveal y={12}>
            <p className="mx-auto inline-flex items-center gap-2.5 rounded-full border border-line bg-card px-4 py-1.5 text-[0.8rem] text-muted">
              <span className="relative flex size-2">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-500 opacity-60" />
                <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
              </span>
              {loc(d.badge, lang)}
            </p>
          </Reveal>
        )}
        <Reveal delay={0.08}>
          <h1 className="display mx-auto mt-8 max-w-[16ch] text-[clamp(2.25rem,6.8vw,5.8rem)] sm:max-w-[18ch]">{loc(d.headline, lang)}</h1>
        </Reveal>
        <Reveal delay={0.16}>
          <p className="lead mx-auto mt-7 text-center">{loc(d.sub, lang)}</p>
        </Reveal>
        <Reveal delay={0.24}>
          <div className="mt-10 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
            {p1 && <ButtonLink href={p1} arrow>{loc(d.primaryCta?.label, lang)}</ButtonLink>}
            {p2 && <ButtonLink href={p2} variant="outline">{loc(d.secondaryCta?.label, lang)}</ButtonLink>}
          </div>
        </Reveal>
      </div>
      <div className="container-x relative mt-16 sm:mt-24">
        <HeroShowcase
          slots={slots}
          lang={lang}
          placeholder={t.placeholder}
          labels={{ viewProject: t.viewProject, close: t.close, year: t.year, status: t.status, tech: t.tech }}
        />
      </div>
    </section>
  );
}

/* ---------------- Featured work ---------------- */
async function FeaturedWorkSection({ s, ctx, d }: Props) {
  const t = dict[ctx.lang];
  const projects = await getProjects(ctx.lang, { featured: true, preview: ctx.preview });
  return (
    <Wrap id="work">
      <Reveal>
        <SectionHead eyebrow={loc(d.eyebrow, ctx.lang)} title={loc(d.title, ctx.lang)} intro={loc(d.intro, ctx.lang)} />
      </Reveal>
      <div className="mt-16">
        <FeaturedWork
          projects={projects}
          variant={s.variant}
          lang={ctx.lang}
          empty={t.noProjects}
          labels={{ viewProject: t.viewProject, close: t.close, year: t.year, status: t.status, tech: t.tech }}
        />
      </div>
      <ExploreAll href={resolveHref(d.ctaHref || "/work", ctx)} label={loc(d.ctaLabel, ctx.lang) || "Explore All Work"} />
    </Wrap>
  );
}

/* ---------------- Services ---------------- */
async function groupedServices(lang: Lang) {
  const list = await getServices();
  const groups: { name: string; items: typeof list }[] = [];
  for (const s of list) {
    const name = loc(s.group, lang);
    let g = groups.find((x) => x.name === name);
    if (!g) groups.push((g = { name, items: [] }));
    g.items.push(s);
  }
  return groups;
}

async function ServicesOverview({ s, ctx, d }: Props) {
  const groups = await groupedServices(ctx.lang);
  let n = 0;
  return (
    <Wrap id="services">
      <div className="grid gap-14 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-28">
            <Reveal>
              <SectionHead eyebrow={loc(d.eyebrow, ctx.lang)} title={loc(d.title, ctx.lang)} intro={loc(d.intro, ctx.lang)} />
              <div className="mt-8">
                <ButtonLink href={resolveHref(d.ctaHref || "/services", ctx)} variant="outline" arrow>
                  {loc(d.ctaLabel, ctx.lang)}
                </ButtonLink>
              </div>
            </Reveal>
          </div>
        </div>
        <div className="lg:col-span-8">
          {groups.map((g) => (
            <div key={g.name} className="mb-12 last:mb-0">
              <p className="eyebrow mb-4 border-b border-line pb-4">{g.name}</p>
              <ul>
                {g.items.map((sv) => {
                  n++;
                  return (
                    <li key={sv.id}>
                      <Reveal>
                        <Link
                          href={withLang("/services", ctx.lang) + `#service-${sv.id}`}
                          className={`group grid items-baseline gap-x-6 gap-y-1 border-b border-line py-6 transition-colors sm:grid-cols-[3rem_1fr_auto] ${
                            s.variant === "list" ? "" : "hover:bg-surface sm:-mx-4 sm:px-4"
                          }`}
                        >
                          <span className="text-sm tabular-nums text-muted">{String(n).padStart(2, "0")}</span>
                          <div>
                            <h3 className="text-xl font-semibold tracking-tight sm:text-2xl">{loc(sv.title, ctx.lang)}</h3>
                            <p className="mt-1.5 max-w-xl text-[0.95rem] text-muted">{loc(sv.description, ctx.lang)}</p>
                          </div>
                          <Icon name="arrow-ur" className="hidden size-5 text-muted transition-all duration-300 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-fg sm:block" />
                        </Link>
                      </Reveal>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </Wrap>
  );
}

async function ServicesList({ ctx, d }: Props) {
  const groups = await groupedServices(ctx.lang);
  const t = dict[ctx.lang];
  return (
    <Wrap className="pt-4 sm:pt-8">
      {groups.map((g) => (
        <div key={g.name} className="mb-20 last:mb-0">
          <p className="eyebrow mb-2">{g.name}</p>
          {g.items.map((sv, i) => (
            <Reveal key={sv.id}>
              <article id={`service-${sv.id}`} className="grid scroll-mt-28 gap-8 border-t border-line py-10 lg:grid-cols-12 lg:py-14">
                <div className="lg:col-span-5">
                  <span className="text-sm tabular-nums text-muted">{String(i + 1).padStart(2, "0")}</span>
                  <h2 className="mt-3 text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">{loc(sv.title, ctx.lang)}</h2>
                  <p className="mt-4 text-muted">{loc(sv.description, ctx.lang)}</p>
                </div>
                <div className="lg:col-span-6 lg:col-start-7">
                  {sv.image && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={sv.image} alt={loc(sv.title, ctx.lang)} loading="lazy" className="mb-8 aspect-[16/9] w-full rounded-lg border border-line object-cover" />
                  )}
                  {loc(sv.details, ctx.lang) && <p className="leading-relaxed">{loc(sv.details, ctx.lang)}</p>}
                  {sv.features.length > 0 && (
                    <div className="mt-8">
                      <p className="eyebrow mb-3">{t.included}</p>
                      <ul className="divide-y divide-line border-y border-line">
                        {sv.features.map((f, k) => (
                          <li key={k} className="flex items-center gap-3 py-3 text-[0.95rem]">
                            <span className="size-1.5 rounded-full bg-fg" />
                            {loc(f.text, ctx.lang)}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  <div className="mt-8">
                    <ButtonLink href={withLang("/contact", ctx.lang)} variant="outline" arrow>
                      {loc(d.cta, ctx.lang) || dict[ctx.lang].contact}
                    </ButtonLink>
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      ))}
    </Wrap>
  );
}

/* ---------------- FAQ / testimonials ---------------- */
async function Faq({ ctx, d }: Props) {
  const items = await getFaqs();
  if (!items.length) return null;
  const ld = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((q) => ({ "@type": "Question", name: loc(q.question, ctx.lang), acceptedAnswer: { "@type": "Answer", text: loc(q.answer, ctx.lang) } })),
  };
  return (
    <Wrap id="faq">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <div className="grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <SectionHead eyebrow={loc(d.eyebrow, ctx.lang)} title={loc(d.title, ctx.lang)} intro={loc(d.intro, ctx.lang)} />
        </div>
        <div className="lg:col-span-7 lg:col-start-6">
          <div className="border-t border-line">
            {items.map((q) => (
              <details key={q.id} className="group border-b border-line">
                <summary className="flex cursor-pointer items-center justify-between gap-6 py-6 text-lg font-medium">
                  {loc(q.question, ctx.lang)}
                  <span className="faq-plus grid size-8 shrink-0 place-items-center rounded-full border border-line text-lg leading-none transition-transform duration-300">+</span>
                </summary>
                <p className="max-w-2xl pb-6 leading-relaxed text-muted">{loc(q.answer, ctx.lang)}</p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </Wrap>
  );
}

async function Testimonials({ ctx, d }: Props) {
  const items = await getTestimonials();
  if (!items.length) return null;
  return (
    <Wrap>
      <SectionHead eyebrow={loc(d.eyebrow, ctx.lang)} title={loc(d.title, ctx.lang)} />
      <div className="mt-14 grid gap-px overflow-hidden rounded-xl border border-line bg-line md:grid-cols-2">
        {items.map((q) => (
          <figure key={q.id} className="bg-bg p-8 sm:p-10">
            <blockquote className="text-xl leading-relaxed tracking-tight">“{loc(q.quote, ctx.lang)}”</blockquote>
            <figcaption className="mt-6 text-sm">
              <span className="font-medium">{q.author}</span>
              {loc(q.role, ctx.lang) && <span className="text-muted"> — {loc(q.role, ctx.lang)}</span>}
            </figcaption>
          </figure>
        ))}
      </div>
    </Wrap>
  );
}

/* ---------------- Text-based sections ---------------- */
function AboutPreview({ ctx, d }: Props) {
  return (
    <section className="border-y border-line bg-surface">
      <div className="container-x grid gap-14 py-20 sm:py-28 lg:grid-cols-12">
        <Reveal className="lg:col-span-6">
          <p className="eyebrow mb-5">{loc(d.eyebrow, ctx.lang)}</p>
          <h2 className="h2">{loc(d.title, ctx.lang)}</h2>
          <p className="lead mt-6">{loc(d.body, ctx.lang)}</p>
          {d.ctaHref && (
            <div className="mt-9">
              <ButtonLink href={resolveHref(d.ctaHref, ctx)} arrow>{loc(d.ctaLabel, ctx.lang)}</ButtonLink>
            </div>
          )}
        </Reveal>
        <div className="lg:col-span-5 lg:col-start-8">
          {((d.points as D[]) ?? []).map((p, i) => (
            <Reveal key={i} delay={i * 0.08}>
              <div className="grid grid-cols-[2.5rem_1fr] gap-4 border-t border-line py-7 first:border-t-0 first:pt-0">
                <span className="text-sm tabular-nums text-muted">{String(i + 1).padStart(2, "0")}</span>
                <div>
                  <h3 className="text-lg font-semibold tracking-tight">{loc(p.title, ctx.lang)}</h3>
                  <p className="mt-2 text-[0.95rem] leading-relaxed text-muted">{loc(p.text, ctx.lang)}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function Capabilities({ s, ctx, d }: Props) {
  const items = (d.items as D[]) ?? [];
  return (
    <Wrap>
      <Reveal>
        <SectionHead eyebrow={loc(d.eyebrow, ctx.lang)} title={loc(d.title, ctx.lang)} intro={loc(d.intro, ctx.lang)} />
      </Reveal>
      {s.variant === "list" ? (
        <ul className="mt-14 border-t border-line">
          {items.map((it, i) => (
            <li key={i}>
              <Reveal>
                <div className="grid gap-3 border-b border-line py-7 sm:grid-cols-[4rem_1fr_1.2fr] sm:gap-6">
                  <span className="text-sm tabular-nums text-muted">{String(i + 1).padStart(2, "0")}</span>
                  <h3 className="text-xl font-semibold tracking-tight">{loc(it.title, ctx.lang)}</h3>
                  <p className="text-muted">{loc(it.text, ctx.lang)}</p>
                </div>
              </Reveal>
            </li>
          ))}
        </ul>
      ) : (
        <ul className="mt-14 grid gap-x-10 gap-y-0 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((it, i) => (
            <li key={i}>
              <Reveal delay={(i % 3) * 0.08}>
                <div className="h-full border-t border-fg pb-12 pt-6">
                  <span className="text-sm tabular-nums text-muted">{String(i + 1).padStart(2, "0")}</span>
                  <h3 className="mt-5 text-xl font-semibold tracking-tight">{loc(it.title, ctx.lang)}</h3>
                  <p className="mt-3 text-[0.95rem] leading-relaxed text-muted">{loc(it.text, ctx.lang)}</p>
                </div>
              </Reveal>
            </li>
          ))}
        </ul>
      )}
    </Wrap>
  );
}

function Cta({ s, ctx, d }: Props) {
  const dark = s.variant !== "light";
  const p = resolveHref(d.primary?.href, ctx);
  const q = resolveHref(d.secondary?.href, ctx);
  return (
    <section className="container-x py-12 sm:py-20">
      <Reveal>
        <div className={`relative overflow-hidden rounded-2xl px-6 py-20 text-center sm:px-16 sm:py-28 ${dark ? "bg-inv text-inv-fg" : "border border-line bg-surface"}`}>
          {dark && <div className="grid-bg absolute inset-0" aria-hidden />}
          <div className="relative">
            <h2 className="display mx-auto max-w-[20ch] text-[clamp(2.1rem,5.6vw,4.8rem)]">{loc(d.title, ctx.lang)}</h2>
            <p className={`mx-auto mt-6 max-w-xl text-lg ${dark ? "opacity-70" : "text-muted"}`}>{loc(d.text, ctx.lang)}</p>
            <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
              {p && (
                <ButtonLink href={p} variant={dark ? "inverse" : "primary"} arrow>
                  {loc(d.primary?.label, ctx.lang)}
                </ButtonLink>
              )}
              {q && (
                <ButtonLink href={q} variant={dark ? "ghost-inv" : "outline"} external={d.secondary?.href === "whatsapp"}>
                  {d.secondary?.href === "whatsapp" && <Icon name="whatsapp" className="size-[18px]" />}
                  {loc(d.secondary?.label, ctx.lang)}
                </ButtonLink>
              )}
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

function TextImage({ s, ctx, d }: Props) {
  const hasImg = s.variant !== "text-only" && d.image;
  const cta = resolveHref(d.ctaHref, ctx);
  return (
    <Wrap className="border-t border-line first:border-t-0">
      <div className={`grid gap-12 lg:grid-cols-12 ${s.variant === "image-left" ? "" : ""}`}>
        <Reveal className={`${hasImg ? "lg:col-span-5" : "lg:col-span-4"} ${s.variant === "image-left" && hasImg ? "lg:order-2 lg:col-start-8" : ""}`}>
          <p className="eyebrow">{loc(d.eyebrow, ctx.lang)}</p>
          {!hasImg && <></>}
          {hasImg && <h2 className="h2 mt-5">{loc(d.title, ctx.lang)}</h2>}
        </Reveal>
        <Reveal className={`${hasImg ? "lg:col-span-6" : "lg:col-span-8"} ${s.variant === "image-left" && hasImg ? "lg:order-1 lg:col-start-1" : hasImg ? "lg:col-start-7" : ""}`}>
          {!hasImg && <h2 className="h2 mb-6">{loc(d.title, ctx.lang)}</h2>}
          {hasImg && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={d.image} alt={loc(d.title, ctx.lang)} loading="lazy" className="mb-8 aspect-[4/3] w-full rounded-lg border border-line object-cover" />
          )}
          <p className="lead">{loc(d.body, ctx.lang)}</p>
          {cta && (
            <div className="mt-8">
              <ButtonLink href={cta} variant="outline" arrow>{loc(d.ctaLabel, ctx.lang)}</ButtonLink>
            </div>
          )}
        </Reveal>
      </div>
    </Wrap>
  );
}

function PageHero({ s, ctx, d }: Props) {
  const center = s.variant === "center";
  return (
    <section className="container-x pb-6 pt-20 sm:pt-28">
      <Reveal>
        <div className={center ? "mx-auto text-center" : ""}>
          <p className="eyebrow mb-6">{loc(d.eyebrow, ctx.lang)}</p>
          <h1 className={`display text-[clamp(2.4rem,6.6vw,5.6rem)] ${center ? "mx-auto" : ""} max-w-[20ch]`}>{loc(d.title, ctx.lang)}</h1>
          <p className={`lead mt-7 ${center ? "mx-auto" : ""}`}>{loc(d.intro, ctx.lang)}</p>
        </div>
      </Reveal>
    </section>
  );
}

async function ProjectGridSection({ ctx, d }: Props) {
  const [projects, cats] = await Promise.all([getProjects(ctx.lang, { preview: ctx.preview }), getCategories()]);
  return (
    <Wrap className="pt-12 sm:pt-16">
      <ProjectGrid
        projects={projects}
        categories={cats.map((c) => ({ slug: c.slug, name: loc(c.name, ctx.lang) }))}
        allLabel={loc(d.allLabel, ctx.lang) || dict[ctx.lang].allWork}
        empty={loc(d.emptyText, ctx.lang) || dict[ctx.lang].noProjects}
        lang={ctx.lang}
      />
    </Wrap>
  );
}

function Gallery({ s, ctx, d }: Props) {
  const imgs = ((d.images as D[]) ?? []).filter((i) => i.image);
  if (!imgs.length) return null;
  return (
    <Wrap>
      <SectionHead eyebrow={loc(d.eyebrow, ctx.lang)} title={loc(d.title, ctx.lang)} />
      <div className={`mt-12 grid gap-4 ${s.variant === "wide" ? "" : "sm:grid-cols-2 lg:grid-cols-3"}`}>
        {imgs.map((i, k) => (
          <Reveal key={k}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={i.image} alt={loc(i.alt, ctx.lang)} loading="lazy" className="w-full rounded-lg border border-line object-cover" />
          </Reveal>
        ))}
      </div>
    </Wrap>
  );
}

async function ContactInfo({ ctx, d }: Props) {
  const { general } = await getSettings();
  const t = dict[ctx.lang];
  const msg = loc(general.whatsappMessage, ctx.lang);
  const wa = whatsappLink(general.whatsappNumber, msg);
  const inquiry = wa || (general.email ? `mailto:${general.email}` : "");
  const channels = [
    wa && { id: "whatsapp", label: "WhatsApp", value: general.whatsappNumber.startsWith("+") ? general.whatsappNumber : `+${general.whatsappNumber.replace(/\D/g, "")}`, href: wa },
    general.email && { id: "mail", label: "Email", value: general.email, href: `mailto:${general.email}` },
    general.social.facebook && { id: "facebook", label: "Facebook", value: general.social.facebook.replace(/^https?:\/\/(www\.)?/, ""), href: general.social.facebook },
    general.social.linkedin && { id: "linkedin", label: "LinkedIn", value: general.social.linkedin.replace(/^https?:\/\/(www\.)?/, ""), href: general.social.linkedin },
    general.social.instagram && { id: "instagram", label: "Instagram", value: general.social.instagram.replace(/^https?:\/\/(www\.)?/, ""), href: general.social.instagram },
  ].filter(Boolean) as { id: string; label: string; value: string; href: string }[];
  return (
    <Wrap className="pt-12">
      <div className="grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <p className="eyebrow mb-4">{loc(d.eyebrow, ctx.lang)}</p>
          <h2 className="h2 mb-10">{loc(d.title, ctx.lang)}</h2>
          {channels.length === 0 ? (
            <p className="rounded-xl border border-dashed border-line p-8 text-muted">{t.noProjects.length ? (ctx.lang === "bn" ? "যোগাযোগের তথ্য শীঘ্রই যুক্ত হবে।" : "Contact details will be available soon.") : ""}</p>
          ) : (
            <ul className="border-t border-line">
              {channels.map((c) => (
                <li key={c.id}>
                  <a href={c.href} target={c.href.startsWith("mailto") ? undefined : "_blank"} rel="noopener noreferrer" className="group grid grid-cols-[2.5rem_1fr_auto] items-center gap-4 border-b border-line py-6 transition-colors hover:bg-surface sm:-mx-4 sm:px-4">
                    <Icon name={c.id} className="size-5" />
                    <div>
                      <p className="eyebrow">{c.label}</p>
                      <p className="mt-1 break-all text-lg font-medium tracking-tight sm:text-2xl">{c.value}</p>
                    </div>
                    <Icon name="arrow-ur" className="size-5 text-muted transition-all group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-fg" />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="lg:col-span-5">
          <div className="relative overflow-hidden rounded-2xl bg-inv p-8 text-inv-fg sm:p-10 lg:sticky lg:top-28">
            <div className="grid-bg absolute inset-0" aria-hidden />
            <div className="relative">
              <h3 className="text-3xl font-semibold leading-tight tracking-tight">{loc(d.inquiryTitle, ctx.lang)}</h3>
              <p className="mt-4 opacity-70">{loc(d.inquiryText, ctx.lang)}</p>
              {inquiry && (
                <div className="mt-8">
                  <ButtonLink href={inquiry} variant="inverse" external={inquiry.startsWith("http")} arrow>
                    {loc(d.inquiryLabel, ctx.lang)}
                  </ButtonLink>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </Wrap>
  );
}

const RENDERERS: Record<string, (p: Props) => ReactNode | Promise<ReactNode>> = {
  hero: Hero,
  featuredWork: FeaturedWorkSection,
  servicesOverview: ServicesOverview,
  servicesList: ServicesList,
  faq: Faq,
  testimonials: Testimonials,
  aboutPreview: AboutPreview,
  capabilities: Capabilities,
  cta: Cta,
  textImage: TextImage,
  pageHero: PageHero,
  projectGrid: ProjectGridSection,
  gallery: Gallery,
  contactInfo: ContactInfo,
};

export async function SectionRenderer({ sections, lang, preview }: { sections: StoredSection[]; lang: Lang; preview: boolean }) {
  const { general } = await getSettings();
  const ctx: Ctx = { lang, preview, wa: whatsappLink(general.whatsappNumber, loc(general.whatsappMessage, lang)) };
  return (
    <>
      {sections
        .filter((s) => s.visible)
        .map((s) => {
          const R = RENDERERS[s.type];
          if (!R) return null;
          const Comp = R as (p: Props) => ReactNode;
          return <Comp key={s.id} s={s} ctx={ctx} d={s.data as D} />;
        })}
    </>
  );
}
