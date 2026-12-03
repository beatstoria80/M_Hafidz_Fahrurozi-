import Image from "next/image";
import type { InvitationConfig } from "@/lib/invitation";

interface ProfileSectionProps {
  readonly invitation: InvitationConfig;
}

export function ProfileSection({ invitation }: ProfileSectionProps) {
  const primaryPerson = invitation.people[0];
  const altText = primaryPerson?.fullName ?? "Robot Ceria dan Anak Membuat Hati";

  return (
    <section
      id="profil"
      className="scroll-mt-14 flex flex-col items-center justify-center px-2 py-2"
    >
      <div className="animate-float-gentle relative aspect-[3/4] w-full max-w-[300px]">
        <Image
          src="/Robot%20Ceria%20dan%20Anak%20Membuat%20Hati.png"
          alt={altText}
          fill
          unoptimized
          className="object-contain object-center drop-shadow-[0_12px_28px_rgba(56,189,248,0.28)]"
        />
      </div>
    </section>
  );
}
