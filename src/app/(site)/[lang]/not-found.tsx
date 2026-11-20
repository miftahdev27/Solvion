import Link from "next/link";
import { getSettings } from "@/lib/settings";
import { dict } from "@/lib/i18n";

export default async function NotFound() {
  const lang = (await getSettings()).language.default;
  const t = dict[lang];
  return (
    <section className="container-x relative flex min-h-[70dvh] flex-col items-start justify-center py-24">
      <p className="eyebrow mb-6">404</p>
      <h1 className="display max-w-[16ch] text-[clamp(2.6rem,8vw,6.5rem)]">{t.notFoundTitle}</h1>
      <p className="lead mt-6">{t.notFoundText}</p>
      <Link href={`/${lang}`} className="mt-10 inline-flex h-12 items-center rounded-full bg-fg px-7 font-medium text-bg transition-opacity hover:opacity-85">
        {t.backHome}
      </Link>
      <span aria-hidden className="pointer-events-none absolute -right-4 bottom-0 select-none text-[22vw] font-semibold leading-none tracking-tighter text-fg/[0.04]">
        404
      </span>
    </section>
  );
}
