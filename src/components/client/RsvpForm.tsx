"use client";

import { useState, useTransition, type FormEvent } from "react";
import { submitRsvp, type RsvpResult } from "@/actions/rsvp";
import { getTheme } from "@/themes";

interface RsvpFormProps {
  readonly slug: string;
  readonly defaultName: string | null;
  readonly themeId: string;
}

export function RsvpForm({ slug, defaultName, themeId }: RsvpFormProps) {
  const theme = getTheme(themeId);
  const [name, setName] = useState<string>(defaultName ?? "");
  const [status, setStatus] = useState<"HADIR" | "TIDAK_HADIR" | "RAGU">("HADIR");
  const [message, setMessage] = useState<string>("");
  const [result, setResult] = useState<RsvpResult | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData();
    formData.set("slug", slug);
    formData.set("name", name);
    formData.set("status", status);
    formData.set("message", message);

    startTransition(async () => {
      const response = await submitRsvp(formData);
      setResult(response);
      if (response.ok) {
        setMessage("");
      }
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="rsvp-name" className="mb-1.5 block text-xs font-bold tracking-wider uppercase text-white/85 drop-shadow">
          Nama Tamu
        </label>
        <input
          id="rsvp-name"
          name="name"
          type="text"
          required
          minLength={2}
          maxLength={60}
          autoComplete="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Nama Anda"
          className="min-h-[46px] w-full rounded-2xl border border-white/20 bg-black/25 px-4 py-2.5 text-base text-white placeholder:text-white/50 backdrop-blur-sm focus:border-amber-300 focus:outline-none"
        />
      </div>

      <div>
        <span className="mb-1.5 block text-xs font-bold tracking-wider uppercase text-white/85 drop-shadow">
          Kehadiran
        </span>
        <div className="grid grid-cols-3 gap-2">
          {(
            [
              { value: "HADIR", label: "Hadir" },
              { value: "RAGU", label: "Ragu" },
              { value: "TIDAK_HADIR", label: "Tidak Hadir" },
            ] as const
          ).map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => setStatus(option.value)}
              className={`min-h-[44px] rounded-full border px-2 py-2 text-xs font-bold transition active:scale-[0.98] ${
                status === option.value
                  ? `${theme.accentBg} border-transparent shadow-md`
                  : "border-white/20 bg-black/25 text-white/90 backdrop-blur-sm hover:bg-black/40"
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label htmlFor="rsvp-message" className="mb-1.5 block text-xs font-bold tracking-wider uppercase text-white/85 drop-shadow">
          Ucapan & Doa
        </label>
        <textarea
          id="rsvp-message"
          name="message"
          rows={3}
          maxLength={500}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tulis doa untuk ananda..."
          className="w-full rounded-2xl border border-white/20 bg-black/25 px-4 py-3 text-base text-white placeholder:text-white/50 backdrop-blur-sm focus:border-amber-300 focus:outline-none"
        />
      </div>

      <button
        type="submit"
        disabled={isPending}
        className={`min-h-[48px] w-full rounded-full ${theme.accentBg} px-6 py-3 text-sm font-bold shadow-lg transition active:scale-[0.98] hover:opacity-95 disabled:opacity-60`}
      >
        {isPending ? "Mengirim..." : "Kirim Konfirmasi & Ucapan"}
      </button>

      {result && result.ok && (
        <p className="rounded-2xl border border-emerald-400/30 bg-emerald-500/15 px-4 py-3 text-xs font-medium text-emerald-200">
          Terima kasih! Konfirmasi dan ucapan Anda telah tersimpan.
        </p>
      )}
      {result && !result.ok && (
        <p className="rounded-2xl border border-rose-400/30 bg-rose-500/15 px-4 py-3 text-xs font-medium text-rose-200">
          {result.error === "VALIDATION" && "Periksa kembali nama (2-60 karakter) dan pesan Anda."}
          {result.error === "RATE_LIMITED" && "Terlalu banyak percobaan. Silakan tunggu sebentar."}
          {result.error === "NOT_FOUND" && "Data undangan tidak ditemukan."}
          {result.error === "SERVER" && "Terjadi gangguan server. Silakan coba lagi."}
        </p>
      )}
    </form>
  );
}
