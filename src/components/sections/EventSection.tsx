import type { InvitationConfig } from "@/lib/invitation";
import { getTheme } from "@/themes";
import { AstronautVideo } from "@/components/client/AstronautVideo";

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
      className="relative scroll-mt-14 overflow-visible px-1 py-6"
    >
      <AstronautVideo className="pointer-events-none absolute -top-2 -bottom-2 -left-4 w-[70%] sm:-left-3 sm:w-[68%]" />

      <div className="relative z-10 ml-auto flex w-[58%] flex-col items-end text-right sm:w-[56%]">
        <p
          className={`text-xs font-bold tracking-[0.22em] uppercase drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)] ${theme.accentText}`}
        >
          Acara
        </p>

        <div className="mt-3 flex w-full flex-col gap-5">
          {invitation.schedules.map((schedule) => (
            <article
              key={`${schedule.title}-${schedule.startsAtIso}`}
              className="flex flex-col items-end space-y-1.5 text-right"
            >
              <h2
                className={`font-serif text-xl leading-tight font-semibold drop-shadow-[0_2px_12px_rgba(0,0,0,0.95)] sm:text-2xl ${theme.textPrimary}`}
              >
                {schedule.title}
              </h2>
              <p className="font-serif text-sm font-medium text-amber-200 drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)] sm:text-base">
                {formatScheduleDate(schedule.startsAtIso)}
              </p>
              <p className="text-xs font-semibold text-white/95 drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)] sm:text-sm">
                {schedule.timeLabel}
              </p>
              <div className="pt-1">
                <p
                  className={`text-xs font-bold drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)] sm:text-sm ${theme.textPrimary}`}
                >
                  {schedule.venueName}
                </p>
                <p className="mt-0.5 text-xs font-medium text-white/85 drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]">
                  {schedule.address}
                </p>
              </div>

              <a
                href={schedule.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={`mt-2 inline-flex min-h-[42px] items-center justify-center gap-2 rounded-full ${theme.accentBg} px-5 py-2 text-xs font-bold shadow-lg transition active:scale-[0.98] hover:opacity-95`}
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
      </div>
    </section>
  );
}
