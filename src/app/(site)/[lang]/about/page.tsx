import { CmsPage, cmsMetadata, type PageProps } from "@/components/site/CmsPage";

export const generateMetadata = (p: PageProps) => cmsMetadata("about", "/about", p);
export default function AboutPage(props: PageProps) {
  return <CmsPage slug="about" props={props} />;
}
