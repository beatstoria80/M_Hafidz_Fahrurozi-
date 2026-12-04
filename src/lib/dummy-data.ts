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
      timeLabel: "09:00 WIB s.d. selesai",
      venueName: "Lokasi Acara",
      address: "Jln. Raya Tanjungsari No. 195, samping Tahu Yunyun",
      mapsUrl: "https://maps.app.goo.gl/M6mCSoXMKFS4D83b8?g_st=aw",
      mapsEmbedUrl:
        "https://www.google.com/maps/embed?origin=mfe&pb=!1m4!3m2!1m1!4s17875854674840604749!6i17!3m1!1sid!5m1!1sid",
    },
  ],
  gallery: [
    "/Bocah%20dan%20Robot%20Mecha%20Raksasa.png",
    "/Confident%20Boy%20with%20Colorful%20Robot.png",
    "/Cheerful%20Young%20Astronaut%20in%20Orange%20Suit.png",
    "/Playful%20Floating%20Astronaut%20Boy.png",
    "/Robot%20Ceria%20dan%20Anak%20Membuat%20Hati.png",
    "/Robot%20Pelindung%20dan%20Anak%20Ceria.png",
  ],
  galleryMedia: [
    {
      id: "photo-1",
      type: "photo",
      url: "/Bocah%20dan%20Robot%20Mecha%20Raksasa.png",
      caption: "Hafidz & Robot Mecha Raksasa",
    },
    {
      id: "photo-2",
      type: "photo",
      url: "/Confident%20Boy%20with%20Colorful%20Robot.png",
      caption: "Siap Bertualang Bersama Mecha",
    },
    {
      id: "photo-3",
      type: "photo",
      url: "/Cheerful%20Young%20Astronaut%20in%20Orange%20Suit.png",
      caption: "Astronot Kecil Penuh Ceria",
    },
    {
      id: "photo-4",
      type: "photo",
      url: "/Playful%20Floating%20Astronaut%20Boy.png",
      caption: "Melayang di Luar Angkasa",
    },
    {
      id: "photo-5",
      type: "photo",
      url: "/Robot%20Ceria%20dan%20Anak%20Membuat%20Hati.png",
      caption: "Salam Cinta Hafidz & Robot",
    },
    {
      id: "photo-6",
      type: "photo",
      url: "/Robot%20Pelindung%20dan%20Anak%20Ceria.png",
      caption: "Robot Pelindung & Anak Ceria",
    },
    {
      id: "video-1",
      type: "video",
      url: "/boy_berdiri.mp4",
      caption: "Aksi Astronot Berdiri",
    },
    {
      id: "video-2",
      type: "video",
      url: "/Boy_jongkok.mp4",
      caption: "Pose Siap Meluncur",
    },
    {
      id: "video-3",
      type: "video",
      url: "/animasi_rocket.mp4",
      caption: "Peluncuran Roket Angkasa",
    },
  ],
  gifts: [
    {
      id: "gift-1",
      bankName: "Bank BCA",
      accountNumber: "0000 0000 0000",
      accountHolder: "Papah Rizal / Mamah Dede",
      note: "Perbarui nomor rekening asli melalui menu Login Admin.",
    },
  ],
  wishReplies: {},
  musicUrl: null,
  whatsappGroupUrl: null,
  family: {
    headline: "Keluarga Besar Muhammad Hafidz Fahrurozi",
    biography:
      "Dalam misi besar menuju fase kehidupan yang lebih mandiri dan sholeh, Hafidz tidak melangkah sendirian. Di balik senyum ceria sang penjelajah kecil, ada doa hangat dari Ibu dan Ayah, semangat dari Kakak, serta restu dan kasih sayang Kakek dan Nenek sebagai kru utama keluarga.",
    members: [
      {
        id: "ayah",
        role: "Ayah",
        callsign: "Commander",
        name: "Papah Rizal",
        note: "Pemimpin misi, pembimbing & teladan keluarga",
        photoUrl: "/ayah_rizal.png",
      },
      {
        id: "ibu",
        role: "Ibu",
        callsign: "Co-Pilot",
        name: "Mamah Dede",
        note: "Sumber cinta, doa tulus & kehangatan rumah",
        photoUrl: "/mamah_dede.png",
      },
      {
        id: "kakak",
        role: "Kakak",
        callsign: "Navigator",
        name: "Kaka Amil",
        note: "Sahabat bertualang & penyemangat Hafidz",
        photoUrl: "/kaka_amil.png",
      },
      {
        id: "kakek-nenek",
        role: "Kakek & Nenek",
        callsign: "Senior Guardians",
        name: "Obet Komarudin & Nani Sumarni",
        note: "Penjaga hikmah, doa restu & kehangatan lintas generasi",
        photoUrl: "/Kake_nenek.jpeg",
      },
    ],
    album: [],
  },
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
