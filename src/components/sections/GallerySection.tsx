import type { GalleryMediaItem, InvitationConfig } from "@/lib/invitation";
import { HAFIDZ_INVITATION } from "@/lib/dummy-data";
import { getTheme } from "@/themes";
import { PokerMediaDeck } from "@/components/client/PokerMediaDeck";

interface GallerySectionProps {
  readonly invitation: InvitationConfig;
}

function resolveGalleryMedia(
  invitation: InvitationConfig
): readonly GalleryMediaItem[] {
  if (invitation.galleryMedia && invitation.galleryMedia.length > 0) {
    return invitation.galleryMedia;
  }
  const defaultMedia = HAFIDZ_INVITATION.galleryMedia ?? [];
  if (defaultMedia.length > 0 && invitation.gallery.length === 0) {
    return defaultMedia;
  }
  const photoItems: GalleryMediaItem[] = invitation.gallery.map(
    (url, index) => ({
      id: `legacy-photo-${index + 1}`,
      type: "photo",
      url,
    })
  );
  const defaultVideos = defaultMedia.filter((item) => item.type === "video");
  return [...photoItems, ...defaultVideos];
}

export function GallerySection({ invitation }: GallerySectionProps) {
  const media = resolveGalleryMedia(invitation);
  const photos = media.filter((item) => item.type === "photo");
  const videos = media.filter((item) => item.type === "video");
  if (photos.length === 0 && videos.length === 0) return null;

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

      <PokerMediaDeck photos={photos} videos={videos} altPrefix={altPrefix} />
    </section>
  );
}
