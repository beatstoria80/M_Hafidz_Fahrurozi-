import Image from "next/image";
import type { InvitationConfig } from "@/lib/invitation";

interface ProfileSectionProps {
  readonly invitation: InvitationConfig;
}

export function ProfileSection({ invitation }: ProfileSectionProps) {
  const primaryPerson = invitation.people[0];
  const altText = primaryPerson?.fullName ?? "Robot Ceria dan Anak Membuat Hati";
  const imageSrc = primaryPerson?.photoUrl || "/robot-ceria-anak-hati.png";

  return (
    <section
      id="profil"
      className="-mt-1 scroll-mt-12 flex flex-col items-center justify-center px-2 pb-0"
    >
      <div className="animate-float-gentle relative aspect-[3/4] w-[210px] sm:w-[245px]">
        <Image
          src={imageSrc}
          alt={altText}
          fill
          priority
          unoptimized
          className="object-contain object-center drop-shadow-[0_12px_28px_rgba(56,189,248,0.28)]"
        />
      </div>
    </section>
  );
}
