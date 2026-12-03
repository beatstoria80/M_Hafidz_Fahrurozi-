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
      className={`scroll-mt-14 rounded-[2rem] border ${theme.accentBorder} ${theme.cardBg} px-5 py-8 text-center text-white shadow-2xl`}
    >
      <p className={`text-[11px] font-semibold tracking-[0.24em] uppercase ${theme.accentText}`}>
        {invitation.eventTitle ?? invitation.eventType}
      </p>

      <h1 className="mt-3 font-serif text-[1.9rem] leading-tight font-semibold text-white">
        {displayNames}
      </h1>

      <div className="mt-4 rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
        <p className="text-[10px] font-semibold tracking-[0.18em] uppercase text-slate-300">
          Kepada Yth. Bapak/Ibu/Saudara/i
        </p>
        <p className="mt-1 text-base font-semibold text-amber-200">
          {guestName ?? "Tamu Undangan"}
        </p>
      </div>

      {primarySchedule && (
        <p className="mt-4 inline-block rounded-full border border-amber-300/30 bg-amber-300/10 px-4 py-1 text-xs font-medium text-amber-200">
          {formatDateId(primarySchedule.startsAtIso)}
        </p>
      )}

      {invitation.openingPrayer && (
        <p className="mt-5 text-[13px] leading-relaxed text-slate-200">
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
