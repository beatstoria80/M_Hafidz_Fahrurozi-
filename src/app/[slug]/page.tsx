import { Suspense } from "react";
import type { Metadata } from "next";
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
import InvitationLoading from "@/app/[slug]/loading";

interface PageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{
    to?: string | string[];
    wishesPage?: string | string[];
  }>;
}

const WishesPageSchema = z.coerce.number().int().min(1).max(1000).catch(1);

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const inv = await getInvitation(slug);
  if (!inv) return {};

  const names = inv.people.map((p) => p.fullName).join(" & ");
  const title = inv.eventTitle ? `${inv.eventTitle} — ${names}` : names;

  return {
    title,
    description: inv.openingPrayer.slice(0, 150),
    robots: { index: !inv.noindex, follow: !inv.noindex },
    openGraph: {
      title,
      description: inv.openingPrayer.slice(0, 150),
      type: "website",
    },
  };
}

async function InvitationContent({ params, searchParams }: PageProps) {
  const { slug } = await params;
  const { to, wishesPage } = await searchParams;

  const inv = await getInvitation(slug);
  if (!inv) notFound();

  const guestName = parseGuestName(to);
  const rawPage = Array.isArray(wishesPage) ? wishesPage[0] : wishesPage;
  const currentPage = WishesPageSchema.parse(rawPage);
  const summary = await getRsvps(slug, currentPage, 6);
  const theme = getTheme(inv.themeId);

  return (
    <Cover invitation={inv} guestName={guestName}>
      <div className={`min-h-dvh ${theme.pageBg} pb-24`}>
        <main className="mx-auto flex w-full max-w-2xl flex-col gap-6 px-4 py-6 sm:px-6 sm:py-10">
          <HeroSection invitation={inv} />
          <ProfileSection invitation={inv} />
          <EventSection invitation={inv} />
          <GallerySection invitation={inv} />
          <RsvpSection invitation={inv} guestName={guestName} summary={summary} />
          <WishesSection
            invitation={inv}
            summary={summary}
            guestName={guestName}
          />
        </main>
        <BottomNav />
      </div>
    </Cover>
  );
}

export default function InvitationPage(props: PageProps) {
  return (
    <Suspense fallback={<InvitationLoading />}>
      <InvitationContent {...props} />
    </Suspense>
  );
}
