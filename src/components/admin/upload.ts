"use client";

import { api } from "./api";

export type Asset = { id: number; key: string; kind: string; mime: string; size: number; prefix: string; filename: string; alt: { bn: string; en: string }; width: number | null; height: number | null; createdAt: string };

function put(url: string, blob: Blob, contentType: string | null, onProgress: (loaded: number) => void): Promise<string | null> {
  return new Promise((resolve, reject) => {
    const x = new XMLHttpRequest();
    x.open("PUT", url);
    if (contentType) x.setRequestHeader("Content-Type", contentType);
    x.upload.onprogress = (e) => e.lengthComputable && onProgress(e.loaded);
    x.onload = () => (x.status >= 200 && x.status < 300 ? resolve(x.getResponseHeader("ETag")) : reject(new Error(`Storage rejected the upload (${x.status}). Check bucket CORS settings.`)));
    x.onerror = () => reject(new Error("Network error while uploading. Check your connection and the bucket CORS settings."));
    x.send(blob);
  });
}

async function dims(file: File): Promise<{ width: number | null; height: number | null }> {
  if (!file.type.startsWith("image/") || file.type === "image/svg+xml") return { width: null, height: null };
  try {
    const bmp = await createImageBitmap(file);
    const r = { width: bmp.width, height: bmp.height };
    bmp.close();
    return r;
  } catch {
    return { width: null, height: null };
  }
}

/** Direct-to-storage upload with progress; multipart for large files; one automatic retry per part. */
export async function uploadFile(file: File, opts: { prefix: string; replaceId?: number; onProgress?: (pct: number) => void }): Promise<Asset> {
  const progress = opts.onProgress ?? (() => {});
  const init = await api<{ key: string; multipart: boolean; url?: string; uploadId?: string; partSize?: number }>("/api/admin/media/upload", "POST", {
    action: "init",
    filename: file.name,
    contentType: file.type,
    size: file.size,
    prefix: opts.prefix,
    replaceId: opts.replaceId,
  });
  const meta = await dims(file);
  let parts: { PartNumber: number; ETag: string }[] | undefined;
  try {
    if (!init.multipart) {
      await put(init.url!, file, file.type, (l) => progress(Math.round((l / file.size) * 100)));
    } else {
      const size = init.partSize!;
      const total = Math.ceil(file.size / size);
      let done = 0;
      parts = [];
      for (let n = 1; n <= total; n++) {
        const blob = file.slice((n - 1) * size, n * size);
        let etag: string | null = null;
        for (let attempt = 0; attempt < 2 && !etag; attempt++) {
          try {
            const { url } = await api<{ url: string }>("/api/admin/media/upload", "POST", { action: "part", key: init.key, uploadId: init.uploadId, partNumber: n });
            etag = await put(url, blob, null, (l) => progress(Math.min(99, Math.round(((done + l) / file.size) * 100))));
          } catch (e) {
            if (attempt === 1) throw e;
          }
        }
        if (!etag) throw new Error("Storage did not return an ETag. Add ETag to the bucket CORS ExposeHeaders.");
        done += blob.size;
        parts.push({ PartNumber: n, ETag: etag });
      }
    }
  } catch (e) {
    if (init.multipart) await api("/api/admin/media/upload", "POST", { action: "abort", key: init.key, uploadId: init.uploadId }).catch(() => {});
    throw e;
  }
  progress(100);
  const res = await api<{ asset: Asset }>("/api/admin/media/upload", "POST", {
    action: "complete",
    key: init.key,
    uploadId: init.multipart ? init.uploadId : undefined,
    parts,
    filename: file.name,
    contentType: file.type,
    size: file.size,
    prefix: opts.prefix,
    replaceId: opts.replaceId,
    ...meta,
  });
  return res.asset;
}

export const fmtBytes = (n: number) => (n > 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);
