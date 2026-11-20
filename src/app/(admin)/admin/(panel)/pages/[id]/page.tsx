import { notFound } from "next/navigation";
import { PageEditor } from "@/components/admin/PageEditor";

export default async function EditPage({ params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  return <PageEditor id={id} />;
}
