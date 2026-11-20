import { CmsPage, cmsMetadata, type PageProps } from "@/components/site/CmsPage";

export const generateMetadata = (p: PageProps) => cmsMetadata("contact", "/contact", p);
export default function ContactPage(props: PageProps) {
  return <CmsPage slug="contact" props={props} />;
}
