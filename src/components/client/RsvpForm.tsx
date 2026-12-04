"use client";

import Link from "next/link";
import {
  useMemo,
  useState,
  useSyncExternalStore,
  useTransition,
  type FormEvent,
} from "react";
import { z } from "zod";
import {
  submitRsvp,
  type RsvpResult,
  type SubmittedWish,
} from "@/actions/rsvp";
import type { WishReply } from "@/lib/invitation";
import { getTheme } from "@/themes";

export interface WishDisplayItem {
  readonly id: string;
  readonly name: string;
  readonly message: string | null;
  readonly hasWhatsapp?: boolean;
  readonly createdAtIso: string;
}

interface RsvpFormProps {
  readonly slug: string;
  readonly defaultName: string | null;
  readonly themeId: string;
  readonly initialWishes: readonly WishDisplayItem[];
  readonly totalServerCount: number;
  readonly page: number;
  readonly totalPages: number;
  readonly prevHref: string | null;
  readonly nextHref: string | null;
  readonly whatsappGroupUrl: string | null;
  readonly wishReplies?: Readonly<Record<string, WishReply>>;
  readonly closingNote: string;
}

const StoredWishSchema = z.object({
  id: z.string(),
  name: z.string(),
  message: z.string(),
  hasWhatsapp: z.boolean().optional(),
  createdAtIso: z.string(),
});
const StoredWishListSchema = z.array(StoredWishSchema);

const LOCAL_WISH_EVENT = "inv-local-wish-updated";
let cachedStorageKey = "";
let cachedRawJson: string | null = null;
let cachedParsedList: readonly SubmittedWish[] = [];
const EMPTY_LIST: readonly SubmittedWish[] = [];

function getStorageKey(slug: string): string {
  return `inv_wishes_${slug}`;
}

function readLocalWishes(slug: string): readonly SubmittedWish[] {
  if (typeof window === "undefined") return EMPTY_LIST;
  const key = getStorageKey(slug);
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(key);
  } catch {
    return EMPTY_LIST;
  }
  if (key === cachedStorageKey && raw === cachedRawJson) {
    return cachedParsedList;
  }
  cachedStorageKey = key;
  cachedRawJson = raw;
  if (!raw) {
    cachedParsedList = EMPTY_LIST;
    return cachedParsedList;
  }
  try {
    const parsed = StoredWishListSchema.safeParse(JSON.parse(raw));
    cachedParsedList = parsed.success
      ? parsed.data.map((item) => ({
          id: item.id,
          name: item.name,
          message: item.message,
          hasWhatsapp: Boolean(item.hasWhatsapp),
          createdAtIso: item.createdAtIso,
        }))
      : EMPTY_LIST;
  } catch {
    cachedParsedList = EMPTY_LIST;
  }
  return cachedParsedList;
}

function saveLocalWish(slug: string, wish: SubmittedWish): void {
  if (typeof window === "undefined") return;
  const key = getStorageKey(slug);
  const current = readLocalWishes(slug);
  const next = [wish, ...current.filter((item) => item.id !== wish.id)].slice(0, 30);
  // REFACTOR: Serialize once to keep localStorage write and snapshot cache atomic.
  const serialized = JSON.stringify(next);
  try {
    window.localStorage.setItem(key, serialized);
    cachedStorageKey = key;
    cachedRawJson = serialized;
    cachedParsedList = next;
    window.dispatchEvent(new Event(LOCAL_WISH_EVENT));
  } catch {
    // Ignore storage quota errors
  }
}

function subscribeLocalWishes(callback: () => void): () => void {
  if (typeof window === "undefined") return () => undefined;
  window.addEventListener("storage", callback);
  window.addEventListener(LOCAL_WISH_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(LOCAL_WISH_EVENT, callback);
  };
}

function formatWishDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(date);
}

// REFACTOR: Guard external WhatsApp group link protocol at client boundary.
function isSafeHttpUrl(url: string | null): url is string {
  if (!url) return false;
  try {
    const protocol = new URL(url).protocol;
    return protocol === "https:" || protocol === "http:";
  } catch {
    return false;
  }
}

