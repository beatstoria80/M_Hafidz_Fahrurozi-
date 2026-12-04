import { notFound } from "next/navigation";
import { z } from "zod";
import { getInvitation, getRsvps } from "@/lib/invitation-repo";
import { parseGuestName } from "@/lib/guest";
import { Cover } from "@/components/client/Cover";
import { BottomNav } from "@/components/client/BottomNav";
import { HeroSection } from "@/components/sections/HeroSection";
import { ProfileSection } from "@/components/sections/ProfileSection";
import { EventSection } from "@/components/sections/EventSection";
import { GallerySection } from "@/components/sections/GallerySection";
import { RsvpSection } from "@/components/sections/RsvpSection";

const WishesPageSchema = z.coerce.number().int().min(1).max(1000).catch(1);

interface InvitationViewProps {
  readonly slug: string;
  readonly to?: string | string[];
  readonly wishesPage?: string | string[];
  readonly open?: string | string[];
  readonly basePath: string;
}

export async function InvitationView({
  slug,
  to,
  wishesPage,
  open,
  basePath,
}: InvitationViewProps) {
  const inv = await getInvitation(slug);
  if (!inv) notFound();

  const guestName = parseGuestName(to);
  const rawPage = Array.isArray(wishesPage) ? wishesPage[0] : wishesPage;
  const currentPage = WishesPageSchema.parse(rawPage);
  const rawOpen = Array.isArray(open) ? open[0] : open;
  const initialOpened = rawOpen === "1";
  const summary = await getRsvps(slug, currentPage, 6);

  return (
    <Cover invitation={inv} guestName={guestName} initialOpened={initialOpened}>
      <div className="mx-auto min-h-dvh w-full max-w-[430px] overflow-x-hidden pt-[max(2.35rem,env(safe-area-inset-top))] pb-[calc(5.25rem+env(safe-area-inset-bottom))]">
        <main className="flex flex-col gap-4 px-4 py-2">
          <HeroSection invitation={inv} guestName={guestName} />
          <ProfileSection invitation={inv} />
          <EventSection invitation={inv} />
          <GallerySection invitation={inv} />
          <RsvpSection
            invitation={inv}
            guestName={guestName}
            summary={summary}
            basePath={basePath}
          />
        </main>
        <BottomNav basePath={basePath} guestName={guestName} />
      </div>
    </Cover>
  );
}
