import type { InvitationConfig } from "@/lib/invitation";
import { getTheme } from "@/themes";
import { AstronautVideo } from "@/components/client/AstronautVideo";
import { MapsModalButton } from "@/components/client/MapsModalButton";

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
      className="relative flex min-h-[330px] scroll-mt-12 items-center overflow-visible px-1 pt-4 pb-2 sm:min-h-[360px]"
    >
      <AstronautVideo className="pointer-events-none absolute -top-6 -bottom-6 left-1 w-[74%] scale-[1.08] sm:left-3 sm:w-[72%]" />

      <div className="relative z-10 ml-auto flex w-[56%] flex-col items-end text-right sm:w-[55%]">
        <p
          className={`text-xs font-bold tracking-[0.22em] uppercase drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)] ${theme.accentText}`}
        >
          Acara
        </p>

        <div className="mt-2.5 flex w-full flex-col gap-5">
          {invitation.schedules.map((schedule) => (
            <article
              key={`${schedule.title}-${schedule.startsAtIso}`}
              className="flex flex-col items-end space-y-2.5 text-right"
            >
              <h2
                className={`font-serif text-xl leading-tight font-semibold drop-shadow-[0_2px_12px_rgba(0,0,0,0.95)] sm:text-2xl ${theme.textPrimary}`}
              >
                {schedule.title}
              </h2>

              <div className="space-y-0.5">
                <p className="text-[10px] font-bold tracking-[0.16em] uppercase text-amber-300 drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]">
                  Hari / Tanggal
                </p>
                <p className="font-serif text-sm font-medium text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)] sm:text-base">
                  {formatScheduleDate(schedule.startsAtIso)}
                </p>
              </div>

              <div className="space-y-0.5">
                <p className="text-[10px] font-bold tracking-[0.16em] uppercase text-amber-300 drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]">
                  Waktu
                </p>
                <p className="text-xs font-semibold text-white/95 drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)] sm:text-sm">
                  {schedule.timeLabel}
                </p>
              </div>

              <div className="space-y-0.5">
                <p className="text-[10px] font-bold tracking-[0.16em] uppercase text-amber-300 drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]">
                  Tempat
                </p>
                <p className="text-xs leading-snug font-medium text-white/90 drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)] sm:text-sm">
                  {schedule.address}
                </p>
              </div>

              <MapsModalButton
                mapsUrl={schedule.mapsUrl}
                mapsEmbedUrl={schedule.mapsEmbedUrl}
                address={schedule.address}
                accentClassName={theme.accentBg}
              />
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
