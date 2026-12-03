import Image from "next/image";
import type { InvitationConfig } from "@/lib/invitation";
import { getTheme } from "@/themes";

interface ProfileSectionProps {
  readonly invitation: InvitationConfig;
}

export function ProfileSection({ invitation }: ProfileSectionProps) {
  const theme = getTheme(invitation.themeId);

  return (
    <section
      id="profil"
      className={`scroll-mt-14 rounded-[2rem] border ${theme.accentBorder} ${theme.cardBg} p-5 shadow-xl`}
    >
      <div className="text-center">
        <p className={`text-[11px] font-semibold tracking-[0.2em] uppercase ${theme.accentText}`}>
          Profil
        </p>
        <h2 className={`mt-1 font-serif text-2xl font-semibold ${theme.textPrimary}`}>
          {invitation.people.length > 1 ? "Tokoh Utama" : "Ananda Tercinta"}
        </h2>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4">
        {invitation.people.map((person) => (
          <article
            key={person.id}
            className="flex flex-col items-center rounded-3xl border border-white/10 bg-white/5 p-5 text-center"
          >
            <div className="relative aspect-[4/5] w-40 overflow-hidden rounded-t-full rounded-b-3xl border-2 border-amber-300/60 shadow-[0_0_24px_rgba(251,191,36,0.18)]">
              <Image
                src={person.photoUrl}
                alt={person.fullName}
                fill
                unoptimized
                className="object-cover"
              />
            </div>
            <h3 className={`mt-4 font-serif text-xl leading-snug font-semibold ${theme.textPrimary}`}>
              {person.fullName}
            </h3>
            <span className="mt-1.5 inline-block rounded-full border border-amber-300/30 bg-amber-300/15 px-3 py-0.5 text-xs font-semibold text-amber-200">
              {person.nickname}
            </span>
            {person.parentsNote && (
              <p className={`mt-2.5 text-sm leading-relaxed ${theme.textMuted}`}>
                {person.parentsNote}
              </p>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}
