"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import { addGalleryMedia, removeGalleryMedia } from "@/actions/admin";
import type { GalleryMediaItem } from "@/lib/invitation";

interface AdminMediaManagerProps {
  readonly slug: string;
  readonly photoAssets: readonly GalleryMediaItem[];
  readonly videoAssets: readonly GalleryMediaItem[];
}

interface SelectedMediaPreview {
  readonly file: File;
  readonly type: "photo" | "video";
  readonly previewUrl: string;
  readonly width: number;
  readonly height: number;
}

const SINGLE_UPLOAD_THRESHOLD_BYTES = 1_800_000;
const CHUNK_SIZE_BYTES = 1_500_000;
const MAX_PHOTO_BYTES = 15 * 1024 * 1024;
const MAX_VIDEO_BYTES = 50 * 1024 * 1024;
const MAX_PHOTO_DIMENSION = 1440;

function formatAspectLabel(ratio: number | undefined): string | null {
  if (!ratio || !Number.isFinite(ratio)) return null;
  if (Math.abs(ratio - 1) < 0.08) return "1:1";
  if (ratio > 1.2) return "Landscape";
  if (ratio < 0.85) return "Portrait";
  return "Adaptif";
}

function toVideoPreviewUrl(url: string): string {
  return url.includes("#") ? url : `${url}#t=0.1`;
}

async function readImageDimensions(
  url: string
): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    img.onload = () => {
      resolve({
        width: img.naturalWidth || 1080,
        height: img.naturalHeight || 1080,
      });
    };
    img.onerror = () => reject(new Error("IMAGE_DECODE_FAILED"));
    img.src = url;
  });
}

async function readVideoDimensions(
  url: string
): Promise<{ width: number; height: number }> {
  return new Promise((resolve) => {
    const video = document.createElement("video");
    video.preload = "metadata";
    video.muted = true;
    video.onloadedmetadata = () => {
      resolve({
        width: video.videoWidth || 1080,
        height: video.videoHeight || 1920,
      });
    };
    video.onerror = () => resolve({ width: 1080, height: 1920 });
    video.src = url;
  });
}

