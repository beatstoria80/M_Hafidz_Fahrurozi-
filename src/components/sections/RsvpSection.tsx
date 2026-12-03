import type { InvitationConfig } from "@/lib/invitation";
import type { RsvpSummary } from "@/lib/invitation-repo";
import { getTheme } from "@/themes";
import { RsvpForm } from "@/components/client/RsvpForm";

interface RsvpSectionProps {
  readonly invitation: InvitationConfig;
  readonly guestName: string | null;
  readonly summary: RsvpSummary;
}

export function RsvpSection({
  invitation,
  guestName,
  summary,
}: RsvpSectionProps) {
  const theme = getTheme(invitation.themeId);

  return (
    <section
      id="rsvp"
      className={`rounded-3xl border ${theme.accentBorder} ${theme.cardBg} p-6 shadow-sm sm:p-8`}
    >
      <div className="text-center">
        <p className={`text-xs font-semibold tracking-[0.2em] uppercase ${theme.accentText}`}>
          RSVP
        </p>
        <h2 className={`mt-1 font-serif text-2xl font-semibold ${theme.textPrimary}`}>
          Konfirmasi Kehadiran
        </h2>
      </div>

      <div className="mt-5 grid grid-cols-3 gap-2 text-center">
        <div className={`rounded-2xl ${theme.badgeBg} p-3`}>
          <p className="text-lg font-bold text-emerald-800 tabular-nums">
            {summary.counts.hadir}
          </p>
          <p className="text-[11px] font-medium text-stone-700">Hadir</p>
        </div>
        <div className={`rounded-2xl ${theme.badgeBg} p-3`}>
          <p className="text-lg font-bold text-amber-800 tabular-nums">
            {summary.counts.ragu}
          </p>
          <p className="text-[11px] font-medium text-stone-700">Ragu</p>
        </div>
        <div className={`rounded-2xl ${theme.badgeBg} p-3`}>
          <p className="text-lg font-bold text-rose-800 tabular-nums">
            {summary.counts.tidakHadir}
          </p>
          <p className="text-[11px] font-medium text-stone-700">Tidak Hadir</p>
        </div>
      </div>

      <div className="mt-6">
        <RsvpForm
          slug={invitation.slug}
          defaultName={guestName}
          themeId={invitation.themeId}
        />
      </div>
    </section>
  );
}
