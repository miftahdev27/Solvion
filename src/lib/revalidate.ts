import "server-only";
import { revalidatePath, revalidateTag } from "next/cache";

export const CONTENT_TAG = "content";

/** Invalidate every cached public query + rendered page after a CMS write. */
export function revalidateContent() {
  revalidateTag(CONTENT_TAG, { expire: 0 });
  revalidatePath("/", "layout");
}
