import type { InvitationConfig } from "@/lib/invitation";
import { getTheme } from "@/themes";
import { Countdown } from "@/components/client/Countdown";

interface HeroSectionProps {
  readonly invitation: InvitationConfig;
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

export function HeroSection({ invitation }: HeroSectionProps) {
  const theme = getTheme(invitation.themeId);
  const primarySchedule = invitation.schedules[0];
  const displayNames = invitation.people.map((p) => p.fullName).join(" & ");

  return (
    <section
      id="home"
      className={`scroll-mt-4 rounded-[2rem] bg-gradient-to-b ${theme.coverGradient} px-5 py-9 text-center text-white shadow-xl`}
    >
      <p className="text-[11px] font-semibold tracking-[0.24em] uppercase text-amber-200">
        {invitation.eventTitle ?? invitation.eventType}
      </p>

      <h1 className="mt-3 font-serif text-[1.9rem] leading-tight font-semibold">
        {displayNames}
      </h1>

      {primarySchedule && (
        <p className="mt-2 inline-block rounded-full border border-white/15 bg-white/10 px-4 py-1 text-xs font-medium text-amber-100">
          {formatDateId(primarySchedule.startsAtIso)}
        </p>
      )}

      {invitation.openingPrayer && (
        <p className="mt-5 text-[13px] leading-relaxed text-white/85">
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
