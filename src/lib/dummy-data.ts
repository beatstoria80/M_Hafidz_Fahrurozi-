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
  themeId: "cosmic-space",
  eventTitle: "Walimatul Khitan",
  people: [
    {
      id: "hafidz",
      fullName: "Muhammad Hafidz Fahrurozi",
      nickname: "Hafidz",
      parentsNote: "Ananda tercinta",
      photoUrl: "/Robot%20Ceria%20dan%20Anak%20Membuat%20Hati.png",
    },
  ],
  schedules: [
    {
      title: "Walimatul Khitan",
      startsAtIso: "2026-12-20T09:00:00+07:00",
      timeLabel: "09.00 WIB - Selesai",
      venueName: "Lokasi Acara",
      address: "Alamat lengkap menyusul.",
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
    "Dengan memohon rahmat Allah SWT, kami mengundang kehadiran dan doa restu Anda.",
  closingNote: "Terima kasih atas doa dan kehadirannya.",
  noindex: true,
};

export const DUMMY_INVITATIONS: readonly InvitationConfig[] = [HAFIDZ_INVITATION];

export const DUMMY_RSVPS: DummyRsvpItem[] = [];

export function findDummyInvitation(slug: string): InvitationConfig | null {
  return DUMMY_INVITATIONS.find((item) => item.slug === slug) ?? null;
}
