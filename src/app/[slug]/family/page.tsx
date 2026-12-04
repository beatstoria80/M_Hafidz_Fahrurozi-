import { Suspense } from "react";
import type { Metadata } from "next";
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
  return {
    title: `Family — ${names}`,
    description:
      inv.family?.biography.slice(0, 150) ??
      `Biografi keluarga ${names}`,
    robots: { index: !inv.noindex, follow: !inv.noindex },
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
