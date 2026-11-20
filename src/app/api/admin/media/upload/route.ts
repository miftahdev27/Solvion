import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { mediaAssets } from "@/db/schema";
import { done, guarded, json, Lz } from "@/lib/admin-api";
import {
  KEY_RE,
  LIMITS,
  isPrefix,
  keyToUrl,
  makeKey,
  multipartAbort,
  multipartComplete,
  multipartPartUrl,
  multipartStart,
  headObject,
  presignPut,
  validateUpload,
  storageConfigured,
} from "@/lib/storage";

/**
 * Secure, server-authorised upload flow. The browser uploads straight to Neon Object Storage using
 * short-lived presigned URLs; file bytes never pass through this function and credentials never leave the server.
 */
const body = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("init"),
    filename: z.string().min(1).max(200),
    contentType: z.string().max(100),
    size: z.number().int().positive(),
    prefix: z.string(),
    replaceId: z.number().int().optional(),
  }),
  z.object({ action: z.literal("part"), key: z.string(), uploadId: z.string(), partNumber: z.number().int().min(1).max(10000) }),
  z.object({
    action: z.literal("complete"),
    key: z.string(),
    uploadId: z.string().optional(),
    parts: z.array(z.object({ PartNumber: z.number().int(), ETag: z.string() })).optional(),
    filename: z.string().max(200),
    contentType: z.string().max(100),
    size: z.number().int().positive(),
    prefix: z.string(),
    width: z.number().int().nullable().optional(),
    height: z.number().int().nullable().optional(),
    replaceId: z.number().int().optional(),
  }),
  z.object({ action: z.literal("abort"), key: z.string(), uploadId: z.string() }),
]);

const okKey = (k: string) => KEY_RE.test(k) && !k.includes("..");

export async function POST(req: Request) {
  return guarded(req, async () => {
    if (!storageConfigured()) {
      return json({ error: "Neon Object Storage is not configured. Set AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, AWS_ENDPOINT_URL_S3 and NEON_STORAGE_BUCKET." }, 503);
    }
    const b = body.parse(await req.json());

    if (b.action === "init") {
      const meta = validateUpload(b.contentType, b.size);
      let key: string;
      if (b.replaceId) {
        const [asset] = await db.select().from(mediaAssets).where(eq(mediaAssets.id, b.replaceId));
        if (!asset) return json({ error: "Asset to replace not found" }, 404);
        if (asset.mime !== b.contentType) return json({ error: `Replacement must be the same file type (${asset.mime}).` }, 400);
        key = asset.key;
      } else {
        if (!isPrefix(b.prefix)) return json({ error: "Invalid folder" }, 400);
        if (meta.kind === "video" && b.prefix !== "videos" && b.prefix !== "projects") return json({ error: "Videos belong in /videos or /projects" }, 400);
        key = makeKey(b.prefix, b.filename, meta.ext);
      }
      if (b.size > LIMITS.multipartThreshold) {
        const uploadId = await multipartStart(key, b.contentType);
        return json({ key, multipart: true, uploadId, partSize: LIMITS.partSize });
      }
      return json({ key, multipart: false, url: await presignPut(key, b.contentType) });
    }

    if (!okKey(b.key)) return json({ error: "Invalid key" }, 400);

    if (b.action === "part") return json({ url: await multipartPartUrl(b.key, b.uploadId, b.partNumber) });

    if (b.action === "abort") {
      await multipartAbort(b.key, b.uploadId).catch(() => {});
      return json({ ok: true });
    }

    // complete
    const meta = validateUpload(b.contentType, b.size);
    if (b.uploadId && b.parts) await multipartComplete(b.key, b.uploadId, b.parts);
    const head = await headObject(b.key).catch(() => null);
    if (!head) return json({ error: "Upload could not be verified in storage. Please retry." }, 400);
    if (head.size > (meta.kind === "image" ? LIMITS.imageBytes : LIMITS.videoBytes)) return json({ error: "Uploaded file exceeds the size limit." }, 400);
    const prefix = b.key.split("/")[0];
    const [row] = b.replaceId
      ? await db.update(mediaAssets).set({ size: head.size || b.size, width: b.width ?? null, height: b.height ?? null }).where(eq(mediaAssets.id, b.replaceId)).returning()
      : await db
          .insert(mediaAssets)
          .values({ key: b.key, kind: meta.kind, mime: b.contentType, size: head.size || b.size, prefix, filename: b.filename, alt: { bn: "", en: "" }, width: b.width ?? null, height: b.height ?? null })
          .returning();
    return done({ asset: { ...row, url: keyToUrl(row.key) } });
  });
}

export const maxDuration = 30;
void Lz;
