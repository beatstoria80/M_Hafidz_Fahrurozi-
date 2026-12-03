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
    className: "text-emerald-300",
  },
  RAGU: {
    label: "Ragu",
    className: "text-amber-300",
  },
  TIDAK_HADIR: {
    label: "Tidak Hadir",
    className: "text-rose-300",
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
      className="scroll-mt-14 px-2 py-6"
    >
      <div className="text-center">
        <p
          className={`text-xs font-bold tracking-[0.24em] uppercase drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)] ${theme.accentText}`}
        >
          Doa & Harapan
        </p>
        <h2
          className={`mt-1 font-serif text-2xl font-semibold drop-shadow-[0_2px_12px_rgba(0,0,0,0.9)] ${theme.textPrimary}`}
        >
          Ucapan ({summary.counts.total})
        </h2>
      </div>

      <div className="mt-4 divide-y divide-white/10">
        {summary.items.length === 0 ? (
          <p className="py-4 text-center text-sm font-medium text-white/80 drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)]">
            Belum ada ucapan. Kirim doa untuk ananda.
          </p>
        ) : (
          summary.items.map((item) => {
            const badge = STATUS_BADGE[item.status];
            return (
              <article key={item.id} className="py-3.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-serif text-base font-medium text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)]">
                    {item.name}
                  </p>
                  <span
                    className={`text-xs font-bold drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)] ${badge.className}`}
                  >
                    {badge.label}
                  </span>
                </div>
                {item.message && (
                  <p className="mt-1.5 text-sm leading-relaxed text-white/90 drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)]">
                    {item.message}
                  </p>
                )}
                <p className="mt-1 text-[11px] text-white/65 drop-shadow">
                  {formatCreatedAt(item.createdAt)}
                </p>
              </article>
            );
          })
        )}
      </div>

      {summary.totalPages > 1 && (
        <div className="mt-4 flex items-center justify-between gap-2 text-xs font-medium text-white drop-shadow">
          {summary.page > 1 ? (
            <Link
              href={buildPageHref(resolvedBasePath, summary.page - 1, guestName)}
              className="inline-flex min-h-[44px] items-center rounded-full bg-black/25 px-4 py-2 backdrop-blur-sm hover:bg-black/40"
            >
              Sebelumnya
            </Link>
          ) : (
            <span />
          )}
          <span className="text-white/80">
            {summary.page} / {summary.totalPages}
          </span>
          {summary.page < summary.totalPages ? (
            <Link
              href={buildPageHref(resolvedBasePath, summary.page + 1, guestName)}
              className="inline-flex min-h-[44px] items-center rounded-full bg-black/25 px-4 py-2 backdrop-blur-sm hover:bg-black/40"
            >
              Berikutnya
            </Link>
          ) : (
            <span />
          )}
        </div>
      )}

      {invitation.closingNote && (
        <p className="mt-6 text-center text-xs font-medium text-white/80 drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)]">
          {invitation.closingNote}
        </p>
      )}
    </section>
  );
}
