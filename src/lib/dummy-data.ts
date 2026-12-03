import type { InvitationConfig } from "@/lib/invitation";

export interface DummyRsvpItem {
  readonly id: string;
  readonly slug: string;
  readonly name: string;
  readonly status: "HADIR" | "TIDAK_HADIR" | "RAGU";
  readonly message: string | null;
  readonly createdAt: Date;
}

export const PRIMARY_INVITATION_SLUG = "muhammad-hafidz-fahrurozi";

export const HAFIDZ_INVITATION: InvitationConfig = {
  slug: PRIMARY_INVITATION_SLUG,
  eventType: "khitan",
  themeId: "emerald-gold",
  eventTitle: "Walimatul Khitan",
  people: [
    {
      id: "hafidz",
      fullName: "Muhammad Hafidz Fahrurozi",
      nickname: "Hafidz",
      parentsNote: "Ananda tercinta yang melaksanakan khitanan",
      photoUrl: "/images/dummy/portrait-1.svg",
    },
  ],
  schedules: [
    {
      title: "Walimatul Khitan & Doa Bersama",
      startsAtIso: "2027-07-26T09:00:00+07:00",
      timeLabel: "09.00 WIB - Selesai",
      venueName: "Lokasi Acara",
      address: "Detail alamat lengkap akan diperbarui oleh keluarga.",
      mapsUrl: "https://maps.google.com/?q=-6.200000,106.816666",
    },
  ],
  gallery: [
    "/images/dummy/gallery-1.svg",
    "/images/dummy/gallery-2.svg",
    "/images/dummy/gallery-3.svg",
    "/images/dummy/gallery-4.svg",
  ],
  musicUrl: null,
  openingPrayer:
    "Assalamu'alaikum Warahmatullahi Wabarakatuh. Dengan memohon rahmat dan ridho Allah SWT, kami bermaksud menyelenggarakan tasyakuran Walimatul Khitan putra kami.",
  closingNote:
    "Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir serta memberikan doa restu agar ananda tumbuh menjadi anak yang sholeh, sehat, dan berbakti. Wassalamu'alaikum Warahmatullahi Wabarakatuh.",
  noindex: true,
};

export const DUMMY_INVITATIONS: readonly InvitationConfig[] = [HAFIDZ_INVITATION];

export const DUMMY_RSVPS: DummyRsvpItem[] = [];

export function findDummyInvitation(slug: string): InvitationConfig | null {
  return DUMMY_INVITATIONS.find((item) => item.slug === slug) ?? null;
}
