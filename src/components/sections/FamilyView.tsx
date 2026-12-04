import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { HAFIDZ_INVITATION } from "@/lib/dummy-data";
import { parseGuestName } from "@/lib/guest";
import { getInvitation } from "@/lib/invitation-repo";
import { BottomNav } from "@/components/client/BottomNav";
import { Lightbox } from "@/components/client/Lightbox";

interface FamilyViewProps {
  readonly slug: string;
  readonly to?: string | string[];
  readonly basePath: string;
}

function buildReturnHomeHref(basePath: string, guestName: string | null): string {
  const params = new URLSearchParams();
  params.set("open", "1");
  if (guestName) params.set("to", guestName);
  return `${basePath}?${params.toString()}#home`;
}

export async function FamilyView({ slug, to, basePath }: FamilyViewProps) {
  const inv = await getInvitation(slug);
  if (!inv) notFound();

  const guestName = parseGuestName(to);
  const family = inv.family ?? HAFIDZ_INVITATION.family;
  if (!family) notFound();

  const normalizedBase = basePath === "/" ? "" : basePath;
  const backHref = buildReturnHomeHref(basePath, guestName);
  const albumImages = family.album.map((item) => item.src);
  const albumCaptions = family.album.map((item) => item.caption);

  return (
    <>
      {/* Space rocket backdrop matching the main invitation */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-y-0 left-1/2 z-0 w-full max-w-[430px] -translate-x-1/2 overflow-hidden bg-[#0a0823] bg-cover bg-center"
        style={{ backgroundImage: "url('/images/space-bg.png')" }}
      >
        <video
          src="/animasi_rocket.mp4"
          poster="/images/space-bg.png"
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
          disablePictureInPicture
          className="h-full w-full object-cover opacity-100"
        />
        <div className="pointer-events-none absolute inset-0 bg-black/25" />
      </div>

      <div className="relative z-10 mx-auto min-h-dvh w-full max-w-[430px] overflow-x-hidden pt-[max(1.25rem,env(safe-area-inset-top))] pb-[calc(5.5rem+env(safe-area-inset-bottom))]">
        <header className="flex items-center justify-between px-4 pb-2">
          <Link
            href={backHref}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-white/20 bg-black/30 px-3.5 py-1.5 text-xs font-semibold text-amber-200 backdrop-blur-sm transition hover:bg-black/45 active:scale-95"
          >
            <span aria-hidden="true">←</span>
            <span>Undangan</span>
          </Link>
          <span className="rounded-full border border-amber-300/50 bg-black/25 px-3 py-1 text-[10px] font-bold tracking-[0.18em] uppercase text-amber-300 backdrop-blur-sm">
            Space Crew
          </span>
        </header>

        <main className="flex flex-col gap-7 px-4 py-3 text-white">
          {/* Biography Header */}
          <section className="text-center">
            <div className="flex justify-center">
              <p className="animate-stroke-badge inline-block rounded-xl border-2 border-amber-300/90 bg-transparent px-4 py-1.5 font-serif text-sm font-bold tracking-[0.2em] uppercase text-amber-300 drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)] sm:text-base">
                Family Biography
              </p>
            </div>

            <h1 className="animate-hero-title mt-4 font-serif text-[clamp(1.5rem,5.8vw,2rem)] leading-tight font-bold text-balance text-white drop-shadow-[0_3px_14px_rgba(0,0,0,0.9)]">
              {family.headline}
            </h1>

            <div className="animate-float-gentle relative mx-auto -mt-6 aspect-square w-[265px] sm:w-[295px]">
              <Image
                src="/Keluarga%20Ceria%20di%20Latar%20Hijau.png"
                alt={family.headline}
                fill
                priority
                unoptimized
                className="object-contain object-bottom drop-shadow-[0_10px_28px_rgba(56,189,248,0.28)] [mask-image:linear-gradient(to_bottom,black_84%,transparent_100%)]"
              />
            </div>

            <p className="mx-auto mt-3 max-w-[36ch] text-xs leading-relaxed font-medium text-white/90 drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)] sm:text-sm">
              {family.biography}
            </p>
          </section>

          {/* Family Crew Roster (Ayah, Ibu, Kakak, Kakek, Nenek) */}
          <section aria-labelledby="family-crew-heading">
            <div className="mb-3.5 text-center">
              <p className="text-xs font-bold tracking-[0.22em] uppercase text-amber-300 drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]">
                Astronauts Crew
              </p>
              <h2
                id="family-crew-heading"
                className="mt-1 font-serif text-2xl font-semibold text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.9)]"
              >
                Data Keluarga
              </h2>
            </div>

            <ul className="space-y-3">
              {family.members.map((member) => {
                const fallbackMember = HAFIDZ_INVITATION.family?.members.find(
                  (m) => m.id === member.id
                );
                const photoUrl = member.photoUrl ?? fallbackMember?.photoUrl;
                const isGroupPhoto = member.id === "kakek-nenek";

                if (isGroupPhoto && photoUrl) {
                  return (
                    <li
                      key={member.id}
                      className="overflow-hidden rounded-2xl border border-amber-300/40 bg-black/25 p-3 backdrop-blur-sm shadow-[0_0_16px_rgba(251,191,36,0.12)]"
                    >
                      <div className="relative aspect-[3/4] w-full overflow-hidden rounded-xl border border-amber-300/50 bg-indigo-950/60 shadow-[0_0_14px_rgba(251,191,36,0.22)]">
                        <Image
                          src={photoUrl}
                          alt={member.name}
                          fill
                          unoptimized
                          className="object-cover object-center"
                        />
                      </div>
                      <div className="mt-3 text-center">
                        <div className="inline-flex flex-wrap items-center justify-center gap-2">
                          <span className="text-[10px] font-bold tracking-[0.16em] uppercase text-amber-300">
                            {member.role}
                          </span>
                          <span className="rounded-full border border-sky-300/35 bg-sky-400/10 px-2 py-0.5 text-[10px] font-semibold text-sky-200">
                            {member.callsign}
                          </span>
                        </div>
                        <p className="mt-1 font-serif text-base font-semibold text-white drop-shadow sm:text-lg">
                          {member.name}
                        </p>
                        {member.note && (
                          <p className="mt-0.5 text-xs leading-snug text-white/75">
                            {member.note}
                          </p>
                        )}
                      </div>
                    </li>
                  );
                }

                return (
                  <li
                    key={member.id}
                    className="flex items-center gap-3.5 rounded-2xl border border-amber-300/40 bg-black/25 p-3 backdrop-blur-sm shadow-[0_0_16px_rgba(251,191,36,0.12)]"
                  >
                    {photoUrl ? (
                      <div className="relative aspect-[4/5] w-20 shrink-0 overflow-hidden rounded-xl border border-amber-300/50 bg-indigo-950/60 shadow-[0_0_14px_rgba(251,191,36,0.22)] sm:w-24">
                        <Image
                          src={photoUrl}
                          alt={member.name}
                          fill
                          unoptimized
                          className="object-cover object-top"
                        />
                      </div>
                    ) : (
                      <div
                        aria-hidden="true"
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-sky-300/50 bg-indigo-950/75 text-amber-300 shadow-[0_0_12px_rgba(56,189,248,0.25)]"
                      >
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className="h-5 w-5"
                        >
                          <circle cx="12" cy="10.5" r="6" />
                          <rect x="8" y="8" width="8" height="4.5" rx="2.2" />
                          <path d="M6.5 20c1.4-2 3.3-3 5.5-3s4.1 1 5.5 3" />
                        </svg>
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[10px] font-bold tracking-[0.16em] uppercase text-amber-300">
                          {member.role}
                        </span>
                        <span className="rounded-full border border-sky-300/35 bg-sky-400/10 px-2 py-0.5 text-[10px] font-semibold text-sky-200">
                          {member.callsign}
                        </span>
                      </div>
                      <p className="mt-0.5 font-serif text-base font-semibold text-white drop-shadow sm:text-lg">
                        {member.name}
                      </p>
                      {member.note && (
                        <p className="mt-0.5 text-xs leading-snug text-white/75">
                          {member.note}
                        </p>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>

          {/* Family Photo Album */}
          {albumImages.length > 0 && (
            <section aria-labelledby="family-album-heading">
              <div className="mb-3.5 text-center">
                <p className="text-xs font-bold tracking-[0.22em] uppercase text-amber-300 drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]">
                  Space Memories
                </p>
                <h2
                  id="family-album-heading"
                  className="mt-1 font-serif text-2xl font-semibold text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.9)]"
                >
                  Photo Album Keluarga
                </h2>
              </div>

              <Lightbox
                images={albumImages}
                altPrefix={family.headline}
                captions={albumCaptions}
              />
            </section>
          )}
        </main>

        <BottomNav
          basePath={normalizedBase || "/"}
          guestName={guestName}
        />
      </div>
    </>
  );
}
