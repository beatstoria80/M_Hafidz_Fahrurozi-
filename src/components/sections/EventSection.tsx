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
      className={`rounded-3xl border ${theme.accentBorder} ${theme.cardBg} p-6 shadow-sm sm:p-8`}
    >
      <div className="text-center">
        <p className={`text-xs font-semibold tracking-[0.2em] uppercase ${theme.accentText}`}>
          Rangkaian Acara
        </p>
        <h2 className={`mt-1 font-serif text-2xl font-semibold ${theme.textPrimary}`}>
          Waktu & Lokasi
        </h2>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {invitation.schedules.map((schedule) => (
          <article
            key={`${schedule.title}-${schedule.startsAtIso}`}
            className="flex flex-col justify-between rounded-2xl border border-black/10 bg-black/[0.02] p-5"
          >
            <div className="space-y-2">
              <h3 className={`font-serif text-lg font-semibold ${theme.textPrimary}`}>
                {schedule.title}
              </h3>
              <p className={`text-sm font-medium ${theme.accentText}`}>
                {formatScheduleDate(schedule.startsAtIso)}
              </p>
              <p className={`text-sm ${theme.textMuted}`}>
                Pukul: {schedule.timeLabel}
              </p>
              <div className="pt-2">
                <p className={`text-sm font-semibold ${theme.textPrimary}`}>
                  {schedule.venueName}
                </p>
                <p className={`mt-0.5 text-xs leading-relaxed ${theme.textMuted}`}>
                  {schedule.address}
                </p>
              </div>
            </div>

            <a
              href={schedule.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`mt-4 inline-flex w-full items-center justify-center rounded-full ${theme.accentBg} px-4 py-2.5 text-xs font-semibold text-white transition hover:opacity-90`}
            >
              Buka Google Maps
            </a>
          </article>
        ))}
      </div>
    </section>
  );
}
