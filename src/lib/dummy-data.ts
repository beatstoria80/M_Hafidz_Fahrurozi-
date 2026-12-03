import type { InvitationConfig } from "@/lib/invitation";

export interface DummyRsvpItem {
  readonly id: string;
  readonly slug: string;
  readonly name: string;
  readonly status: "HADIR" | "TIDAK_HADIR" | "RAGU";
  readonly message: string | null;
  readonly createdAt: Date;
}

export const DUMMY_INVITATIONS: readonly InvitationConfig[] = [
  {
    slug: "rayyan-khitanan",
    eventType: "khitan",
    themeId: "emerald-gold",
    eventTitle: "Walimatul Khitan",
    people: [
      {
        id: "rayyan",
        fullName: "Rayyan Pratama Wijaya",
        nickname: "Rayyan",
        parentsNote: "Putra pertama dari Bapak Hendra Wijaya & Ibu Ratna Sari",
        photoUrl: "/images/dummy/portrait-1.svg",
      },
    ],
    schedules: [
      {
        title: "Prosesi Khitan & Doa Bersama",
        startsAtIso: "2027-07-26T09:00:00+07:00",
        timeLabel: "09.00 - 11.00 WIB",
        venueName: "Aula Griya Melati",
        address: "Jl. Cempaka Raya No. 12, Kecamatan Contoh, Kota Nusantara",
        mapsUrl: "https://maps.google.com/?q=-6.200000,106.816666",
      },
      {
        title: "Resepsi & Ramah Tamah",
        startsAtIso: "2027-07-26T11:30:00+07:00",
        timeLabel: "11.30 - 15.00 WIB",
        venueName: "Aula Griya Melati",
        address: "Jl. Cempaka Raya No. 12, Kecamatan Contoh, Kota Nusantara",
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
      "Assalamu'alaikum Warahmatullahi Wabarakatuh. Dengan memohon rahmat dan ridho Allah SWT, kami mengundang Bapak/Ibu/Saudara/i untuk menghadiri tasyakuran khitanan putra kami.",
    closingNote:
      "Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir serta memberikan doa restu. Wassalamu'alaikum Warahmatullahi Wabarakatuh.",
    noindex: true,
  },
  {
    slug: "nisa-bima-wedding",
    eventType: "wedding",
    themeId: "ivory-sage",
    eventTitle: "The Wedding Of",
    people: [
      {
        id: "nisa",
        fullName: "Annisa Putri Mahardika",
        nickname: "Nisa",
        parentsNote: "Putri dari Bapak Surya Mahardika & Ibu Lestari Dewi",
        photoUrl: "/images/dummy/portrait-1.svg",
      },
      {
        id: "bima",
        fullName: "Bima Sakti Nugroho",
        nickname: "Bima",
        parentsNote: "Putra dari Bapak Wahyu Nugroho & Ibu Kartika Putri",
        photoUrl: "/images/dummy/portrait-1.svg",
      },
    ],
    schedules: [
      {
        title: "Akad Nikah",
        startsAtIso: "2027-09-12T08:30:00+07:00",
        timeLabel: "08.30 - 10.00 WIB",
        venueName: "Pendopo Taman Asri",
        address: "Jl. Kenanga Selatan No. 45, Kota Nusantara",
        mapsUrl: "https://maps.google.com/?q=-6.914744,107.609810",
      },
      {
        title: "Resepsi Pernikahan",
        startsAtIso: "2027-09-12T11:00:00+07:00",
        timeLabel: "11.00 - 14.00 WIB",
        venueName: "Pendopo Taman Asri",
        address: "Jl. Kenanga Selatan No. 45, Kota Nusantara",
        mapsUrl: "https://maps.google.com/?q=-6.914744,107.609810",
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
      "Maha Suci Allah yang telah menciptakan makhluk-Nya berpasang-pasangan. Ya Allah, perkenankanlah kami merangkaikan kasih sayang untuk membentuk keluarga sakinah, mawaddah, warahmah.",
    closingNote:
      "Atas kehadiran dan doa restu Bapak/Ibu/Saudara/i, kami ucapkan terima kasih yang sebesar-besarnya.",
    noindex: true,
  },
];

export const DUMMY_RSVPS: DummyRsvpItem[] = [
  {
    id: "dummy-rsvp-1",
    slug: "rayyan-khitanan",
    name: "Keluarga Besar Bapak Arman",
    status: "HADIR",
    message: "Semoga Rayyan menjadi anak yang sholeh, sehat selalu, dan berbakti kepada orang tua.",
    createdAt: new Date("2026-12-01T08:30:00Z"),
  },
  {
    id: "dummy-rsvp-2",
    slug: "rayyan-khitanan",
    name: "Ibu Dewi & Keluarga",
    status: "HADIR",
    message: "Barakallah untuk ananda Rayyan. InsyaAllah kami sekeluarga hadir tepat waktu.",
    createdAt: new Date("2026-11-30T14:15:00Z"),
  },
  {
    id: "dummy-rsvp-3",
    slug: "rayyan-khitanan",
    name: "Raka Mahendra",
    status: "RAGU",
    message: "Selamat khitanan ya Rayyan! Semoga lancar acaranya, semoga sempat mampir.",
    createdAt: new Date("2026-11-29T10:00:00Z"),
  },
  {
    id: "dummy-rsvp-4",
    slug: "nisa-bima-wedding",
    name: "Siti Rahma",
    status: "HADIR",
    message: "Selamat menempuh hidup baru Nisa dan Bima! Semoga menjadi keluarga sakinah mawaddah warahmah.",
    createdAt: new Date("2026-12-01T09:00:00Z"),
  },
];

export function findDummyInvitation(slug: string): InvitationConfig | null {
  return DUMMY_INVITATIONS.find((item) => item.slug === slug) ?? null;
}
