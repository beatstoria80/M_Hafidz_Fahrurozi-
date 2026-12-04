"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

interface MapsModalButtonProps {
  readonly mapsUrl: string;
  readonly mapsEmbedUrl?: string;
  readonly address: string;
  readonly accentClassName: string;
}

const DEFAULT_MAPS_EMBED_URL =
  "https://www.google.com/maps/embed?origin=mfe&pb=!1m4!3m2!1m1!4s17875854674840604749!6i17!3m1!1sid!5m1!1sid";

// REFACTOR: Guard href/src URLs at the client boundary so non-http(s) schemes cannot execute.
function isSafeHttpUrl(url: string): boolean {
  try {
    const protocol = new URL(url).protocol;
    return protocol === "https:" || protocol === "http:";
  } catch {
    return false;
  }
}

function resolveEmbedUrl(mapsEmbedUrl: string | undefined, address: string): string {
  if (mapsEmbedUrl && isSafeHttpUrl(mapsEmbedUrl)) return mapsEmbedUrl;
  const trimmed = address.trim();
  if (trimmed.length > 0) {
    return `https://maps.google.com/maps?q=${encodeURIComponent(trimmed)}&hl=id&z=17&output=embed`;
  }
  return DEFAULT_MAPS_EMBED_URL;
}

export function MapsModalButton({
  mapsUrl,
  mapsEmbedUrl,
  address,
  accentClassName,
}: MapsModalButtonProps) {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const embedSrc = resolveEmbedUrl(mapsEmbedUrl, address);
  const safeMapsHref = isSafeHttpUrl(mapsUrl) ? mapsUrl : "https://maps.google.com";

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

      {isOpen && typeof document !== "undefined"
        ? createPortal(
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="maps-modal-title"
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))] backdrop-blur-sm"
            >
              <div
                onClick={(event) => event.stopPropagation()}
                className="relative w-full max-w-[390px] rounded-3xl border border-amber-300/35 bg-[#0c0929]/95 p-4 text-white shadow-[0_20px_50px_rgba(0,0,0,0.8)]"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 text-left">
                    <h3
                      id="maps-modal-title"
                      className="font-serif text-base font-semibold text-amber-200"
                    >
                      Peta Lokasi Acara
                    </h3>
                    <p className="mt-0.5 text-xs leading-snug text-white/80">
                      {address}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsOpen(false)}
                    aria-label="Tutup jendela peta"
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white/80 transition hover:bg-white/15 hover:text-white active:scale-95"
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
                </div>

                <div className="mt-3 overflow-hidden rounded-2xl border border-white/15 bg-slate-900">
                  <iframe
                    title="Peta Lokasi Acara Google Maps"
                    src={embedSrc}
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    allowFullScreen
                    className="h-[300px] w-full border-0 sm:h-[340px]"
                  />
                </div>

                <div className="mt-3.5 grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setIsOpen(false)}
                    className="min-h-[44px] rounded-full border border-white/20 bg-white/5 px-4 py-2 text-xs font-semibold text-white/90 transition hover:bg-white/10 active:scale-[0.98]"
                  >
                    Tutup
                  </button>
                  <a
                    href={safeMapsHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setIsOpen(false)}
                    className={`inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full ${accentClassName} px-4 py-2 text-xs font-bold shadow-md transition hover:opacity-95 active:scale-[0.98]`}
                  >
                    <span>Buka Google Maps</span>
                  </a>
                </div>
              </div>
            </div>,
            document.body
          )
        : null}
    </>
  );
}
