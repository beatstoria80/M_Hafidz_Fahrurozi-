import { Suspense } from "react";
import type { Metadata } from "next";
import { PRIMARY_INVITATION_SLUG } from "@/lib/dummy-data";
import { getInvitation } from "@/lib/invitation-repo";
import { DEFAULT_OG_IMAGE_PATH } from "@/lib/site";
import { InvitationView } from "@/components/sections/InvitationView";
import InvitationLoading from "@/app/[slug]/loading";

interface PageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{
    to?: string | string[];
    wishesPage?: string | string[];
    open?: string | string[];
  }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const inv = await getInvitation(slug);
  if (!inv) return {};

  const names = inv.people.map((p) => p.fullName).join(" & ");
  const title = inv.eventTitle ? `${inv.eventTitle} — ${names}` : names;
  const allowIndex = slug === PRIMARY_INVITATION_SLUG || !inv.noindex;

  return {
    title,
    description: inv.openingPrayer.slice(0, 150),
    alternates: { canonical: `/${slug}` },
    robots: { index: allowIndex, follow: allowIndex },
    openGraph: {
      title,
      description: inv.openingPrayer.slice(0, 150),
      url: `/${slug}`,
      type: "website",
      images: [inv.people[0]?.photoUrl ?? DEFAULT_OG_IMAGE_PATH],
    },
  };
}

async function SlugContent({ params, searchParams }: PageProps) {
  const { slug } = await params;
  const { to, wishesPage, open } = await searchParams;
  return (
    <InvitationView
      slug={slug}
      to={to}
      wishesPage={wishesPage}
      open={open}
      basePath={`/${slug}`}
    />
  );
}

export default function InvitationPage(props: PageProps) {
  return (
    <Suspense fallback={<InvitationLoading />}>
      <SlugContent {...props} />
    </Suspense>
  );
}
