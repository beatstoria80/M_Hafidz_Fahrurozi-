"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import type { GiftAccount } from "@/lib/invitation";

interface TopMenuProps {
  readonly gifts: readonly GiftAccount[];
}

export function TopMenu({ gifts }: TopMenuProps) {
  const [menuOpen, setMenuOpen] = useState<boolean>(false);
  const [giftOpen, setGiftOpen] = useState<boolean>(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    if (!menuOpen && !giftOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        setGiftOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen, giftOpen]);

  const handleCopy = async (id: string, accountNumber: string) => {
    const cleanNumber = accountNumber.replace(/\s+/g, "");
    try {
      await navigator.clipboard.writeText(cleanNumber);
      setCopiedId(id);
      window.setTimeout(() => {
        setCopiedId((current) => (current === id ? null : current));
      }, 2000);
    } catch {
      setCopiedId(null);
    }
  };

  return (
    <>
      <div className="pointer-events-auto relative">
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-label="Buka menu navigasi"
          className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-full border border-white/15 bg-black/30 px-2.5 text-amber-200 backdrop-blur-md transition hover:bg-black/45 active:scale-95"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
            className="h-5 w-5"
          >
            {menuOpen ? (
              <path d="M6 6l12 12M18 6 6 18" />
            ) : (
              <path d="M4 7h16M4 12h16M4 17h16" />
            )}
          </svg>
        </button>

        {menuOpen && (
          <>
            <div
              aria-hidden="true"
              onClick={() => setMenuOpen(false)}
              className="fixed inset-0 z-20"
            />
            <div
              role="menu"
              aria-label="Menu utama"
              className="animate-deck-open absolute top-11 left-0 z-30 w-56 origin-top-left rounded-2xl border border-amber-300/35 bg-[#0c0929]/95 p-2 text-white shadow-[0_16px_40px_rgba(0,0,0,0.75)] backdrop-blur-xl"
            >
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setMenuOpen(false);
                  setGiftOpen(true);
                }}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition hover:bg-white/10 active:scale-[0.98]"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-amber-300/40 bg-amber-300/15 text-amber-300">
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.9"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-4 w-4"
                  >
                    <rect x="3" y="8" width="18" height="4" rx="1" />
                    <path d="M12 8v13" />
                    <path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7" />
                    <path d="M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5" />
                  </svg>
                </span>
                <div>
                  <p className="font-serif text-sm font-semibold text-white">
                    Gift
                  </p>
                  <p className="text-[11px] text-white/65">
                    Kirim angpao & rekening
                  </p>
                </div>
              </button>

              <Link
                href="/admin"
                role="menuitem"
                onClick={() => setMenuOpen(false)}
                className="mt-1 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition hover:bg-white/10 active:scale-[0.98]"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-sky-300/40 bg-sky-400/15 text-sky-300">
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.9"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-4 w-4"
                  >
                    <rect x="3" y="11" width="18" height="10" rx="2" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                </span>
                <div>
                  <p className="font-serif text-sm font-semibold text-white">
                    Login Admin
                  </p>
                  <p className="text-[11px] text-white/65">
                    Kelola foto, video & ucapan
                  </p>
                </div>
              </Link>
            </div>
          </>
        )}
      </div>

      {giftOpen && typeof document !== "undefined"
        ? createPortal(
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="gift-modal-title"
              onClick={() => setGiftOpen(false)}
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))] backdrop-blur-sm"
            >
              <div
                onClick={(event) => event.stopPropagation()}
                className="animate-deck-open relative w-full max-w-[380px] rounded-3xl border border-amber-300/40 bg-[#0c0929]/95 p-5 text-white shadow-[0_24px_60px_rgba(0,0,0,0.85)]"
              >
            <button
              type="button"
              onClick={() => setGiftOpen(false)}
              aria-label="Tutup jendela gift"
              className="absolute top-3.5 right-3.5 flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white/80 transition hover:bg-white/15 hover:text-white active:scale-95"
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

            <div className="text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-amber-300/40 bg-amber-300/15 text-amber-300">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-6 w-6"
                >
                  <rect x="3" y="8" width="18" height="4" rx="1" />
                  <path d="M12 8v13" />
                  <path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7" />
                  <path d="M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5" />
                </svg>
              </div>
              <h3
                id="gift-modal-title"
                className="mt-3 font-serif text-xl font-semibold text-amber-200"
              >
                Kirim Gift / Angpao
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-white/75">
                Doa restu Anda sudah merupakan hadiah terindah. Bagi yang ingin mengirim tanda kasih, silakan melalui rekening berikut:
              </p>
            </div>

            <div className="mt-4 max-h-[50dvh] space-y-3 overflow-y-auto pr-0.5">
              {gifts.length === 0 ? (
                <p className="rounded-2xl border border-white/15 bg-white/5 p-4 text-center text-xs text-white/75">
                  Data rekening belum dikonfigurasi oleh admin.
                </p>
              ) : (
                gifts.map((gift) => (
                  <div
                    key={gift.id}
                    className="rounded-2xl border border-amber-300/30 bg-white/5 p-3.5 text-left"
                  >
                    <p className="text-[11px] font-bold tracking-[0.16em] uppercase text-amber-300">
                      {gift.bankName}
                    </p>
                    <p className="mt-1 font-mono text-lg font-bold tracking-wide text-white tabular-nums">
                      {gift.accountNumber}
                    </p>
                    <p className="mt-0.5 text-xs font-medium text-white/85">
                      a.n. {gift.accountHolder}
                    </p>
                    {gift.note && (
                      <p className="mt-1 text-[11px] text-white/60">
                        {gift.note}
                      </p>
                    )}
                    <button
                      type="button"
                      onClick={() => void handleCopy(gift.id, gift.accountNumber)}
                      className="mt-2.5 inline-flex min-h-[36px] w-full items-center justify-center gap-1.5 rounded-full border border-amber-300/45 bg-amber-400/15 px-4 py-1.5 text-xs font-bold text-amber-200 transition hover:bg-amber-400/25 active:scale-[0.98]"
                    >
                      <span>
                        {copiedId === gift.id ? "Nomor Rekening Tersalin" : "Salin Nomor Rekening"}
                      </span>
                    </button>
                  </div>
                ))
              )}
            </div>

            <button
              type="button"
              onClick={() => setGiftOpen(false)}
              className="mt-4 min-h-[44px] w-full rounded-full border border-white/20 bg-white/5 px-4 py-2 text-xs font-semibold text-white/90 transition hover:bg-white/10 active:scale-[0.98]"
            >
              Tutup
            </button>
          </div>
        </div>,
            document.body
          )
        : null}
    </>
  );
}
