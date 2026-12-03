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
      className="scroll-mt-14 px-2 py-6 text-center"
    >
      <p
        className={`text-xs font-bold tracking-[0.24em] uppercase drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)] ${theme.accentText}`}
      >
        Profil
      </p>

      <div className="mt-4 grid grid-cols-1 gap-6">
        {invitation.people.map((person) => (
          <article
            key={person.id}
            className="flex flex-col items-center text-center"
          >
            <div className="relative aspect-square w-36 overflow-hidden rounded-full drop-shadow-[0_6px_22px_rgba(168,85,247,0.4)]">
              <Image
                src={person.photoUrl}
                alt={person.fullName}
                fill
                unoptimized
                className="object-cover"
              />
            </div>
            <h2
              className={`mt-4 font-serif text-2xl leading-snug font-semibold drop-shadow-[0_2px_12px_rgba(0,0,0,0.9)] ${theme.textPrimary}`}
            >
              {person.fullName}
            </h2>
            <p className="mt-1 font-serif text-sm font-medium tracking-wider text-amber-200 drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)]">
              {person.nickname}
            </p>
            {person.parentsNote && (
              <p className="mt-1.5 text-sm font-medium text-white/85 drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)]">
                {person.parentsNote}
              </p>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}
