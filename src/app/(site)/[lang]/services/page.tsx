import { CmsPage, cmsMetadata, type PageProps } from "@/components/site/CmsPage";
import { getServices } from "@/lib/content";
import { loc } from "@/lib/i18n";
import { resolveLang } from "@/components/site/CmsPage";
import { siteUrl } from "@/lib/seo";

export const generateMetadata = (p: PageProps) => cmsMetadata("services", "/services", p);

export default async function ServicesPage(props: PageProps) {
  const lang = await resolveLang((await props.params).lang);
  const services = await getServices();
  const ld = {
    "@context": "https://schema.org",
    "@graph": services.map((s) => ({
      "@type": "Service",
      name: loc(s.title, lang),
      description: loc(s.description, lang),
      provider: { "@type": "Organization", name: "SOLVION", url: siteUrl() },
    })),
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <CmsPage slug="services" props={props} />
    </>
  );
}
