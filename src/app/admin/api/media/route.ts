import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { isAdminSessionValid } from "@/lib/auth";
import { HAFIDZ_INVITATION } from "@/lib/dummy-data";
import type { GalleryMediaItem } from "@/lib/invitation";
import { updateInvitationConfig } from "@/lib/invitation-repo";
import {
  appendMediaChunk,
  createMediaAsset,
  deleteMediaAsset,
  isAllowedMime,
  isValidMediaId,
  MAX_PHOTO_BYTES,
  MAX_VIDEO_BYTES,
  startChunkedMediaAsset,
} from "@/lib/media-store";

const SlugSchema = z.string().min(1).max(100);
const TypeSchema = z.enum(["photo", "video"]);
const CaptionSchema = z.string().trim().max(120).optional();
const DimSchema = z.coerce.number().int().positive().max(16000).optional();

function computeAspectRatio(
  width: number | undefined,
  height: number | undefined
): number | undefined {
  if (!width || !height || height <= 0) return undefined;
  const ratio = Number((width / height).toFixed(4));
  if (!Number.isFinite(ratio) || ratio <= 0 || ratio > 10) return undefined;
  return ratio;
}

function revalidateMediaViews(slug: string): void {
  revalidatePath("/");
  revalidatePath("/family");
  revalidatePath(`/${slug}`);
  revalidatePath(`/${slug}/family`);
  revalidatePath("/admin");
}

async function attachMediaItemToInvitation(
  slug: string,
  newItem: GalleryMediaItem
) {
  return updateInvitationConfig(slug, (current) => {
    const baseMedia =
      current.galleryMedia && current.galleryMedia.length > 0
        ? current.galleryMedia
        : (HAFIDZ_INVITATION.galleryMedia ?? []);
    return {
      ...current,
      galleryMedia: [newItem, ...baseMedia],
    };
  });
}

export async function POST(request: Request) {
  if (!(await isAdminSessionValid())) {
    return NextResponse.json({ ok: false, error: "UNAUTHORIZED" }, { status: 401 });
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ ok: false, error: "INVALID_FORM" }, { status: 400 });
  }

  const mode = formData.get("mode");

  if (mode === "chunk") {
    const id = formData.get("id");
    const chunk = formData.get("chunk");
    if (typeof id !== "string" || !isValidMediaId(id) || !(chunk instanceof Blob)) {
      return NextResponse.json({ ok: false, error: "INVALID_CHUNK" }, { status: 400 });
    }
    if (chunk.size === 0 || chunk.size > 3 * 1024 * 1024) {
      return NextResponse.json({ ok: false, error: "CHUNK_SIZE" }, { status: 400 });
    }

    try {
      const bytes = new Uint8Array(await chunk.arrayBuffer());
      const size = await appendMediaChunk(id, bytes);
      return NextResponse.json({ ok: true, size });
    } catch (error) {
      const message = error instanceof Error ? error.message : "CHUNK_FAILED";
      return NextResponse.json({ ok: false, error: message }, { status: 400 });
    }
  }

  if (mode === "finish") {
    const id = formData.get("id");
    const parsedMeta = z
      .object({
        slug: SlugSchema,
        type: TypeSchema,
        caption: CaptionSchema,
        width: DimSchema,
        height: DimSchema,
      })
      .safeParse({
        slug: formData.get("slug"),
        type: formData.get("type"),
        caption:
          typeof formData.get("caption") === "string" &&
          String(formData.get("caption")).trim().length > 0
            ? formData.get("caption")
            : undefined,
        width: formData.get("width") || undefined,
        height: formData.get("height") || undefined,
      });

    if (typeof id !== "string" || !isValidMediaId(id) || !parsedMeta.success) {
      return NextResponse.json({ ok: false, error: "INVALID_META" }, { status: 400 });
    }

    const newItem: GalleryMediaItem = {
      id,
      type: parsedMeta.data.type,
      url: `/api/media/${id}`,
      caption: parsedMeta.data.caption,
      aspectRatio: computeAspectRatio(
        parsedMeta.data.width,
        parsedMeta.data.height
      ),
    };

    const result = await attachMediaItemToInvitation(parsedMeta.data.slug, newItem);
    if (!result.ok) {
      await deleteMediaAsset(id);
      return NextResponse.json(
        { ok: false, error: result.code },
        { status: 500 }
      );
    }

    revalidateMediaViews(parsedMeta.data.slug);
    return NextResponse.json({ ok: true, item: newItem });
  }

  const rawMime = formData.get("mimeType");
  const fileField = formData.get("file");
  const parsedCommon = z
    .object({
      slug: SlugSchema,
      type: TypeSchema,
      caption: CaptionSchema,
      width: DimSchema,
      height: DimSchema,
    })
    .safeParse({
      slug: formData.get("slug"),
      type: formData.get("type"),
      caption:
        typeof formData.get("caption") === "string" &&
        String(formData.get("caption")).trim().length > 0
          ? formData.get("caption")
          : undefined,
      width: formData.get("width") || undefined,
      height: formData.get("height") || undefined,
    });

  if (!parsedCommon.success) {
    return NextResponse.json({ ok: false, error: "INVALID_INPUT" }, { status: 400 });
  }

  const detectedMime =
    fileField instanceof Blob && fileField.type
      ? fileField.type
      : typeof rawMime === "string"
        ? rawMime
        : "";

  if (!isAllowedMime(parsedCommon.data.type, detectedMime)) {
    return NextResponse.json(
      { ok: false, error: "UNSUPPORTED_FILE_TYPE" },
      { status: 400 }
    );
  }

  if (mode === "start") {
    try {
      const id = await startChunkedMediaAsset({
        slug: parsedCommon.data.slug,
        type: parsedCommon.data.type,
        mimeType: detectedMime,
        width: parsedCommon.data.width ?? null,
        height: parsedCommon.data.height ?? null,
      });
      return NextResponse.json({ ok: true, id });
    } catch {
      return NextResponse.json({ ok: false, error: "DB_START_FAILED" }, { status: 500 });
    }
  }

  if (!(fileField instanceof Blob) || fileField.size === 0) {
    return NextResponse.json({ ok: false, error: "FILE_REQUIRED" }, { status: 400 });
  }

  const maxBytes =
    parsedCommon.data.type === "photo" ? MAX_PHOTO_BYTES : MAX_VIDEO_BYTES;
  if (fileField.size > maxBytes) {
    return NextResponse.json({ ok: false, error: "FILE_TOO_LARGE" }, { status: 400 });
  }

  try {
    const bytes = new Uint8Array(await fileField.arrayBuffer());
    const id = await createMediaAsset({
      slug: parsedCommon.data.slug,
      type: parsedCommon.data.type,
      mimeType: detectedMime,
      data: bytes,
      width: parsedCommon.data.width ?? null,
      height: parsedCommon.data.height ?? null,
    });

    const newItem: GalleryMediaItem = {
      id,
      type: parsedCommon.data.type,
      url: `/api/media/${id}`,
      caption: parsedCommon.data.caption,
      aspectRatio: computeAspectRatio(
        parsedCommon.data.width,
        parsedCommon.data.height
      ),
    };

    const result = await attachMediaItemToInvitation(parsedCommon.data.slug, newItem);
    if (!result.ok) {
      await deleteMediaAsset(id);
      return NextResponse.json(
        { ok: false, error: result.code },
        { status: 500 }
      );
    }

    revalidateMediaViews(parsedCommon.data.slug);
    return NextResponse.json({ ok: true, item: newItem });
  } catch {
    return NextResponse.json({ ok: false, error: "UPLOAD_FAILED" }, { status: 500 });
  }
}