export function RsvpForm({
  slug,
  defaultName,
  themeId,
  initialWishes,
  totalServerCount,
  page,
  totalPages,
  prevHref,
  nextHref,
  whatsappGroupUrl,
  wishReplies = {},
  closingNote,
}: RsvpFormProps) {
  const theme = getTheme(themeId);
  const [name, setName] = useState<string>(defaultName ?? "");
  const [whatsapp, setWhatsapp] = useState<string>("");
  const [message, setMessage] = useState<string>("");
  const [result, setResult] = useState<RsvpResult | null>(null);
  const [isPending, startTransition] = useTransition();

  const localWishes = useSyncExternalStore(
    subscribeLocalWishes,
    () => readLocalWishes(slug),
    () => EMPTY_LIST
  );

  // REFACTOR: Only prepend localStorage fallback wishes on page 1 and avoid double-counting DB records on paginated pages.
  const mergedWishes = useMemo<readonly WishDisplayItem[]>(() => {
    const seen = new Set<string>();
    const combined: WishDisplayItem[] = [];

    if (page === 1) {
      for (const local of localWishes) {
        if (!seen.has(local.id)) {
          seen.add(local.id);
          combined.push(local);
        }
      }
    }
    for (const serverItem of initialWishes) {
      if (!seen.has(serverItem.id)) {
        seen.add(serverItem.id);
        combined.push(serverItem);
      }
    }
    return combined;
  }, [localWishes, initialWishes, page]);

  const extraLocalCount = useMemo(() => {
    const serverIds = new Set(initialWishes.map((item) => item.id));
    return localWishes.filter(
      (item) => item.id.startsWith("wish-") && !serverIds.has(item.id)
    ).length;
  }, [localWishes, initialWishes]);

  const totalDisplayCount =
    totalServerCount > 0
      ? totalServerCount + extraLocalCount
      : Math.max(mergedWishes.length, extraLocalCount);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData();
    formData.set("slug", slug);
    formData.set("name", name);
    formData.set("whatsapp", whatsapp);
    formData.set("message", message);

    startTransition(async () => {
      const response = await submitRsvp(formData);
      setResult(response);
      if (response.ok) {
        saveLocalWish(slug, response.wish);
        setMessage("");
      }
    });
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} className="space-y-3.5">
        <div>
          <label
            htmlFor="wish-name"
            className="mb-1.5 block text-xs font-bold tracking-wider uppercase text-amber-300 drop-shadow"
          >
            Nama
          </label>
          <div className="relative">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-amber-300/85"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-4 w-4"
              >
                <circle cx="12" cy="10.5" r="6" />
                <rect x="8" y="8" width="8" height="4.5" rx="2.2" />
                <path d="M6.5 20c1.4-2 3.3-3 5.5-3s4.1 1 5.5 3" />
              </svg>
            </span>
            <input
              id="wish-name"
              name="name"
              type="text"
              required
              minLength={2}
              maxLength={60}
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nama Anda"
              className="min-h-[46px] w-full rounded-2xl border border-white/20 bg-black/25 pr-4 pl-10 py-2.5 text-sm text-white placeholder:text-white/50 backdrop-blur-sm focus:border-amber-300 focus:outline-none sm:text-base"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="wish-whatsapp"
            className="mb-1.5 block text-xs font-bold tracking-wider uppercase text-amber-300 drop-shadow"
          >
            Nomor WhatsApp
          </label>
          <div className="relative">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-sky-300/85"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-4 w-4"
              >
                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.58 2.81.7A2 2 0 0 1 22 16.92z" />
              </svg>
            </span>
            <input
              id="wish-whatsapp"
              name="whatsapp"
              type="tel"
              inputMode="tel"
              maxLength={20}
              autoComplete="tel"
              value={whatsapp}
              onChange={(e) => setWhatsapp(e.target.value)}
              placeholder="08xxxxxxxxxx (opsional)"
              className="min-h-[46px] w-full rounded-2xl border border-white/20 bg-black/25 pr-4 pl-10 py-2.5 text-sm text-white placeholder:text-white/50 backdrop-blur-sm focus:border-amber-300 focus:outline-none sm:text-base"
            />
          </div>
          <p className="mt-1 text-[11px] text-white/65 drop-shadow">
            Nomor WA bersifat privat dan tidak ditampilkan ke publik.
          </p>
        </div>

        <div>
          <label
            htmlFor="wish-message"
            className="mb-1.5 block text-xs font-bold tracking-wider uppercase text-amber-300 drop-shadow"
          >
            Ucapan Selamat
          </label>
          <textarea
            id="wish-message"
            name="message"
            rows={3}
            required
            minLength={2}
            maxLength={500}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Tulis ucapan selamat & doa terbaik untuk Hafidz..."
            className="w-full rounded-2xl border border-white/20 bg-black/25 px-4 py-3 text-sm text-white placeholder:text-white/50 backdrop-blur-sm focus:border-amber-300 focus:outline-none sm:text-base"
          />
        </div>

        <button
          type="submit"
          disabled={isPending}
          className={`inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full ${theme.accentBg} px-6 py-3 text-sm font-bold shadow-lg transition active:scale-[0.98] hover:opacity-95 disabled:opacity-60`}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-4 w-4"
          >
            <path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z" />
            <path d="M12 15l-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z" />
          </svg>
          <span>{isPending ? "Meluncurkan..." : "Kirim Ucapan"}</span>
        </button>

        {result && result.ok && (
          <p className="rounded-2xl border border-emerald-400/35 bg-emerald-500/15 px-4 py-2.5 text-xs font-medium text-emerald-200">
            Terima kasih! Ucapan selamat Anda sudah tampil di bawah.
          </p>
        )}
        {result && !result.ok && (
          <p className="rounded-2xl border border-rose-400/35 bg-rose-500/15 px-4 py-2.5 text-xs font-medium text-rose-200">
            {result.error === "VALIDATION" &&
              "Periksa kembali nama (min. 2 huruf), format nomor WA, dan ucapan Anda."}
            {result.error === "RATE_LIMITED" &&
              "Terlalu banyak percobaan. Silakan tunggu sebentar."}
            {result.error === "NOT_FOUND" && "Data undangan tidak ditemukan."}
            {result.error === "SERVER" &&
              "Terjadi gangguan server. Silakan coba lagi."}
          </p>
        )}

        {isSafeHttpUrl(whatsappGroupUrl) && (
          <a
            href={whatsappGroupUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full border border-emerald-400/45 bg-emerald-500/15 px-6 py-3 text-sm font-bold text-emerald-200 backdrop-blur-sm transition hover:bg-emerald-500/25 active:scale-[0.98]"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-4 w-4"
            >
              <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
            </svg>
            <span>Gabung Grup WhatsApp Acara</span>
          </a>
        )}
      </form>

      {/* Space & Astronaut Live Wishes Feed */}
      <div className="pt-2">
        <div className="flex items-center justify-between border-b border-white/15 pb-2">
          <span className="font-serif text-base font-semibold text-amber-200 drop-shadow">
            Ucapan Masuk ({totalDisplayCount})
          </span>
          <span
            aria-hidden="true"
            className="text-xs font-semibold tracking-widest uppercase text-sky-300/85"
          >
            ★ Space Log
          </span>
        </div>

        <div className="divide-y divide-white/10">
          {mergedWishes.length === 0 ? (
            <p className="py-5 text-center text-sm font-medium text-white/80 drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)]">
              Belum ada ucapan. Jadilah astronot pertama yang mengirim doa untuk Hafidz.
            </p>
          ) : (
            mergedWishes.map((item) => {
              const initial = item.name.trim().charAt(0).toUpperCase() || "A";
              const adminReply = wishReplies[item.id];
              return (
                <article key={item.id} className="flex items-start gap-3 py-3.5">
                  <div
                    aria-hidden="true"
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-amber-300/45 bg-indigo-950/60 font-serif text-sm font-bold text-amber-200 shadow-[0_0_12px_rgba(251,191,36,0.2)]"
                  >
                    {initial}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate font-serif text-sm font-semibold text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)] sm:text-base">
                        {item.name}
                      </p>
                      <span className="shrink-0 text-[11px] text-white/65 drop-shadow">
                        {formatWishDate(item.createdAtIso)}
                      </span>
                    </div>
                    {item.message && (
                      <p className="mt-1 text-sm leading-relaxed text-white/90 drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]">
                        {item.message}
                      </p>
                    )}
                    {adminReply && (
                      <div className="mt-2 rounded-xl border border-amber-300/30 bg-black/30 px-3 py-2 text-xs text-amber-100 backdrop-blur-sm">
                        <span className="font-bold text-amber-300">
                          Balasan Keluarga:{" "}
                        </span>
                        {adminReply.reply}
                      </div>
                    )}
                  </div>
                </article>
              );
            })
          )}
        </div>

        {totalPages > 1 && (
          <div className="mt-4 flex items-center justify-between gap-2 text-xs font-medium text-white drop-shadow">
            {prevHref ? (
              <Link
                href={prevHref}
                className="inline-flex min-h-[42px] items-center rounded-full border border-white/20 bg-black/25 px-4 py-2 backdrop-blur-sm hover:bg-black/40"
              >
                Sebelumnya
              </Link>
            ) : (
              <span />
            )}
            <span className="text-white/80">
              {page} / {totalPages}
            </span>
            {nextHref ? (
              <Link
                href={nextHref}
                className="inline-flex min-h-[42px] items-center rounded-full border border-white/20 bg-black/25 px-4 py-2 backdrop-blur-sm hover:bg-black/40"
              >
                Berikutnya
              </Link>
            ) : (
              <span />
            )}
          </div>
        )}

        {closingNote && (
          <p className="mt-6 text-center text-xs font-medium text-white/80 drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)]">
            {closingNote}
          </p>
        )}
      </div>
    </div>
  );
}
