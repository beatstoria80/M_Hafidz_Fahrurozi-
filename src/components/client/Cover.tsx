"use client";

import { useState, type ReactNode } from "react";
import type { InvitationConfig } from "@/lib/invitation";
import { getTheme } from "@/themes";
import { MusicPlayer } from "@/components/client/MusicPlayer";

interface CoverProps {
  readonly invitation: InvitationConfig;
  readonly guestName: string | null;
  readonly children?: ReactNode;
}

export function Cover({ invitation, guestName, children }: CoverProps) {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const theme = getTheme(invitation.themeId);
  const displayNames = invitation.people.map((p) => p.fullName).join(" & ");

  if (isOpen) {
    return (
      <>
        {children}
        <MusicPlayer musicUrl={invitation.musicUrl} autoStart />
      </>
    );
  }

  return (
    <main
      className={`mx-auto flex min-h-dvh w-full max-w-[430px] flex-col items-center justify-between bg-gradient-to-b ${theme.coverGradient} px-6 pt-[max(2.5rem,env(safe-area-inset-top))] pb-[max(2.25rem,env(safe-area-inset-bottom))] text-center text-white shadow-2xl`}
    >
      <div className="flex flex-col items-center gap-2 pt-2">
        <span className="rounded-full border border-amber-200/40 bg-white/10 px-4 py-1.5 text-[11px] font-semibold tracking-[0.22em] uppercase text-amber-200">
          {invitation.eventTitle ?? invitation.eventType}
        </span>
      </div>

      <div className="my-auto flex w-full flex-col items-center gap-6 rounded-[2rem] border border-amber-200/25 bg-black/20 px-6 py-9 shadow-xl backdrop-blur-md">
        <div className="flex h-14 w-14 items-center justify-center rounded-full border border-amber-200/40 bg-amber-200/10 text-amber-200">
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            className="h-7 w-7"
          >
            <path d="M12 3l2.2 4.6L19 9.8l-3.5 3.4.8 4.8L12 15.7 7.7 18l.8-4.8L5 9.8l4.8-2.2L12 3z" />
          </svg>
        </div>

        <h1 className="font-serif text-[1.95rem] leading-snug font-semibold tracking-tight text-white">
          {displayNames}
        </h1>

        <div className="h-px w-20 bg-amber-200/35" />

        <div className="w-full rounded-2xl border border-white/15 bg-white/5 px-4 py-4">
          <p className="text-[11px] font-medium tracking-[0.16em] uppercase text-white/75">
            Kepada Yth. Bapak/Ibu/Saudara/i
          </p>
          {/* React meng-escape teks otomatis, jangan pakai dangerouslySetInnerHTML */}
          <p className="mt-1.5 text-lg font-semibold text-amber-100">
            {guestName ?? "Tamu Undangan"}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-amber-300 px-7 py-3 text-sm font-bold tracking-wide text-stone-950 shadow-lg transition active:scale-[0.98] hover:bg-amber-200 focus:outline-none focus:ring-2 focus:ring-amber-200"
        >
          <span>Buka Undangan</span>
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="h-4 w-4"
          >
            <path d="M5 12h14M13 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      <p className="text-[11px] tracking-wider text-white/55">
        Mohon buka dengan mode potret ponsel
      </p>
    </main>
  );
}
