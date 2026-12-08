import { Suspense } from "react";
import type { Metadata } from "next";
import { PRIMARY_INVITATION_SLUG } from "@/lib/dummy-data";
import { getInvitation } from "@/lib/invitation-repo";
import { FamilyView } from "@/components/sections/FamilyView";
import InvitationLoading from "@/app/[slug]/loading";

interface FamilyPageProps {
  searchParams: Promise<{ to?: string | string[] }>;
}

export async function generateMetadata(): Promise<Metadata> {
  const inv = await getInvitation(PRIMARY_INVITATION_SLUG);
  if (!inv) return {};

  const names = inv.people.map((p) => p.fullName).join(" & ");
  const description =
    inv.family?.biography.slice(0, 150) ?? `Biografi keluarga ${names}`;
  return {
    title: `Family — ${names}`,
    description,
    alternates: { canonical: "/family" },
    robots: { index: true, follow: true },
    openGraph: {
      title: `Family — ${names}`,
      description,
      url: "/family",
      type: "website",
      images: ["/keluarga-ceria.png"],
    },
  };
}

async function FamilyContent({ searchParams }: FamilyPageProps) {
  const { to } = await searchParams;
  return (
    <FamilyView
      slug={PRIMARY_INVITATION_SLUG}
      to={to}
      basePath="/"
    />
  );
}

export default function FamilyPage(props: FamilyPageProps) {
  return (
    <Suspense fallback={<InvitationLoading />}>
      <FamilyContent {...props} />
    </Suspense>
  );
}
