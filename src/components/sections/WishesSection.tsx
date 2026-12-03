import Link from "next/link";
import type { InvitationConfig } from "@/lib/invitation";
import type { RsvpStatus, RsvpSummary } from "@/lib/invitation-repo";
import { getTheme } from "@/themes";

interface WishesSectionProps {
  readonly invitation: InvitationConfig;
  readonly summary: RsvpSummary;
  readonly guestName: string | null;
}

const STATUS_BADGE: Record<RsvpStatus, { readonly label: string; readonly className: string }> = {
  HADIR: {
    label: "Hadir",
    className: "bg-emerald-100 text-emerald-800",
  },
  RAGU: {
    label: "Ragu",
    className: "bg-amber-100 text-amber-800",
  },
  TIDAK_HADIR: {
    label: "Tidak Hadir",
    className: "bg-rose-100 text-rose-800",
  },
};

function formatCreatedAt(date: Date): string {
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(date);
}

function buildPageHref(slug: string, page: number, guestName: string | null): string {
  const params = new URLSearchParams();
  if (guestName) params.set("to", guestName);
  params.set("wishesPage", String(page));
  return `/${slug}?${params.toString()}#ucapan`;
}

export function WishesSection({
  invitation,
  summary,
  guestName,
}: WishesSectionProps) {
  const theme = getTheme(invitation.themeId);

  return (
    <section
      id="ucapan"
      className={`rounded-3xl border ${theme.accentBorder} ${theme.cardBg} p-6 shadow-sm sm:p-8`}
    >
      <div className="text-center">
        <p className={`text-xs font-semibold tracking-[0.2em] uppercase ${theme.accentText}`}>
          Doa & Harapan
        </p>
        <h2 className={`mt-1 font-serif text-2xl font-semibold ${theme.textPrimary}`}>
          Ucapan Tamu ({summary.counts.total})
        </h2>
      </div>

      <div className="mt-6 space-y-3">
        {summary.items.length === 0 ? (
          <p className={`text-center text-sm ${theme.textMuted}`}>
            Belum ada ucapan. Jadilah yang pertama mengirimkan doa.
          </p>
        ) : (
          summary.items.map((item) => {
            const badge = STATUS_BADGE[item.status];
            return (
              <article
                key={item.id}
                className="rounded-2xl border border-black/10 bg-black/[0.02] p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className={`text-sm font-semibold ${theme.textPrimary}`}>
                    {item.name}
                  </p>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${badge.className}`}
                  >
                    {badge.label}
                  </span>
                </div>
                {item.message && (
                  <p className={`mt-2 text-sm leading-relaxed ${theme.textMuted}`}>
                    {item.message}
                  </p>
                )}
                <p className={`mt-2 text-[11px] opacity-70 ${theme.textMuted}`}>
                  {formatCreatedAt(item.createdAt)}
                </p>
              </article>
            );
          })
        )}
      </div>

      {summary.totalPages > 1 && (
        <div className="mt-5 flex items-center justify-between text-xs font-medium">
          {summary.page > 1 ? (
            <Link
              href={buildPageHref(invitation.slug, summary.page - 1, guestName)}
              className="rounded-full border border-black/15 px-4 py-1.5 hover:bg-black/5"
            >
              Sebelumnya
            </Link>
          ) : (
            <span />
          )}
          <span className={theme.textMuted}>
            Halaman {summary.page} / {summary.totalPages}
          </span>
          {summary.page < summary.totalPages ? (
            <Link
              href={buildPageHref(invitation.slug, summary.page + 1, guestName)}
              className="rounded-full border border-black/15 px-4 py-1.5 hover:bg-black/5"
            >
              Berikutnya
            </Link>
          ) : (
            <span />
          )}
        </div>
      )}

      {invitation.closingNote && (
        <div className="mt-8 border-t border-black/10 pt-6 text-center">
          <p className={`text-sm leading-relaxed ${theme.textMuted}`}>
            {invitation.closingNote}
          </p>
        </div>
      )}
    </section>
  );
}
