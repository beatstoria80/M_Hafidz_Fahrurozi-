import { Suspense } from "react";
import type { Metadata } from "next";
import { PRIMARY_INVITATION_SLUG } from "@/lib/dummy-data";
import { getInvitation } from "@/lib/invitation-repo";
import { DEFAULT_OG_IMAGE_PATH } from "@/lib/site";
import { InvitationView } from "@/components/sections/InvitationView";
import InvitationLoading from "@/app/[slug]/loading";

interface HomePageProps {
  searchParams: Promise<{
    to?: string | string[];
    wishesPage?: string | string[];
    open?: string | string[];
  }>;
}

export async function generateMetadata(): Promise<Metadata> {
  const inv = await getInvitation(PRIMARY_INVITATION_SLUG);
  if (!inv) return {};

  const names = inv.people.map((p) => p.fullName).join(" & ");
  const title = inv.eventTitle ? `${inv.eventTitle} — ${names}` : names;

  return {
    title,
    description: inv.openingPrayer.slice(0, 150),
    alternates: { canonical: "/" },
    robots: { index: true, follow: true },
    openGraph: {
      title,
      description: inv.openingPrayer.slice(0, 150),
      url: "/",
      type: "website",
      images: [inv.people[0]?.photoUrl ?? DEFAULT_OG_IMAGE_PATH],
    },
  };
}

async function HomeContent({ searchParams }: HomePageProps) {
  const { to, wishesPage, open } = await searchParams;
  return (
    <InvitationView
      slug={PRIMARY_INVITATION_SLUG}
      to={to}
      wishesPage={wishesPage}
      open={open}
      basePath="/"
    />
  );
}

export default function HomePage(props: HomePageProps) {
  return (
    <Suspense fallback={<InvitationLoading />}>
      <HomeContent {...props} />
    </Suspense>
  );
}
