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
        <label htmlFor="rsvp-name" className={`mb-1 block text-xs font-semibold uppercase ${theme.textMuted}`}>
          Nama Lengkap
        </label>
        <input
          id="rsvp-name"
          name="name"
          type="text"
          required
          minLength={2}
          maxLength={60}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Nama Anda"
          className="w-full rounded-xl border border-black/15 bg-white px-4 py-2.5 text-sm text-stone-900 focus:border-stone-500 focus:outline-none"
        />
      </div>

      <div>
        <span className={`mb-1.5 block text-xs font-semibold uppercase ${theme.textMuted}`}>
          Konfirmasi Kehadiran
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
              className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                status === option.value
                  ? `${theme.accentBg} border-transparent text-white`
                  : "border-black/15 bg-white text-stone-700 hover:bg-stone-50"
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label htmlFor="rsvp-message" className={`mb-1 block text-xs font-semibold uppercase ${theme.textMuted}`}>
          Ucapan & Doa
        </label>
        <textarea
          id="rsvp-message"
          name="message"
          rows={3}
          maxLength={500}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tulis doa atau ucapan hangat..."
          className="w-full rounded-xl border border-black/15 bg-white px-4 py-2.5 text-sm text-stone-900 focus:border-stone-500 focus:outline-none"
        />
      </div>

      <button
        type="submit"
        disabled={isPending}
        className={`w-full rounded-full ${theme.accentBg} px-6 py-3 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-60`}
      >
        {isPending ? "Mengirim..." : "Kirim Konfirmasi & Ucapan"}
      </button>

      {result && result.ok && (
        <p className="rounded-xl bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-800">
          Terima kasih! Konfirmasi dan ucapan Anda telah tersimpan.
        </p>
      )}
      {result && !result.ok && (
        <p className="rounded-xl bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-800">
          {result.error === "VALIDATION" && "Periksa kembali nama (2-60 karakter) dan pesan Anda."}
          {result.error === "RATE_LIMITED" && "Terlalu banyak percobaan. Silakan tunggu sebentar."}
          {result.error === "NOT_FOUND" && "Data undangan tidak ditemukan."}
          {result.error === "SERVER" && "Terjadi gangguan server. Silakan coba lagi."}
        </p>
      )}
    </form>
  );
}
