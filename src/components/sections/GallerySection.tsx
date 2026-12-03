import type { InvitationConfig } from "@/lib/invitation";
import { getTheme } from "@/themes";
import { Lightbox } from "@/components/client/Lightbox";

interface GallerySectionProps {
  readonly invitation: InvitationConfig;
}

export function GallerySection({ invitation }: GallerySectionProps) {
  if (invitation.gallery.length === 0) return null;
  const theme = getTheme(invitation.themeId);
  const altPrefix = invitation.people.map((p) => p.nickname).join(" & ");

  return (
    <section
      id="galeri"
      className={`rounded-3xl border ${theme.accentBorder} ${theme.cardBg} p-6 shadow-sm sm:p-8`}
    >
      <div className="mb-6 text-center">
        <p className={`text-xs font-semibold tracking-[0.2em] uppercase ${theme.accentText}`}>
          Galeri
        </p>
        <h2 className={`mt-1 font-serif text-2xl font-semibold ${theme.textPrimary}`}>
          Momen Kebahagiaan
        </h2>
      </div>

      <Lightbox images={invitation.gallery} altPrefix={altPrefix} />
    </section>
  );
}
