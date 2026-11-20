import "server-only";
import { randomUUID } from "node:crypto";
import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
  DeleteObjectCommand,
  CreateMultipartUploadCommand,
  UploadPartCommand,
  CompleteMultipartUploadCommand,
  AbortMultipartUploadCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

export const PREFIXES = ["projects", "services", "pages", "branding", "videos"] as const;
export type Prefix = (typeof PREFIXES)[number];

export const ALLOWED_MIME: Record<string, { kind: "image" | "video"; ext: string }> = {
  "image/jpeg": { kind: "image", ext: "jpg" },
  "image/png": { kind: "image", ext: "png" },
  "image/webp": { kind: "image", ext: "webp" },
  "image/avif": { kind: "image", ext: "avif" },
  "image/gif": { kind: "image", ext: "gif" },
  "image/svg+xml": { kind: "image", ext: "svg" },
  "image/x-icon": { kind: "image", ext: "ico" },
  "video/mp4": { kind: "video", ext: "mp4" },
  "video/webm": { kind: "video", ext: "webm" },
  "video/quicktime": { kind: "video", ext: "mov" },
};

export const LIMITS = {
  imageBytes: Number(process.env.MAX_IMAGE_MB ?? 15) * 1024 * 1024,
  videoBytes: Number(process.env.MAX_VIDEO_MB ?? 500) * 1024 * 1024,
  multipartThreshold: 20 * 1024 * 1024,
  partSize: 10 * 1024 * 1024,
};

export function storageConfigured(): boolean {
  return Boolean(
    process.env.AWS_ACCESS_KEY_ID &&
      process.env.AWS_SECRET_ACCESS_KEY &&
      process.env.AWS_ENDPOINT_URL_S3 &&
      process.env.NEON_STORAGE_BUCKET,
  );
}

let client: S3Client | null = null;
function s3(): S3Client {
  if (!storageConfigured()) throw new Error("Neon Object Storage is not configured. Set the AWS_* and NEON_STORAGE_BUCKET variables.");
  client ??= new S3Client({
    region: process.env.AWS_REGION || "us-east-1",
    endpoint: process.env.AWS_ENDPOINT_URL_S3,
    forcePathStyle: true,
    requestChecksumCalculation: "WHEN_REQUIRED",
    responseChecksumValidation: "WHEN_REQUIRED",
  });
  return client;
}
const Bucket = () => process.env.NEON_STORAGE_BUCKET!;

export function validateUpload(mime: string, size: number): { kind: "image" | "video"; ext: string } {
  const m = ALLOWED_MIME[mime];
  if (!m) throw new Error(`File type “${mime}” is not allowed.`);
  const max = m.kind === "image" ? LIMITS.imageBytes : LIMITS.videoBytes;
  if (size <= 0 || size > max) throw new Error(`File is too large (max ${Math.round(max / 1024 / 1024)} MB for ${m.kind}s).`);
  return m;
}

export function isPrefix(v: string): v is Prefix {
  return (PREFIXES as readonly string[]).includes(v);
}

export function makeKey(prefix: Prefix, filename: string, ext: string): string {
  const base =
    filename
      .replace(/\.[^.]+$/, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40) || "file";
  return `${prefix}/${randomUUID().slice(0, 8)}-${base}.${ext}`;
}

export const KEY_RE = /^(projects|services|pages|branding|videos)\/[a-z0-9][a-z0-9._-]*$/;
export const keyToUrl = (key: string) => `/m/${key}`;
export const urlToKey = (url: string) => (url.startsWith("/m/") ? url.slice(3) : null);

export async function presignPut(key: string, mime: string) {
  return getSignedUrl(s3(), new PutObjectCommand({ Bucket: Bucket(), Key: key, ContentType: mime }), { expiresIn: 3600 });
}

export async function presignGet(key: string, seconds = 3600) {
  return getSignedUrl(s3(), new GetObjectCommand({ Bucket: Bucket(), Key: key }), { expiresIn: seconds });
}

/** Where a visitor should be sent to fetch the object. Public bucket / CDN base is preferred. */
export async function publicOrSignedUrl(key: string): Promise<string> {
  const base = process.env.MEDIA_PUBLIC_BASE_URL;
  if (base) return `${base.replace(/\/$/, "")}/${key}`;
  if (process.env.NEON_STORAGE_PUBLIC === "true") {
    return `${process.env.AWS_ENDPOINT_URL_S3!.replace(/\/$/, "")}/${Bucket()}/${key}`;
  }
  return presignGet(key, 3600);
}

export async function headObject(key: string) {
  const r = await s3().send(new HeadObjectCommand({ Bucket: Bucket(), Key: key }));
  return { size: Number(r.ContentLength ?? 0), mime: r.ContentType ?? "" };
}

export async function deleteObject(key: string) {
  await s3().send(new DeleteObjectCommand({ Bucket: Bucket(), Key: key }));
}

export async function multipartStart(key: string, mime: string) {
  const r = await s3().send(new CreateMultipartUploadCommand({ Bucket: Bucket(), Key: key, ContentType: mime }));
  if (!r.UploadId) throw new Error("Could not start multipart upload");
  return r.UploadId;
}

export async function multipartPartUrl(key: string, uploadId: string, partNumber: number) {
  return getSignedUrl(s3(), new UploadPartCommand({ Bucket: Bucket(), Key: key, UploadId: uploadId, PartNumber: partNumber }), {
    expiresIn: 3600,
  });
}

export async function multipartComplete(key: string, uploadId: string, parts: { PartNumber: number; ETag: string }[]) {
  await s3().send(
    new CompleteMultipartUploadCommand({
      Bucket: Bucket(),
      Key: key,
      UploadId: uploadId,
      MultipartUpload: { Parts: parts.sort((a, b) => a.PartNumber - b.PartNumber) },
    }),
  );
}

export async function multipartAbort(key: string, uploadId: string) {
  await s3().send(new AbortMultipartUploadCommand({ Bucket: Bucket(), Key: key, UploadId: uploadId }));
}
