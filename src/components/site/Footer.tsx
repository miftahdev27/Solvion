import Link from "next/link";
import { getNav } from "@/lib/content";
import { getSettings, whatsappLink } from "@/lib/settings";
import { dict, loc, withLang, type Lang } from "@/lib/i18n";
import { Icon } from "./ui";
import { Logo } from "./Header";

const SOCIALS = ["facebook", "linkedin", "instagram", "x", "youtube", "github"] as const;

export async function Footer({ lang }: { lang: Lang }) {
  const [{ general }, nav] = await Promise.all([getSettings(), getNav("footer")]);
  const t = dict[lang];
  const wa = whatsappLink(general.whatsappNumber, loc(general.whatsappMessage, lang));
  const socials = SOCIALS.filter((s) => general.social[s]);
  const year = new Date().getFullYear();

  return (
    <footer className="mt-24 border-t border-line">
      <div className="container-x grid gap-12 py-16 md:grid-cols-12">
        <div className="md:col-span-5">
          <Logo brand={general.brandName} logo={general.logo} />
          <p className="mt-6 max-w-sm text-[0.95rem] leading-relaxed text-muted">{loc(general.description, lang)}</p>
          {socials.length > 0 && (
            <div className="mt-8 flex flex-wrap gap-2">
              {socials.map((s) => (
                <a
                  key={s}
                  href={general.social[s]}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s}
                  className="grid size-10 place-items-center rounded-full border border-line text-muted transition-colors hover:border-fg hover:text-fg"
                >
                  <Icon name={s} className="size-[17px]" />
                </a>
              ))}
            </div>
          )}
        </div>

        <nav aria-label="Footer" className="md:col-span-3 md:col-start-7">
          <p className="eyebrow mb-5">{t.menu}</p>
          <ul className="space-y-3">
            {nav.map((n) => (
              <li key={n.id}>
                <Link href={withLang(n.href, lang)} className="text-[0.95rem] transition-colors hover:text-muted">
                  {loc(n.label, lang)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="md:col-span-3">
          <p className="eyebrow mb-5">{t.contact}</p>
          <ul className="space-y-3 text-[0.95rem]">
            {general.email && (
              <li>
                <a href={`mailto:${general.email}`} className="transition-colors hover:text-muted">
                  {general.email}
                </a>
              </li>
            )}
            {general.phone && <li>{general.phone}</li>}
            {wa && (
              <li>
                <a href={wa} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-muted">
                  WhatsApp
                </a>
              </li>
            )}
            {loc(general.address, lang) && <li className="text-muted">{loc(general.address, lang)}</li>}
          </ul>
        </div>
      </div>
      <div className="border-t border-line">
        <div className="container-x flex flex-col gap-2 py-6 text-[0.8rem] text-muted sm:flex-row sm:justify-between">
          <p>
            © {year} {general.brandName}. {loc(general.copyright, lang)}
          </p>
          <Link href={withLang("/services", lang)} className="transition-colors hover:text-fg">
            {t.services}
          </Link>
        </div>
      </div>
    </footer>
  );
}
