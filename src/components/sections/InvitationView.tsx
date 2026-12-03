import { notFound } from "next/navigation";
import { z } from "zod";
import { getInvitation, getRsvps } from "@/lib/invitation-repo";
import { parseGuestName } from "@/lib/guest";
import { getTheme } from "@/themes";
import { Cover } from "@/components/client/Cover";
import { BottomNav } from "@/components/client/BottomNav";
import { HeroSection } from "@/components/sections/HeroSection";
import { ProfileSection } from "@/components/sections/ProfileSection";
import { EventSection } from "@/components/sections/EventSection";
import { GallerySection } from "@/components/sections/GallerySection";
import { RsvpSection } from "@/components/sections/RsvpSection";
import { WishesSection } from "@/components/sections/WishesSection";

const WishesPageSchema = z.coerce.number().int().min(1).max(1000).catch(1);

interface InvitationViewProps {
  readonly slug: string;
  readonly to?: string | string[];
  readonly wishesPage?: string | string[];
  readonly basePath: string;
}

export async function InvitationView({
  slug,
  to,
  wishesPage,
  basePath,
}: InvitationViewProps) {
  const inv = await getInvitation(slug);
  if (!inv) notFound();

  const guestName = parseGuestName(to);
  const rawPage = Array.isArray(wishesPage) ? wishesPage[0] : wishesPage;
  const currentPage = WishesPageSchema.parse(rawPage);
  const summary = await getRsvps(slug, currentPage, 6);
  const theme = getTheme(inv.themeId);

  return (
    <Cover invitation={inv} guestName={guestName}>
      <div
        className={`mx-auto min-h-dvh w-full max-w-[430px] ${theme.pageBg} pt-[max(1rem,env(safe-area-inset-top))] pb-[calc(6rem+env(safe-area-inset-bottom))] shadow-2xl`}
      >
        <main className="flex flex-col gap-5 px-4 py-3">
          <HeroSection invitation={inv} />
          <ProfileSection invitation={inv} />
          <EventSection invitation={inv} />
          <GallerySection invitation={inv} />
          <RsvpSection invitation={inv} guestName={guestName} summary={summary} />
          <WishesSection
            invitation={inv}
            summary={summary}
            guestName={guestName}
            basePath={basePath}
          />
        </main>
        <BottomNav />
      </div>
    </Cover>
  );
}
