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
      className={`rounded-3xl bg-gradient-to-b ${theme.coverGradient} px-6 py-12 text-center text-white shadow-xl sm:px-10`}
    >
      <p className="text-xs font-semibold tracking-[0.25em] uppercase text-amber-200">
        {invitation.eventTitle ?? invitation.eventType}
      </p>

      <h1 className="mt-3 font-serif text-3xl leading-tight font-semibold sm:text-4xl">
        {displayNames}
      </h1>

      {primarySchedule && (
        <p className="mt-2 text-sm text-white/85">
          {formatDateId(primarySchedule.startsAtIso)}
        </p>
      )}

      {invitation.openingPrayer && (
        <p className="mx-auto mt-6 max-w-lg text-sm leading-relaxed text-white/85">
          {invitation.openingPrayer}
        </p>
      )}

      {primarySchedule && (
        <div className="mx-auto mt-8 max-w-sm">
          <Countdown targetIso={primarySchedule.startsAtIso} />
        </div>
      )}
    </section>
  );
}
