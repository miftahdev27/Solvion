import { MediaLibrary } from "@/components/admin/MediaLibrary";
import { PageTitle } from "@/components/admin/ui";

export default function MediaPage() {
  return (
    <>
      <PageTitle title="Media Library" desc="Images and videos are stored in Neon Object Storage and uploaded directly from your browser. Drag files anywhere in this area to upload." />
      <MediaLibrary />
    </>
  );
}
