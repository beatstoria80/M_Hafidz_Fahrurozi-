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
      className="-mt-3 scroll-mt-12 px-2 pt-1 pb-5"
    >
      <div className="mb-3 text-center">
        <p
          className={`text-xs font-bold tracking-[0.24em] uppercase drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)] ${theme.accentText}`}
        >
          Galeri
        </p>
        <h2
          className={`mt-1 font-serif text-2xl font-semibold drop-shadow-[0_2px_12px_rgba(0,0,0,0.9)] ${theme.textPrimary}`}
        >
          Momen Seru
        </h2>
      </div>

      <Lightbox images={invitation.gallery} altPrefix={altPrefix} />
    </section>
  );
}
