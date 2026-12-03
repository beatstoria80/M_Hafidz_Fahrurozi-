"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

interface LightboxProps {
  readonly images: readonly string[];
  readonly altPrefix: string;
}

export function Lightbox({ images, altPrefix }: LightboxProps) {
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
      <div className="grid grid-cols-2 gap-2.5">
        {images.map((src, index) => (
          <button
            key={`${src}-${index}`}
            type="button"
            onClick={() => setActiveIndex(index)}
            className="group relative aspect-[4/3] overflow-hidden rounded-2xl border border-white/15 bg-white/5 transition active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-amber-400"
          >
            <Image
              src={src}
              alt={`${altPrefix} ${index + 1}`}
              fill
              unoptimized
              className="object-cover transition duration-300 group-hover:scale-105"
            />
          </button>
        ))}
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
            className="relative flex w-full max-w-[400px] flex-col items-center gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-white/15 bg-slate-950">
              <Image
                src={images[activeIndex]}
                alt={`${altPrefix} ${activeIndex + 1}`}
                fill
                unoptimized
                className="object-contain"
              />
            </div>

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
