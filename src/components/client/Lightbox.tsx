"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

interface LightboxProps {
  readonly images: readonly string[];
  readonly altPrefix: string;
  readonly captions?: readonly string[];
}

export function Lightbox({ images, altPrefix, captions }: LightboxProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  useEffect(() => {
    if (activeIndex === null) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setActiveIndex(null);
      else if (event.key === "ArrowRight") {
        setActiveIndex((prev) =>
          prev === null ? null : (prev + 1) % images.length
        );
      } else if (event.key === "ArrowLeft") {
        setActiveIndex((prev) =>
          prev === null ? null : (prev - 1 + images.length) % images.length
        );
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeIndex, images.length]);

  if (images.length === 0) return null;

  return (
    <>
      <div className="grid grid-cols-2 gap-3">
        {images.map((src, index) => {
          const caption = captions?.[index];
          return (
            <button
              key={`${src}-${index}`}
              type="button"
              onClick={() => setActiveIndex(index)}
              className="group flex flex-col overflow-hidden rounded-2xl bg-white shadow-lg transition active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-amber-400"
            >
              <div className="relative aspect-[3/4] w-full overflow-hidden">
                <Image
                  src={src}
                  alt={caption ?? `${altPrefix} ${index + 1}`}
                  fill
                  unoptimized
                  className="object-contain transition duration-300 group-hover:scale-105"
                />
              </div>
              {caption && (
                <span className="w-full bg-[#110c32] px-2.5 py-1.5 text-center text-[11px] leading-tight font-medium text-amber-100">
                  {caption}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {activeIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Pratinjau galeri foto"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))] backdrop-blur-md"
          onClick={() => setActiveIndex(null)}
        >
          <div
            className="relative flex w-full max-w-[360px] flex-col items-center gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative aspect-[3/4] max-h-[72dvh] w-full overflow-hidden rounded-2xl border border-white/15 bg-white">
              <Image
                src={images[activeIndex]}
                alt={captions?.[activeIndex] ?? `${altPrefix} ${activeIndex + 1}`}
                fill
                unoptimized
                className="object-contain"
              />
            </div>

            {captions?.[activeIndex] && (
              <p className="text-center text-xs font-medium text-amber-200">
                {captions[activeIndex]}
              </p>
            )}

            <div className="flex w-full items-center justify-between gap-2 text-xs font-semibold text-white">
              <button
                type="button"
                onClick={() =>
                  setActiveIndex((activeIndex - 1 + images.length) % images.length)
                }
                className="min-h-[44px] rounded-full border border-white/25 px-4 py-2 active:scale-95 hover:bg-white/10"
              >
                Prev
              </button>
              <span className="tabular-nums text-white/80">
                {activeIndex + 1} / {images.length}
              </span>
              <button
                type="button"
                onClick={() => setActiveIndex((activeIndex + 1) % images.length)}
                className="min-h-[44px] rounded-full border border-white/25 px-4 py-2 active:scale-95 hover:bg-white/10"
              >
                Next
              </button>
              <button
                type="button"
                onClick={() => setActiveIndex(null)}
                className="min-h-[44px] rounded-full bg-amber-300 px-4 py-2 text-slate-950 active:scale-95 hover:bg-amber-200"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
