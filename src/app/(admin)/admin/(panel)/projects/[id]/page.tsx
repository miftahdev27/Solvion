import { notFound } from "next/navigation";
import { ProjectEditor } from "@/components/admin/ProjectEditor";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  return <ProjectEditor id={id} />;
}
