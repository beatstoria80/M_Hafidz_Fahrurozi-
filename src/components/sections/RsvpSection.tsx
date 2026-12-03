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
      className="scroll-mt-14 px-2 py-6"
    >
      <div className="text-center">
        <p
          className={`text-xs font-bold tracking-[0.24em] uppercase drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)] ${theme.accentText}`}
        >
          RSVP
        </p>
        <h2
          className={`mt-1 font-serif text-2xl font-semibold drop-shadow-[0_2px_12px_rgba(0,0,0,0.9)] ${theme.textPrimary}`}
        >
          Konfirmasi Hadir
        </h2>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-2 text-center">
        <div className="py-1">
          <p className="font-serif text-2xl font-semibold text-emerald-300 tabular-nums drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)]">
            {summary.counts.hadir}
          </p>
          <p className="text-[11px] font-bold tracking-wider uppercase text-white/85 drop-shadow">
            Hadir
          </p>
        </div>
        <div className="py-1">
          <p className="font-serif text-2xl font-semibold text-amber-300 tabular-nums drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)]">
            {summary.counts.ragu}
          </p>
          <p className="text-[11px] font-bold tracking-wider uppercase text-white/85 drop-shadow">
            Ragu
          </p>
        </div>
        <div className="py-1">
          <p className="font-serif text-2xl font-semibold text-rose-300 tabular-nums drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)]">
            {summary.counts.tidakHadir}
          </p>
          <p className="text-[11px] font-bold tracking-wider uppercase text-white/85 drop-shadow">
            Berhalangan
          </p>
        </div>
      </div>

      <div className="mt-5">
        <RsvpForm
          slug={invitation.slug}
          defaultName={guestName}
          themeId={invitation.themeId}
        />
      </div>
    </section>
  );
}
