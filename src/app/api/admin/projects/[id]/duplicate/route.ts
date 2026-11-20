import { done, guarded } from "@/lib/admin-api";
import { duplicateProject } from "@/lib/project-service";

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  return guarded(req, async () => {
    const copy = await duplicateProject(Number((await ctx.params).id));
    return done({ id: copy.id });
  });
}
