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
      className={`flex min-h-dvh flex-col items-center justify-center bg-gradient-to-b ${theme.coverGradient} px-6 py-12 text-center text-white`}
    >
      <div className="mx-auto flex w-full max-w-md flex-col items-center gap-6 rounded-3xl border border-white/15 bg-black/20 p-8 shadow-2xl backdrop-blur-md">
        <span className="rounded-full border border-white/25 px-4 py-1 text-xs font-medium tracking-widest uppercase text-amber-200">
          {invitation.eventTitle ?? invitation.eventType}
        </span>

        <h1 className="font-serif text-3xl leading-tight font-semibold tracking-tight sm:text-4xl">
          {displayNames}
        </h1>

        <div className="h-px w-20 bg-white/30" />

        <div className="space-y-1.5">
          <p className="text-xs tracking-wider uppercase text-white/75">
            Kepada Yth. Bapak/Ibu/Saudara/i
          </p>
          {/* React meng-escape teks otomatis, jangan pakai dangerouslySetInnerHTML */}
          <p className="text-xl font-semibold text-amber-100">
            {guestName ?? "Tamu Undangan"}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="mt-2 inline-flex items-center justify-center rounded-full bg-amber-300 px-7 py-3 text-sm font-semibold text-stone-950 shadow-lg transition hover:bg-amber-200 focus:outline-none focus:ring-2 focus:ring-amber-200"
        >
          Buka Undangan
        </button>
      </div>
    </main>
  );
}
