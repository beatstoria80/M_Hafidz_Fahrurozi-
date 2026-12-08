import { randomUUID } from "node:crypto";
import { db, hasDatabaseUrl, runWithAutoSchema } from "@/lib/db";

export const ALLOWED_PHOTO_MIMES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);

export const ALLOWED_VIDEO_MIMES = new Set([
  "video/mp4",
  "video/webm",
  "video/quicktime",
]);

export const MAX_PHOTO_BYTES = 15 * 1024 * 1024;
export const MAX_VIDEO_BYTES = 50 * 1024 * 1024;
const MEDIA_ID_REGEX = /^[a-zA-Z0-9_-]{4,64}$/;

export interface StoredMediaRecord {
  readonly id: string;
  readonly slug: string;
  readonly type: "photo" | "video";
  readonly mimeType: string;
  readonly data: Uint8Array;
  readonly size: number;
  readonly width: number | null;
  readonly height: number | null;
}

const globalForMedia = globalThis as unknown as {
  previewMediaStore?: Map<string, StoredMediaRecord>;
};

function getPreviewStore(): Map<string, StoredMediaRecord> {
  if (!globalForMedia.previewMediaStore) {
    globalForMedia.previewMediaStore = new Map<string, StoredMediaRecord>();
  }
  return globalForMedia.previewMediaStore;
}

export function isValidMediaId(id: string): boolean {
  return MEDIA_ID_REGEX.test(id);
}

export function isAllowedMime(type: "photo" | "video", mimeType: string): boolean {
  const normalized = mimeType.split(";")[0]?.trim().toLowerCase() ?? "";
  return type === "photo"
    ? ALLOWED_PHOTO_MIMES.has(normalized)
    : ALLOWED_VIDEO_MIMES.has(normalized);
}

export async function createMediaAsset(params: {
  slug: string;
  type: "photo" | "video";
  mimeType: string;
  data: Uint8Array;
  width: number | null;
  height: number | null;
}): Promise<string> {
  const id = `m_${randomUUID().replace(/-/g, "")}`;
  const cleanMime = params.mimeType.split(";")[0]?.trim().toLowerCase() ?? "application/octet-stream";

  if (!hasDatabaseUrl()) {
    getPreviewStore().set(id, {
      id,
      slug: params.slug,
      type: params.type,
      mimeType: cleanMime,
      data: params.data,
      size: params.data.byteLength,
      width: params.width,
      height: params.height,
    });
    return id;
  }

  await runWithAutoSchema(
    () =>
      db.mediaAsset.create({
        data: {
          id,
          slug: params.slug,
          type: params.type,
          mimeType: cleanMime,
          data: Buffer.from(params.data),
          size: params.data.byteLength,
          width: params.width,
          height: params.height,
        },
        select: { id: true },
      }),
    10_000
  );

  return id;
}

export async function startChunkedMediaAsset(params: {
  slug: string;
  type: "photo" | "video";
  mimeType: string;
  width: number | null;
  height: number | null;
}): Promise<string> {
  return createMediaAsset({
    ...params,
    data: new Uint8Array(0),
  });
}

export async function appendMediaChunk(
  id: string,
  chunk: Uint8Array
): Promise<number> {
  if (!isValidMediaId(id)) {
    throw new Error("INVALID_MEDIA_ID");
  }

  if (!hasDatabaseUrl()) {
    const store = getPreviewStore();
    const existing = store.get(id);
    if (!existing) throw new Error("MEDIA_NOT_FOUND");
    const nextSize = existing.size + chunk.byteLength;
    const maxBytes = existing.type === "photo" ? MAX_PHOTO_BYTES : MAX_VIDEO_BYTES;
    if (nextSize > maxBytes) throw new Error("MEDIA_TOO_LARGE");

    const merged = new Uint8Array(nextSize);
    merged.set(existing.data, 0);
    merged.set(chunk, existing.data.byteLength);
    store.set(id, {
      ...existing,
      data: merged,
      size: nextSize,
    });
    return nextSize;
  }

  const meta = await runWithAutoSchema(
    () =>
      db.mediaAsset.findUnique({
        where: { id },
        select: { type: true, size: true },
      }),
    5000
  );
  if (!meta) throw new Error("MEDIA_NOT_FOUND");

  const maxBytes = meta.type === "photo" ? MAX_PHOTO_BYTES : MAX_VIDEO_BYTES;
  const nextSize = meta.size + chunk.byteLength;
  if (nextSize > maxBytes) throw new Error("MEDIA_TOO_LARGE");

  await runWithAutoSchema(
    () =>
      db.$executeRaw`
        UPDATE "MediaAsset"
        SET "data" = "data" || ${Buffer.from(chunk)},
            "size" = "size" + ${chunk.byteLength}
        WHERE "id" = ${id}
      `,
    12_000
  );

  return nextSize;
}

export async function getMediaAssetById(
  id: string
): Promise<{
  readonly id: string;
  readonly type: "photo" | "video";
  readonly mimeType: string;
  readonly data: Uint8Array;
  readonly size: number;
} | null> {
  if (!isValidMediaId(id)) return null;

  if (!hasDatabaseUrl()) {
    const item = getPreviewStore().get(id);
    if (!item) return null;
    return {
      id: item.id,
      type: item.type,
      mimeType: item.mimeType,
      data: item.data,
      size: item.size,
    };
  }

  const row = await runWithAutoSchema(
    () =>
      db.mediaAsset.findUnique({
        where: { id },
        select: {
          id: true,
          type: true,
          mimeType: true,
          data: true,
          size: true,
        },
      }),
    8000
  );
  if (!row) return null;

  return {
    id: row.id,
    type: row.type === "video" ? "video" : "photo",
    mimeType: row.mimeType,
    data: row.data,
    size: row.size,
  };
}

export async function deleteMediaAsset(id: string): Promise<void> {
  if (!isValidMediaId(id)) return;

  if (!hasDatabaseUrl()) {
    getPreviewStore().delete(id);
    return;
  }

  try {
    await runWithAutoSchema(
      () => db.mediaAsset.deleteMany({ where: { id } }),
      5000
    );
  } catch (error) {
    console.error("Failed to delete media asset:", id, error);
  }
}
