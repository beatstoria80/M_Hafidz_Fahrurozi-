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
      className={`rounded-3xl border ${theme.accentBorder} ${theme.cardBg} p-6 shadow-sm sm:p-8`}
    >
      <div className="text-center">
        <p className={`text-xs font-semibold tracking-[0.2em] uppercase ${theme.accentText}`}>
          Profil
        </p>
        <h2 className={`mt-1 font-serif text-2xl font-semibold ${theme.textPrimary}`}>
          {invitation.people.length > 1 ? "Tokoh Utama" : "Yang Berbahagia"}
        </h2>
      </div>

      <div
        className={`mt-6 grid gap-6 ${
          invitation.people.length > 1 ? "sm:grid-cols-2" : "mx-auto max-w-sm"
        }`}
      >
        {invitation.people.map((person) => (
          <article
            key={person.id}
            className="flex flex-col items-center rounded-2xl border border-black/5 bg-black/[0.02] p-5 text-center"
          >
            <div className="relative h-44 w-36 overflow-hidden rounded-2xl border border-black/10">
              <Image
                src={person.photoUrl}
                alt={person.fullName}
                fill
                unoptimized
                className="object-cover"
              />
            </div>
            <h3 className={`mt-4 font-serif text-xl font-semibold ${theme.textPrimary}`}>
              {person.fullName}
            </h3>
            <p className={`text-xs font-medium ${theme.accentText}`}>
              ({person.nickname})
            </p>
            {person.parentsNote && (
              <p className={`mt-2 text-sm leading-relaxed ${theme.textMuted}`}>
                {person.parentsNote}
              </p>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}
