import Image from "next/image";

export default function InvitationLoading() {
  return (
    <main className="relative mx-auto flex min-h-dvh w-full max-w-[430px] flex-col items-center justify-center overflow-hidden bg-white px-4 py-16">
      <div className="relative aspect-[3/4] w-full max-w-[380px]">
        <Image
          src="/Bocah%20dan%20Robot%20Mecha%20Raksasa.png"
          alt="Muhammad Hafidz Fahrurozi"
          fill
          priority
          unoptimized
          className="object-contain object-center"
        />
      </div>
    </main>
  );
}
