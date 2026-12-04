"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import type { GalleryMediaItem } from "@/lib/invitation";

interface PokerMediaDeckProps {
  readonly photos: readonly GalleryMediaItem[];
  readonly videos: readonly GalleryMediaItem[];
  readonly altPrefix: string;
}

type ActiveDeck = {
  readonly kind: "photo" | "video";
  readonly index: number;
} | null;

const FAN_TRANSFORMS = [
  "-rotate-10 -translate-x-4 translate-y-2 z-10",
  "rotate-0 -translate-y-0.5 z-20",
  "rotate-10 translate-x-4 translate-y-2 z-30",
] as const;

function toVideoPreviewUrl(url: string): string {
  return url.includes("#") ? url : `${url}#t=0.1`;
}

function SpaceDeckIcon({ kind }: { readonly kind: "photo" | "video" }) {
  if (kind === "photo") {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-3.5 w-3.5"
      >
        <circle cx="12" cy="12" r="9" />
        <circle cx="12" cy="12" r="3" />
        <path d="M12 3v2M12 19v2M3 12h2M19 12h2" />
      </svg>
    );
  }
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-3.5 w-3.5"
    >
      <circle cx="12" cy="12" r="9" />
      <polygon points="10 8.5 16 12 10 15.5 10 8.5" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function PokerMediaDeck({
  photos,
  videos,
  altPrefix,
}: PokerMediaDeckProps) {
  const [activeDeck, setActiveDeck] = useState<ActiveDeck>(null);

  const activeItems =
    activeDeck === null
      ? []
      : activeDeck.kind === "photo"
        ? photos
        : videos;
  const activeItem =
    activeDeck !== null && activeItems.length > 0
      ? activeItems[activeDeck.index] ?? activeItems[0]
      : null;

  useEffect(() => {
    if (!activeDeck) return;
    const len = activeDeck.kind === "photo" ? photos.length : videos.length;
    if (len === 0) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setActiveDeck(null);
      } else if (event.key === "ArrowRight") {
        setActiveDeck((prev) =>
          prev ? { ...prev, index: (prev.index + 1) % len } : null
        );
      } else if (event.key === "ArrowLeft") {
        setActiveDeck((prev) =>
          prev ? { ...prev, index: (prev.index - 1 + len) % len } : null
        );
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeDeck, photos.length, videos.length]);

  const openDeck = (kind: "photo" | "video", index = 0) => {
    const list = kind === "photo" ? photos : videos;
    if (list.length === 0) return;
    setActiveDeck({ kind, index });
  };

  const renderFanDeck = (
    kind: "photo" | "video",
    items: readonly GalleryMediaItem[],
    title: string
  ) => {
    const preview = items.slice(0, 3);
    const hasItems = items.length > 0;

    return (
      <button
        type="button"
        onClick={() => openDeck(kind, 0)}
        disabled={!hasItems}
        className="group flex flex-col items-center rounded-3xl border border-white/15 bg-black/25 px-2.5 pt-4 pb-3 text-center backdrop-blur-sm transition hover:border-amber-300/50 active:scale-[0.98] disabled:opacity-50"
      >
        <div className="relative flex h-[155px] w-full items-center justify-center sm:h-[175px]">
          {hasItems ? (
            preview.map((item, idx) => {
              const fanClass =
                preview.length === 1
                  ? "rotate-0 z-20"
                  : preview.length === 2
                    ? idx === 0
                      ? "-rotate-6 -translate-x-2.5 z-10"
                      : "rotate-6 translate-x-2.5 z-20"
                    : FAN_TRANSFORMS[idx] ?? "rotate-0 z-20";

              return (
                <div
                  key={item.id}
                  className={`absolute aspect-[3/4] w-[92px] overflow-hidden rounded-2xl border-2 border-amber-300/75 bg-[#120d36] shadow-[0_10px_22px_rgba(0,0,0,0.7)] transition duration-300 group-hover:scale-105 sm:w-[104px] ${fanClass}`}
                >
                  {kind === "photo" ? (
                    <Image
                      src={item.url}
                      alt={item.caption ?? `${altPrefix} ${idx + 1}`}
                      fill
                      unoptimized
                      className="bg-white object-contain"
                    />
                  ) : (
                    <div className="relative flex h-full w-full items-center justify-center bg-gradient-to-b from-[#1a124d] to-[#0b0724]">
                      <video
                        src={toVideoPreviewUrl(item.url)}
                        muted
                        playsInline
                        preload="metadata"
                        className="h-full w-full object-cover opacity-85"
                      />
                      <span
                        aria-hidden="true"
                        className="absolute flex h-9 w-9 items-center justify-center rounded-full border border-amber-300/70 bg-black/60 text-amber-200 shadow-lg"
                      >
                        <svg
                          viewBox="0 0 24 24"
                          fill="currentColor"
                          className="ml-0.5 h-4 w-4"
                        >
                          <path d="M8 5v14l11-7z" />
                        </svg>
                      </span>
                    </div>
                  )}

                  <span
                    aria-hidden="true"
                    className="absolute top-1.5 left-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-black/65 text-amber-300"
                  >
                    <SpaceDeckIcon kind={kind} />
                  </span>
                </div>
              );
            })
          ) : (
            <div className="flex aspect-[3/4] w-[96px] flex-col items-center justify-center rounded-2xl border border-dashed border-white/25 bg-white/5 text-xs text-white/50">
              <span>Kosong</span>
            </div>
          )}
        </div>

        <div className="mt-2.5 flex items-center gap-1.5">
          <span className="text-amber-300">
            <SpaceDeckIcon kind={kind} />
          </span>
          <span className="font-serif text-sm font-semibold text-white drop-shadow">
            {title}
          </span>
          <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-bold text-amber-200 tabular-nums">
            {items.length}
          </span>
        </div>
        <span className="mt-0.5 text-[10px] font-medium text-white/70">
          {hasItems ? "Ketuk untuk buka" : "Belum ada aset"}
        </span>
      </button>
    );
  };

  const modalNode =
    activeDeck && activeItem ? (
      <div
        role="dialog"
        aria-modal="true"
        aria-label={
          activeDeck.kind === "photo" ? "Galeri Foto" : "Galeri Video"
        }
        onClick={() => setActiveDeck(null)}
        className="fixed inset-0 z-50 flex justify-center bg-[#060417]/95 pt-[max(0.75rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-md"
      >
        <div
          onClick={(event) => event.stopPropagation()}
          className="animate-deck-open flex h-full w-full max-w-[430px] flex-col justify-between px-3.5"
        >
          {/* Minimalist Space Header */}
          <header className="flex items-center justify-between gap-2 py-1">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/35 bg-white/5 px-3 py-1 text-xs font-semibold text-amber-200">
                <SpaceDeckIcon kind={activeDeck.kind} />
                <span>{activeDeck.kind === "photo" ? "Foto" : "Video"}</span>
              </span>
              <span className="text-xs font-semibold tabular-nums text-white/75">
                {activeDeck.index + 1} / {activeItems.length}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setActiveDeck(null)}
              aria-label="Tutup galeri"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition active:scale-95 hover:bg-white/20"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                className="h-4 w-4"
              >
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            </button>
          </header>

          {/* Adaptive Center Stage (fits iOS & Android viewports cleanly) */}
          <div className="relative my-2 flex min-h-0 flex-1 items-center justify-center overflow-hidden rounded-3xl border border-white/15 bg-black/45 p-2 shadow-2xl">
            {activeDeck.kind === "photo" ? (
              <div className="relative h-full w-full">
                <Image
                  src={activeItem.url}
                  alt={
                    activeItem.caption ??
                    `${altPrefix} ${activeDeck.index + 1}`
                  }
                  fill
                  unoptimized
                  className="object-contain"
                />
              </div>
            ) : (
              <video
                key={activeItem.url}
                src={activeItem.url}
                controls
                autoPlay
                playsInline
                preload="metadata"
                className="max-h-full max-w-full rounded-2xl bg-black object-contain"
              />
            )}
          </div>

          {/* Minimalist Controls + Horizontal Strip */}
          <footer className="space-y-2 pb-1">
            {activeItem.caption && (
              <p className="text-center font-serif text-sm font-medium text-amber-200">
                {activeItem.caption}
              </p>
            )}

            {activeItems.length > 1 && (
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setActiveDeck((prev) =>
                      prev
                        ? {
                            ...prev,
                            index:
                              (prev.index - 1 + activeItems.length) %
                              activeItems.length,
                          }
                        : null
                    )
                  }
                  className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-full border border-white/20 bg-white/5 px-4 py-1.5 text-xs font-semibold text-white transition active:scale-95 hover:bg-white/15"
                >
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-3.5 w-3.5"
                  >
                    <path d="M15 18l-6-6 6-6" />
                  </svg>
                  <span>Prev</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setActiveDeck((prev) =>
                      prev
                        ? {
                            ...prev,
                            index: (prev.index + 1) % activeItems.length,
                          }
                        : null
                    )
                  }
                  className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-full border border-white/20 bg-white/5 px-4 py-1.5 text-xs font-semibold text-white transition active:scale-95 hover:bg-white/15"
                >
                  <span>Next</span>
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-3.5 w-3.5"
                  >
                    <path d="M9 18l6-6-6-6" />
                  </svg>
                </button>
              </div>
            )}

            {activeItems.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-1">
                {activeItems.map((item, idx) => {
                  const isSelected = idx === activeDeck.index;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() =>
                        setActiveDeck((prev) =>
                          prev ? { ...prev, index: idx } : null
                        )
                      }
                      aria-label={`Pilih item ${idx + 1}`}
                      className={`relative aspect-[3/4] w-11 shrink-0 overflow-hidden rounded-xl border-2 transition ${
                        isSelected
                          ? "border-amber-300 scale-105"
                          : "border-white/20 opacity-60 hover:opacity-100"
                      }`}
                    >
                      {activeDeck.kind === "photo" ? (
                        <Image
                          src={item.url}
                          alt={item.caption ?? `${idx + 1}`}
                          fill
                          unoptimized
                          loading="lazy"
                          className="bg-white object-contain"
                        />
                      ) : (
                        <div className="flex h-full w-full flex-col items-center justify-center gap-0.5 bg-[#161042] text-[10px] font-bold text-amber-200">
                          <SpaceDeckIcon kind="video" />
                          <span className="tabular-nums">{idx + 1}</span>
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </footer>
        </div>
      </div>
    ) : null;

  return (
    <>
      <div className="grid grid-cols-2 gap-3">
        {renderFanDeck("photo", photos, "Foto")}
        {renderFanDeck("video", videos, "Video")}
      </div>

      {modalNode && typeof document !== "undefined"
        ? createPortal(modalNode, document.body)
        : null}
    </>
  );
}
