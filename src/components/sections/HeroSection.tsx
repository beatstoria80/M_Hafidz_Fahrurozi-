import type { InvitationConfig } from "@/lib/invitation";
import { getTheme } from "@/themes";
import { Countdown } from "@/components/client/Countdown";

interface HeroSectionProps {
  readonly invitation: InvitationConfig;
  readonly guestName: string | null;
}

function formatDateId(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(date);
}

export function HeroSection({ invitation, guestName }: HeroSectionProps) {
  const theme = getTheme(invitation.themeId);
  const primarySchedule = invitation.schedules[0];
  const displayNames = invitation.people.map((p) => p.fullName).join(" & ");

  return (
    <section
      id="home"
      className="scroll-mt-16 px-1 pt-9 pb-1 text-center text-white sm:pt-10"
    >
      <div className="flex justify-center">
        <p
          className={`animate-stroke-badge inline-block rounded-xl border-2 border-amber-300/90 bg-transparent px-4 py-1.5 font-serif text-sm font-bold tracking-[0.2em] uppercase drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)] sm:px-5 sm:py-2 sm:text-lg ${theme.accentText}`}
        >
          {invitation.eventTitle ?? invitation.eventType}
        </p>
      </div>

      <h1 className="animate-hero-title mt-3 font-serif text-[clamp(1.65rem,6.4vw,2.35rem)] leading-[1.12] font-bold tracking-wide text-balance text-white drop-shadow-[0_3px_14px_rgba(0,0,0,0.9)]">
        {displayNames}
      </h1>

      {primarySchedule && (
        <p className="mt-2 font-serif text-sm font-medium tracking-wide text-amber-200 drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)] sm:text-base">
          {formatDateId(primarySchedule.startsAtIso)}
        </p>
      )}

      {guestName && (
        <div className="mt-2.5">
          <p className="text-[10px] font-semibold tracking-[0.18em] uppercase text-white/80 drop-shadow">
            Kepada Yth.
          </p>
          <p className="mt-0.5 font-serif text-base font-medium text-amber-200 drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)] sm:text-lg">
            {guestName}
          </p>
        </div>
      )}

      {invitation.openingPrayer && (
        <p className="mx-auto mt-2 max-w-[34ch] text-xs leading-snug font-medium text-white/90 drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)] sm:text-sm sm:leading-relaxed">
          {invitation.openingPrayer}
        </p>
      )}

      {primarySchedule && (
        <div className="mt-3.5">
          <Countdown targetIso={primarySchedule.startsAtIso} />
        </div>
      )}
    </section>
  );
}
