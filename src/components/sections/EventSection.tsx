import type { InvitationConfig } from "@/lib/invitation";
import { getTheme } from "@/themes";

interface EventSectionProps {
  readonly invitation: InvitationConfig;
}

function formatScheduleDate(iso: string): string {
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

export function EventSection({ invitation }: EventSectionProps) {
  const theme = getTheme(invitation.themeId);

  return (
    <section
      id="acara"
      className="scroll-mt-14 px-2 py-6 text-center"
    >
      <p
        className={`text-xs font-bold tracking-[0.24em] uppercase drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)] ${theme.accentText}`}
      >
        Acara
      </p>

      <div className="mt-4 grid grid-cols-1 gap-6">
        {invitation.schedules.map((schedule) => (
          <article
            key={`${schedule.title}-${schedule.startsAtIso}`}
            className="flex flex-col items-center space-y-2 text-center"
          >
            <h2
              className={`font-serif text-2xl font-semibold drop-shadow-[0_2px_12px_rgba(0,0,0,0.9)] ${theme.textPrimary}`}
            >
              {schedule.title}
            </h2>
            <p className="font-serif text-base font-medium text-amber-200 drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)]">
              {formatScheduleDate(schedule.startsAtIso)}
            </p>
            <p className="text-sm font-semibold text-white/90 drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)]">
              {schedule.timeLabel}
            </p>
            <div className="pt-1">
              <p
                className={`text-sm font-bold drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)] ${theme.textPrimary}`}
              >
                {schedule.venueName}
              </p>
              <p className="mt-0.5 text-xs font-medium text-white/80 drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)]">
                {schedule.address}
              </p>
            </div>

            <a
              href={schedule.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`mt-3 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full ${theme.accentBg} px-6 py-2.5 text-xs font-bold shadow-lg transition active:scale-[0.98] hover:opacity-95`}
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="h-4 w-4"
              >
                <path d="M12 21s-6-5.7-6-10a6 6 0 1 1 12 0c0 4.3-6 10-6 10z" />
                <circle cx="12" cy="11" r="2.2" />
              </svg>
              <span>Buka Peta</span>
            </a>
          </article>
        ))}
      </div>
    </section>
  );
}