async function optimizePhotoBlob(
  file: File,
  width: number,
  height: number
): Promise<{ blob: Blob; mimeType: string; width: number; height: number }> {
  if (
    file.type === "image/gif" ||
    (file.size <= 350_000 &&
      width <= MAX_PHOTO_DIMENSION &&
      height <= MAX_PHOTO_DIMENSION)
  ) {
    return { blob: file, mimeType: file.type, width, height };
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new window.Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("IMAGE_COMPRESS_LOAD_FAILED"));
      el.src = objectUrl;
    });

    const scale = Math.min(1, MAX_PHOTO_DIMENSION / Math.max(width, height));
    const targetW = Math.max(1, Math.round(width * scale));
    const targetH = Math.max(1, Math.round(height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      return { blob: file, mimeType: file.type, width, height };
    }

    ctx.drawImage(img, 0, 0, targetW, targetH);
    const outMime = file.type === "image/png" ? "image/png" : "image/webp";
    const compressed = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, outMime, 0.84)
    );

    if (!compressed || (compressed.size >= file.size && scale === 1)) {
      return { blob: file, mimeType: file.type, width, height };
    }

    return {
      blob: compressed,
      mimeType: compressed.type || outMime,
      width: targetW,
      height: targetH,
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export function AdminMediaManager({
  slug,
  photoAssets,
  videoAssets,
}: AdminMediaManagerProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [selected, setSelected] = useState<SelectedMediaPreview | null>(null);
  const [caption, setCaption] = useState<string>("");
  const [uploading, setUploading] = useState<boolean>(false);
  const [progressPct, setProgressPct] = useState<number>(0);
  const [feedback, setFeedback] = useState<{
    readonly kind: "error" | "success";
    readonly text: string;
  } | null>(null);

  useEffect(() => {
    return () => {
      if (selected) URL.revokeObjectURL(selected.previewUrl);
    };
  }, [selected]);

  const clearSelection = () => {
    setSelected((prev) => {
      if (prev) URL.revokeObjectURL(prev.previewUrl);
      return null;
    });
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    setFeedback(null);
    const file = event.target.files?.[0];
    if (!file) {
      clearSelection();
      return;
    }

    const isVideo = file.type.startsWith("video/");
    const isPhoto = file.type.startsWith("image/");
    if (!isVideo && !isPhoto) {
      setFeedback({
        kind: "error",
        text: "Format file tidak didukung. Pilih foto (JPG/PNG/WebP/GIF) atau video (MP4/WebM/MOV).",
      });
      clearSelection();
      return;
    }

    if (isPhoto && file.size > MAX_PHOTO_BYTES) {
      setFeedback({
        kind: "error",
        text: "Ukuran foto maksimal 15 MB.",
      });
      clearSelection();
      return;
    }

    if (isVideo && file.size > MAX_VIDEO_BYTES) {
      setFeedback({
        kind: "error",
        text: "Ukuran video maksimal 50 MB.",
      });
      clearSelection();
      return;
    }

    const previewUrl = URL.createObjectURL(file);
    try {
      const dims = isVideo
        ? await readVideoDimensions(previewUrl)
        : await readImageDimensions(previewUrl);

      setSelected((prev) => {
        if (prev) URL.revokeObjectURL(prev.previewUrl);
        return {
          file,
          type: isVideo ? "video" : "photo",
          previewUrl,
          width: dims.width,
          height: dims.height,
        };
      });
    } catch {
      URL.revokeObjectURL(previewUrl);
      setFeedback({
        kind: "error",
        text: "Gagal membaca file gambar. Coba pilih foto lain.",
      });
    }
  };

  const handleUploadSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selected || uploading) {
      setFeedback({
        kind: "error",
        text: "Pilih foto atau video dari perangkat Anda terlebih dahulu.",
      });
      return;
    }

    setUploading(true);
    setProgressPct(5);
    setFeedback(null);

    try {
      let uploadBlob: Blob = selected.file;
      let uploadMime = selected.file.type;
      let uploadWidth = selected.width;
      let uploadHeight = selected.height;

      if (selected.type === "photo") {
        const optimized = await optimizePhotoBlob(
          selected.file,
          selected.width,
          selected.height
        );
        uploadBlob = optimized.blob;
        uploadMime = optimized.mimeType;
        uploadWidth = optimized.width;
        uploadHeight = optimized.height;
      }

      if (uploadBlob.size <= SINGLE_UPLOAD_THRESHOLD_BYTES) {
        const fd = new FormData();
        fd.set("mode", "single");
        fd.set("slug", slug);
        fd.set("type", selected.type);
        fd.set("mimeType", uploadMime);
        fd.set("width", String(uploadWidth));
        fd.set("height", String(uploadHeight));
        if (caption.trim()) fd.set("caption", caption.trim());
        fd.set("file", uploadBlob, selected.file.name);

        setProgressPct(55);
        const res = await fetch("/admin/api/media", {
          method: "POST",
          body: fd,
        });
        const json = (await res.json()) as { ok?: boolean; error?: string };
        if (!res.ok || !json.ok) {
          throw new Error(json.error ?? "UPLOAD_FAILED");
        }
        setProgressPct(100);
      } else {
        const startFd = new FormData();
        startFd.set("mode", "start");
        startFd.set("slug", slug);
        startFd.set("type", selected.type);
        startFd.set("mimeType", uploadMime);
        startFd.set("width", String(uploadWidth));
        startFd.set("height", String(uploadHeight));

        const startRes = await fetch("/admin/api/media", {
          method: "POST",
          body: startFd,
        });
        const startJson = (await startRes.json()) as {
          ok?: boolean;
          id?: string;
          error?: string;
        };
        if (!startRes.ok || !startJson.ok || !startJson.id) {
          throw new Error(startJson.error ?? "UPLOAD_START_FAILED");
        }

        const totalBytes = uploadBlob.size;
        let offset = 0;
        while (offset < totalBytes) {
          const slice = uploadBlob.slice(offset, offset + CHUNK_SIZE_BYTES);
          const chunkFd = new FormData();
          chunkFd.set("mode", "chunk");
          chunkFd.set("id", startJson.id);
          chunkFd.set("chunk", slice, "chunk.bin");

          const chunkRes = await fetch("/admin/api/media", {
            method: "POST",
            body: chunkFd,
          });
          const chunkJson = (await chunkRes.json()) as {
            ok?: boolean;
            error?: string;
          };
          if (!chunkRes.ok || !chunkJson.ok) {
            throw new Error(chunkJson.error ?? "UPLOAD_CHUNK_FAILED");
          }

          offset += slice.size;
          setProgressPct(Math.min(92, Math.round((offset / totalBytes) * 90)));
        }

        const finishFd = new FormData();
        finishFd.set("mode", "finish");
        finishFd.set("id", startJson.id);
        finishFd.set("slug", slug);
        finishFd.set("type", selected.type);
        finishFd.set("width", String(uploadWidth));
        finishFd.set("height", String(uploadHeight));
        if (caption.trim()) finishFd.set("caption", caption.trim());

        const finishRes = await fetch("/admin/api/media", {
          method: "POST",
          body: finishFd,
        });
        const finishJson = (await finishRes.json()) as {
          ok?: boolean;
          error?: string;
        };
        if (!finishRes.ok || !finishJson.ok) {
          throw new Error(finishJson.error ?? "UPLOAD_FINISH_FAILED");
        }
        setProgressPct(100);
      }

      clearSelection();
      setCaption("");
      setFeedback({
        kind: "success",
        text: "Berhasil diunggah ke galeri.",
      });
      router.refresh();
    } catch (error) {
      const code = error instanceof Error ? error.message : "UPLOAD_FAILED";
      setFeedback({
        kind: "error",
        text:
          code === "UNAUTHORIZED"
            ? "Sesi admin berakhir. Silakan login ulang."
            : `Gagal mengunggah (${code}). Pastikan database aktif.`,
      });
    } finally {
      setUploading(false);
    }
  };

  const renderAssetList = (
    items: readonly GalleryMediaItem[],
    kind: "photo" | "video"
  ) => (
    <ul className="mt-2.5 max-h-60 space-y-2 overflow-y-auto pr-0.5">
      {items.map((item) => {
        const aspectLabel = formatAspectLabel(item.aspectRatio);
        return (
          <li
            key={item.id}
            className="flex items-center justify-between gap-2.5 rounded-xl bg-white/5 p-2 text-xs"
          >
            <div className="flex min-w-0 flex-1 items-center gap-2.5">
              <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-white/15 bg-[#0e0a2a]">
                {kind === "photo" ? (
                  <Image
                    src={item.url}
                    alt={item.caption ?? "Foto galeri"}
                    fill
                    unoptimized
                    className="object-cover"
                  />
                ) : (
                  <video
                    src={toVideoPreviewUrl(item.url)}
                    muted
                    playsInline
                    preload="metadata"
                    className="h-full w-full object-cover"
                  />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium text-white/90">
                  {item.caption ?? (kind === "photo" ? "Foto" : "Video")}
                </p>
                {aspectLabel && (
                  <p className="text-[10px] text-white/50">{aspectLabel}</p>
                )}
              </div>
            </div>
            <form action={removeGalleryMedia}>
              <input type="hidden" name="slug" value={slug} />
              <input type="hidden" name="itemId" value={item.id} />
              <button
                type="submit"
                className="shrink-0 rounded-full border border-rose-400/35 px-2.5 py-1 text-[10px] font-semibold text-rose-200 hover:bg-rose-500/15"
              >
                Hapus
              </button>
            </form>
          </li>
        );
      })}
    </ul>
  );

  return (
    <div className="space-y-3">
      <form onSubmit={handleUploadSubmit} className="space-y-2.5">
        <input
          ref={fileInputRef}
          id="admin-media-file"
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm,video/quicktime"
          onChange={handleFileChange}
          className="sr-only"
        />

        <label
          htmlFor="admin-media-file"
          className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-amber-300/60 bg-black/35 px-5 py-7 text-center transition hover:border-amber-300 hover:bg-black/45 active:scale-[0.99]"
        >
          <span
            aria-hidden="true"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-amber-300/45 bg-amber-300/15 text-amber-300"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-5 w-5"
            >
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="17 8 12 3 7 8" />
              <line x1="12" y1="3" x2="12" y2="15" />
            </svg>
          </span>
          <span className="text-sm font-bold text-amber-200 sm:text-base">
            {selected
              ? `Terpilih: ${selected.file.name}`
              : "Pilih Foto atau Video dari Perangkat"}
          </span>
          <span className="text-xs leading-relaxed text-white/70 sm:text-sm">
            {selected
              ? `${selected.type === "photo" ? "Foto" : "Video"} • ${selected.width}×${selected.height}px (Aspek rasio otomatis adaptif)`
              : "Mendukung portrait, landscape, atau square • Foto maks 15 MB, Video maks 50 MB"}
          </span>
        </label>

        {selected && (
          <div className="space-y-2 rounded-2xl border border-white/15 bg-black/40 p-2.5">
            <div className="flex justify-center overflow-hidden rounded-xl bg-[#07051a]">
              {selected.type === "photo" ? (
                <Image
                  src={selected.previewUrl}
                  alt="Pratinjau unggahan"
                  width={selected.width}
                  height={selected.height}
                  unoptimized
                  className="max-h-60 h-auto w-auto rounded-xl object-contain"
                />
              ) : (
                <video
                  src={selected.previewUrl}
                  controls
                  muted
                  playsInline
                  className="max-h-60 w-auto rounded-xl object-contain"
                />
              )}
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={clearSelection}
                className="text-[11px] font-semibold text-rose-200 hover:underline"
              >
                Ganti file
              </button>
            </div>
          </div>
        )}

        <input
          type="text"
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          maxLength={120}
          placeholder="Caption (opsional)"
          className="min-h-[42px] w-full rounded-xl border border-white/15 bg-black/35 px-3 text-xs text-white placeholder:text-white/40 focus:border-amber-300 focus:outline-none"
        />

        {feedback && (
          <p
            className={`rounded-xl border px-3 py-2 text-[11px] font-medium ${
              feedback.kind === "error"
                ? "border-rose-400/35 bg-rose-500/15 text-rose-200"
                : "border-emerald-400/35 bg-emerald-500/15 text-emerald-200"
            }`}
          >
            {feedback.text}
          </p>
        )}

        <button
          type="submit"
          disabled={uploading}
          className="min-h-[44px] w-full rounded-full bg-gradient-to-r from-amber-400 to-orange-500 px-4 text-xs font-bold text-slate-950 transition active:scale-[0.98] disabled:opacity-60"
        >
          {uploading
            ? `Mengunggah (${progressPct}%)...`
            : "+ Upload & Simpan ke Galeri"}
        </button>
      </form>

      <details className="rounded-2xl border border-white/10 bg-black/25 p-3">
        <summary className="cursor-pointer text-xs font-semibold text-white/90">
          Daftar Foto ({photoAssets.length})
        </summary>
        {renderAssetList(photoAssets, "photo")}
      </details>

      <details className="rounded-2xl border border-white/10 bg-black/25 p-3">
        <summary className="cursor-pointer text-xs font-semibold text-white/90">
          Daftar Video ({videoAssets.length})
        </summary>
        {renderAssetList(videoAssets, "video")}
      </details>

      <details className="rounded-2xl border border-dashed border-white/15 bg-black/15 p-3">
        <summary className="cursor-pointer text-[11px] font-medium text-white/65">
          Opsi lanjutan: tambah via tautan URL eksternal
        </summary>
        <form action={addGalleryMedia} className="mt-2.5 space-y-2">
          <input type="hidden" name="slug" value={slug} />
          <div className="grid grid-cols-3 gap-2">
            <select
              name="type"
              aria-label="Tipe aset URL"
              className="min-h-[38px] rounded-xl border border-white/15 bg-[#090720] px-2 text-xs text-white focus:border-amber-300 focus:outline-none"
            >
              <option value="photo">Photo</option>
              <option value="video">Video</option>
            </select>
            <input
              name="caption"
              type="text"
              maxLength={120}
              placeholder="Caption (opsional)"
              className="col-span-2 min-h-[38px] rounded-xl border border-white/15 bg-black/35 px-3 text-xs text-white placeholder:text-white/40 focus:border-amber-300 focus:outline-none"
            />
          </div>
          <input
            name="url"
            type="text"
            required
            placeholder="https://... atau /nama-file"
            className="min-h-[38px] w-full rounded-xl border border-white/15 bg-black/35 px-3 text-xs text-white placeholder:text-white/40 focus:border-amber-300 focus:outline-none"
          />
          <button
            type="submit"
            className="min-h-[38px] w-full rounded-full border border-amber-300/45 bg-amber-400/15 text-xs font-semibold text-amber-200 active:scale-[0.98]"
          >
            Simpan Tautan ke Galeri
          </button>
        </form>
      </details>
    </div>
  );
}
