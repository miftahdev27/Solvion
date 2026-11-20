import { CmsPage, cmsMetadata, type PageProps } from "@/components/site/CmsPage";

export const generateMetadata = (p: PageProps) => cmsMetadata("work", "/work", p);
export default function WorkPage(props: PageProps) {
  return <CmsPage slug="work" props={props} />;
}
