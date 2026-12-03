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
      className={`scroll-mt-4 rounded-[2rem] border ${theme.accentBorder} ${theme.cardBg} p-5 shadow-sm`}
    >
      <div className="text-center">
        <p className={`text-[11px] font-semibold tracking-[0.2em] uppercase ${theme.accentText}`}>
          Rangkaian Acara
        </p>
        <h2 className={`mt-1 font-serif text-2xl font-semibold ${theme.textPrimary}`}>
          Waktu & Lokasi
        </h2>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4">
        {invitation.schedules.map((schedule) => (
          <article
            key={`${schedule.title}-${schedule.startsAtIso}`}
            className="flex flex-col justify-between rounded-3xl border border-black/10 bg-black/[0.02] p-5"
          >
            <div className="space-y-2 text-center">
              <h3 className={`font-serif text-lg font-semibold ${theme.textPrimary}`}>
                {schedule.title}
              </h3>
              <p className={`text-sm font-semibold ${theme.accentText}`}>
                {formatScheduleDate(schedule.startsAtIso)}
              </p>
              <p className={`text-xs font-medium ${theme.textMuted}`}>
                Pukul: {schedule.timeLabel}
              </p>
              <div className="pt-2">
                <p className={`text-sm font-semibold ${theme.textPrimary}`}>
                  {schedule.venueName}
                </p>
                <p className={`mt-1 text-xs leading-relaxed ${theme.textMuted}`}>
                  {schedule.address}
                </p>
              </div>
            </div>

            <a
              href={schedule.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`mt-4 inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full ${theme.accentBg} px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition active:scale-[0.98] hover:opacity-95`}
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
              <span>Buka Google Maps</span>
            </a>
          </article>
        ))}
      </div>
    </section>
  );
}
