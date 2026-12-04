import type { InvitationConfig } from "@/lib/invitation";
import type { RsvpSummary } from "@/lib/invitation-repo";
import { getTheme } from "@/themes";
import { RsvpForm, type WishDisplayItem } from "@/components/client/RsvpForm";

interface RsvpSectionProps {
  readonly invitation: InvitationConfig;
  readonly guestName: string | null;
  readonly summary: RsvpSummary;
  readonly basePath?: string;
}

function buildPageHref(
  basePath: string,
  page: number,
  guestName: string | null
): string {
  const params = new URLSearchParams();
  if (guestName) params.set("to", guestName);
  params.set("wishesPage", String(page));
  return `${basePath}?${params.toString()}#rsvp`;
}

export function RsvpSection({
  invitation,
  guestName,
  summary,
  basePath,
}: RsvpSectionProps) {
  const theme = getTheme(invitation.themeId);
  const resolvedBasePath = basePath ?? `/${invitation.slug}`;

  const initialWishes: readonly WishDisplayItem[] = summary.items.map((item) => ({
    id: item.id,
    name: item.name,
    message: item.message,
    createdAtIso: item.createdAt.toISOString(),
  }));

  const prevHref =
    summary.page > 1
      ? buildPageHref(resolvedBasePath, summary.page - 1, guestName)
      : null;
  const nextHref =
    summary.page < summary.totalPages
      ? buildPageHref(resolvedBasePath, summary.page + 1, guestName)
      : null;

  return (
    <section
      id="rsvp"
      className="scroll-mt-12 px-2 py-6"
    >
      <div className="text-center">
        <div className="inline-flex items-center gap-1.5 text-xs font-bold tracking-[0.24em] uppercase drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)]">
          <span className={theme.accentText}>Ucapan & Doa</span>
        </div>
        <h2
          className={`mt-1 font-serif text-2xl font-semibold drop-shadow-[0_2px_12px_rgba(0,0,0,0.9)] ${theme.textPrimary}`}
        >
          Ucapan Selamat
        </h2>
        <p className="mt-1 text-xs font-medium text-white/80 drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)]">
          Kirimkan doa terbaik untuk perjalanan baru Hafidz
        </p>
      </div>

      <div className="mt-5">
        <RsvpForm
          slug={invitation.slug}
          defaultName={guestName}
          themeId={invitation.themeId}
          initialWishes={initialWishes}
          totalServerCount={summary.counts.total}
          page={summary.page}
          totalPages={summary.totalPages}
          prevHref={prevHref}
          nextHref={nextHref}
          whatsappGroupUrl={invitation.whatsappGroupUrl ?? null}
          wishReplies={invitation.wishReplies ?? {}}
          closingNote={invitation.closingNote}
        />
      </div>
    </section>
  );
}
