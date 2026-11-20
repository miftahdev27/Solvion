import { CmsPage, cmsMetadata, type PageProps } from "@/components/site/CmsPage";

export const generateMetadata = (p: PageProps) => cmsMetadata("home", "/", p);
export default function HomePage(props: PageProps) {
  return <CmsPage slug="home" props={props} />;
}
