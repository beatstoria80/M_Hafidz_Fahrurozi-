import { Suspense } from "react";
import type { Metadata } from "next";
import { PRIMARY_INVITATION_SLUG } from "@/lib/dummy-data";
import { getInvitation } from "@/lib/invitation-repo";
import { FamilyView } from "@/components/sections/FamilyView";
import InvitationLoading from "@/app/[slug]/loading";

interface SlugFamilyPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ to?: string | string[] }>;
}

export async function generateMetadata({
  params,
}: SlugFamilyPageProps): Promise<Metadata> {
  const { slug } = await params;
  const inv = await getInvitation(slug);
  if (!inv) return {};

  const names = inv.people.map((p) => p.fullName).join(" & ");
  const description =
    inv.family?.biography.slice(0, 150) ?? `Biografi keluarga ${names}`;
  const allowIndex = slug === PRIMARY_INVITATION_SLUG || !inv.noindex;
  return {
    title: `Family — ${names}`,
    description,
    alternates: { canonical: `/${slug}/family` },
    robots: { index: allowIndex, follow: allowIndex },
    openGraph: {
      title: `Family — ${names}`,
      description,
      url: `/${slug}/family`,
      type: "website",
      images: ["/keluarga-ceria.png"],
    },
  };
}

async function SlugFamilyContent({
  params,
  searchParams,
}: SlugFamilyPageProps) {
  const { slug } = await params;
  const { to } = await searchParams;
  return (
    <FamilyView
      slug={slug}
      to={to}
      basePath={`/${slug}`}
    />
  );
}

export default function SlugFamilyPage(props: SlugFamilyPageProps) {
  return (
    <Suspense fallback={<InvitationLoading />}>
      <SlugFamilyContent {...props} />
    </Suspense>
  );
}
