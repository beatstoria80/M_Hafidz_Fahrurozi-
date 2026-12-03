import Link from "next/link";
import type { InvitationConfig } from "@/lib/invitation";
import type { RsvpStatus, RsvpSummary } from "@/lib/invitation-repo";
import { getTheme } from "@/themes";

interface WishesSectionProps {
  readonly invitation: InvitationConfig;
  readonly summary: RsvpSummary;
  readonly guestName: string | null;
  readonly basePath?: string;
}

const STATUS_BADGE: Record<RsvpStatus, { readonly label: string; readonly className: string }> = {
  HADIR: {
    label: "Hadir",
    className: "border border-emerald-400/30 bg-emerald-500/15 text-emerald-200",
  },
  RAGU: {
    label: "Ragu",
    className: "border border-amber-400/30 bg-amber-500/15 text-amber-200",
  },
  TIDAK_HADIR: {
    label: "Tidak Hadir",
    className: "border border-rose-400/30 bg-rose-500/15 text-rose-200",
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

function buildPageHref(basePath: string, page: number, guestName: string | null): string {
  const params = new URLSearchParams();
  if (guestName) params.set("to", guestName);
  params.set("wishesPage", String(page));
  return `${basePath}?${params.toString()}#ucapan`;
}

export function WishesSection({
  invitation,
  summary,
  guestName,
  basePath,
}: WishesSectionProps) {
  const theme = getTheme(invitation.themeId);
  const resolvedBasePath = basePath ?? `/${invitation.slug}`;

  return (
    <section
      id="ucapan"
      className={`scroll-mt-14 rounded-[2rem] border ${theme.accentBorder} ${theme.cardBg} p-5 shadow-xl`}
    >
      <div className="text-center">
        <p className={`text-[11px] font-semibold tracking-[0.2em] uppercase ${theme.accentText}`}>
          Doa & Harapan
        </p>
        <h2 className={`mt-1 font-serif text-2xl font-semibold ${theme.textPrimary}`}>
          Ucapan Tamu ({summary.counts.total})
        </h2>
      </div>

      <div className="mt-5 space-y-3">
        {summary.items.length === 0 ? (
          <p className={`rounded-2xl border border-dashed border-white/15 bg-white/5 p-5 text-center text-sm ${theme.textMuted}`}>
            Belum ada ucapan. Jadilah yang pertama mengirimkan doa untuk ananda.
          </p>
        ) : (
          summary.items.map((item) => {
            const badge = STATUS_BADGE[item.status];
            return (
              <article
                key={item.id}
                className="rounded-2xl border border-white/10 bg-white/5 p-4"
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
        <div className="mt-5 flex items-center justify-between gap-2 text-xs font-medium text-white">
          {summary.page > 1 ? (
            <Link
              href={buildPageHref(resolvedBasePath, summary.page - 1, guestName)}
              className="inline-flex min-h-[44px] items-center rounded-full border border-white/20 px-4 py-2 hover:bg-white/10"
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
              href={buildPageHref(resolvedBasePath, summary.page + 1, guestName)}
              className="inline-flex min-h-[44px] items-center rounded-full border border-white/20 px-4 py-2 hover:bg-white/10"
            >
              Berikutnya
            </Link>
          ) : (
            <span />
          )}
        </div>
      )}

      {invitation.closingNote && (
        <div className="mt-7 border-t border-white/15 pt-5 text-center">
          <p className={`text-xs leading-relaxed ${theme.textMuted}`}>
            {invitation.closingNote}
          </p>
        </div>
      )}
    </section>
  );
}
