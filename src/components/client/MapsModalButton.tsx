"use client";

import { useEffect, useState } from "react";

interface MapsModalButtonProps {
  readonly mapsUrl: string;
  readonly address: string;
  readonly accentClassName: string;
}

export function MapsModalButton({
  mapsUrl,
  address,
  accentClassName,
}: MapsModalButtonProps) {
  const [isOpen, setIsOpen] = useState<boolean>(false);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen]);

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className={`mt-2.5 inline-flex min-h-[42px] items-center justify-center gap-2 rounded-full ${accentClassName} px-5 py-2 text-xs font-bold shadow-lg transition active:scale-[0.98] hover:opacity-95`}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          className="h-4 w-4"
        >
          <path d="M12 21s-6-5.7-6-10a6 6 0 1 1 12 0c0 4.3-6 10-6 10z" />
          <circle cx="12" cy="11" r="2.2" />
        </svg>
        <span>Buka Peta</span>
      </button>

      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="maps-modal-title"
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 px-5 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))] backdrop-blur-sm"
        >
          <div
            onClick={(event) => event.stopPropagation()}
            className="relative w-full max-w-[340px] rounded-3xl border border-amber-300/35 bg-[#0c0929]/95 p-5 text-center text-white shadow-[0_20px_50px_rgba(0,0,0,0.75)]"
          >
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Tutup jendela peta"
              className="absolute top-3 right-3 flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white/80 transition hover:bg-white/15 hover:text-white active:scale-95"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                className="h-4 w-4"
              >
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            </button>

            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-amber-300/40 bg-amber-300/15 text-amber-300">
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="h-6 w-6"
              >
                <path d="M12 21s-6-5.7-6-10a6 6 0 1 1 12 0c0 4.3-6 10-6 10z" />
                <circle cx="12" cy="11" r="2.2" />
              </svg>
            </div>

            <h3
              id="maps-modal-title"
              className="mt-3 font-serif text-lg font-semibold text-white"
            >
              Buka Google Maps?
            </h3>

            <p className="mt-1.5 text-xs leading-relaxed text-white/80">
              {address}
            </p>

            <div className="mt-5 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="min-h-[44px] rounded-full border border-white/20 bg-white/5 px-4 py-2 text-xs font-semibold text-white/90 transition hover:bg-white/10 active:scale-[0.98]"
              >
                Tutup
              </button>
              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setIsOpen(false)}
                className={`inline-flex min-h-[44px] items-center justify-center rounded-full ${accentClassName} px-4 py-2 text-xs font-bold shadow-md transition hover:opacity-95 active:scale-[0.98]`}
              >
                Lanjut Peta
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
