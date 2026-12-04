import { Suspense } from "react";
import type { Metadata } from "next";
import { getInvitation } from "@/lib/invitation-repo";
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
