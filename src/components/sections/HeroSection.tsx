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
      className="scroll-mt-14 px-2 py-8 text-center text-white"
    >
      <p
        className={`text-xs font-bold tracking-[0.26em] uppercase drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)] ${theme.accentText}`}
      >
        {invitation.eventTitle ?? invitation.eventType}
      </p>

      <h1 className="animate-hero-title mt-3 font-serif text-[2.5rem] leading-[1.12] font-bold tracking-wide text-white drop-shadow-[0_3px_14px_rgba(0,0,0,0.9)]">
        {displayNames}
      </h1>

      {primarySchedule && (
        <p className="mt-3 font-serif text-base font-medium tracking-wide text-amber-200 drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)]">
          {formatDateId(primarySchedule.startsAtIso)}
        </p>
      )}

      {guestName && (
        <div className="mt-4">
          <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-white/80 drop-shadow">
            Kepada Yth.
          </p>
          <p className="mt-0.5 font-serif text-lg font-medium text-amber-200 drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)]">
            {guestName}
          </p>
        </div>
      )}

      {invitation.openingPrayer && (
        <p className="mx-auto mt-4 max-w-[32ch] text-sm leading-relaxed font-medium text-white/90 drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)]">
          {invitation.openingPrayer}
        </p>
      )}

      {primarySchedule && (
        <div className="mt-6">
          <Countdown targetIso={primarySchedule.startsAtIso} />
        </div>
      )}
    </section>
  );
}
