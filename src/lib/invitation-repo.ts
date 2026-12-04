import { cache } from "react";
import { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { InvitationConfigSchema, type InvitationConfig } from "@/lib/invitation";
import {
  DUMMY_INVITATIONS,
  DUMMY_RSVPS,
  findDummyInvitation,
} from "@/lib/dummy-data";

export type RsvpStatus = "HADIR" | "TIDAK_HADIR" | "RAGU";

export interface RsvpRecord {
  readonly id: string;
  readonly slug: string;
  readonly name: string;
  readonly status: RsvpStatus;
  readonly message: string | null;
  readonly createdAt: Date;
}

export interface RsvpSummary {
  readonly items: readonly RsvpRecord[];
  readonly counts: {
    readonly hadir: number;
    readonly tidakHadir: number;
    readonly ragu: number;
    readonly total: number;
  };
  readonly page: number;
  readonly totalPages: number;
}

function normalizeStatus(raw: string): RsvpStatus {
  if (raw === "HADIR" || raw === "TIDAK_HADIR" || raw === "RAGU") {
    return raw;
  }
  return "RAGU";
}

const LEGACY_MEDIA_URL_MAP: Readonly<Record<string, string>> = {
  "/Bocah%20dan%20Robot%20Mecha%20Raksasa.png": "/bocah-robot-mecha.png",
  "/Bocah dan Robot Mecha Raksasa.png": "/bocah-robot-mecha.png",
  "/Cheerful%20Young%20Astronaut%20in%20Orange%20Suit.png": "/cheerful-young-astronaut.png",
  "/Cheerful Young Astronaut in Orange Suit.png": "/cheerful-young-astronaut.png",
  "/Confident%20Boy%20with%20Colorful%20Robot.png": "/confident-boy-robot.png",
  "/Confident Boy with Colorful Robot.png": "/confident-boy-robot.png",
  "/Keluarga%20Ceria%20di%20Latar%20Hijau.png": "/keluarga-ceria.png",
  "/Keluarga Ceria di Latar Hijau.png": "/keluarga-ceria.png",
  "/Playful%20Floating%20Astronaut%20Boy.png": "/playful-floating-astronaut.png",
  "/Playful Floating Astronaut Boy.png": "/playful-floating-astronaut.png",
  "/Robot%20Ceria%20dan%20Anak%20Membuat%20Hati.png": "/robot-ceria-anak-hati.png",
  "/Robot Ceria dan Anak Membuat Hati.png": "/robot-ceria-anak-hati.png",
  "/Robot%20Pelindung%20dan%20Anak%20Ceria.png": "/robot-pelindung-anak.png",
  "/Robot Pelindung dan Anak Ceria.png": "/robot-pelindung-anak.png",
};

function normalizeMediaUrl(url: string): string {
  return LEGACY_MEDIA_URL_MAP[url] ?? url;
}

function normalizeInvitationMedia(config: InvitationConfig): InvitationConfig {
  return {
    ...config,
    people: config.people.map((person) => ({
      ...person,
      photoUrl: normalizeMediaUrl(person.photoUrl),
    })),
    gallery: config.gallery.map(normalizeMediaUrl),
    galleryMedia: config.galleryMedia?.map((item) => ({
      ...item,
      url: normalizeMediaUrl(item.url),
    })),
    family: config.family
      ? {
          ...config.family,
          members: config.family.members.map((member) => ({
            ...member,
            photoUrl: member.photoUrl ? normalizeMediaUrl(member.photoUrl) : undefined,
          })),
          album: config.family.album.map((item) => ({
            ...item,
            src: normalizeMediaUrl(item.src),
          })),
        }
      : undefined,
  };
}

function hasDatabaseUrl(): boolean {
  return Boolean(process.env.DATABASE_URL && process.env.DATABASE_URL.trim().length > 0);
}

const DB_TIMEOUT_MS = 2000;
const DB_COOLDOWN_MS = 30_000;
let dbCooldownUntil = 0;

function shouldSkipDbTemporarily(): boolean {
  if (dbCooldownUntil === 0) return false;
  if (performance.now() < dbCooldownUntil) return true;
  dbCooldownUntil = 0;
  return false;
}

function markDbCooldown(): void {
  dbCooldownUntil = performance.now() + DB_COOLDOWN_MS;
}

async function withDbTimeout<T>(promise: Promise<T>): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error("DB_TIMEOUT")), DB_TIMEOUT_MS);
      }),
    ]);
  } finally {
    if (timer !== undefined) clearTimeout(timer);
  }
}

function buildDummyRsvpSummary(
  slug: string,
  safePage: number,
  pageSize: number
): RsvpSummary {
  const allForSlug = DUMMY_RSVPS.filter((item) => item.slug === slug).sort(
    (a, b) => b.createdAt.getTime() - a.createdAt.getTime()
  );
  const total = allForSlug.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const currentPage = Math.min(safePage, totalPages);
  const start = (currentPage - 1) * pageSize;

  return {
    items: allForSlug.slice(start, start + pageSize),
    counts: {
      hadir: allForSlug.filter((r) => r.status === "HADIR").length,
      tidakHadir: allForSlug.filter((r) => r.status === "TIDAK_HADIR").length,
      ragu: allForSlug.filter((r) => r.status === "RAGU").length,
      total,
    },
    page: currentPage,
    totalPages,
  };
}

// Dedupe fetch dalam satu request render (generateMetadata + page).
export const getInvitation = cache(
  async (slug: string): Promise<InvitationConfig | null> => {
    if (!hasDatabaseUrl() || shouldSkipDbTemporarily()) {
      return findDummyInvitation(slug);
    }

    try {
      const row = await withDbTimeout(
        db.invitation.findUnique({ where: { slug } })
      );
      if (!row) return findDummyInvitation(slug);

      const parsed = InvitationConfigSchema.safeParse(row.config);
      if (!parsed.success) {
        console.error("Invalid InvitationConfig in DB for slug:", slug, parsed.error.flatten());
        return findDummyInvitation(slug);
      }

      return normalizeInvitationMedia(parsed.data);
    } catch (error) {
      markDbCooldown();
      console.error("Database read failed in getInvitation, falling back to config:", error);
      return findDummyInvitation(slug);
    }
  }
);

export async function getRsvps(
  slug: string,
  page = 1,
  pageSize = 6
): Promise<RsvpSummary> {
  const safePage = Math.max(1, page);

  if (!hasDatabaseUrl() || shouldSkipDbTemporarily()) {
    return buildDummyRsvpSummary(slug, safePage, pageSize);
  }

  try {
    const [total, grouped, rows] = await withDbTimeout(
      Promise.all([
        db.rsvp.count({ where: { slug } }),
        db.rsvp.groupBy({
          by: ["status"],
          where: { slug },
          _count: { _all: true },
        }),
        db.rsvp.findMany({
          where: { slug },
          orderBy: { createdAt: "desc" },
          skip: (safePage - 1) * pageSize,
          take: pageSize,
        }),
      ])
    );

    let hadir = 0;
    let tidakHadir = 0;
    let ragu = 0;
    for (const g of grouped) {
      if (g.status === "HADIR") hadir = g._count._all;
      else if (g.status === "TIDAK_HADIR") tidakHadir = g._count._all;
      else if (g.status === "RAGU") ragu = g._count._all;
    }

    const totalPages = Math.max(1, Math.ceil(total / pageSize));

    return {
      items: rows.map((row) => ({
        id: row.id,
        slug: row.slug,
        name: row.name,
        status: normalizeStatus(row.status),
        message: row.message,
        createdAt: row.createdAt,
      })),
      counts: {
        hadir,
        tidakHadir,
        ragu,
        total,
      },
      page: Math.min(safePage, totalPages),
      totalPages,
    };
  } catch (error) {
    markDbCooldown();
    console.error("Database read failed in getRsvps, falling back to local data:", error);
    return buildDummyRsvpSummary(slug, safePage, pageSize);
  }
}

export async function updateInvitationConfig(
  slug: string,
  updater: (current: InvitationConfig) => InvitationConfig
): Promise<boolean> {
  if (!hasDatabaseUrl()) {
    const idx = DUMMY_INVITATIONS.findIndex((item) => item.slug === slug);
    if (idx === -1) return false;
    const next = updater(DUMMY_INVITATIONS[idx]);
    const validated = InvitationConfigSchema.safeParse(next);
    if (!validated.success) return false;
    (DUMMY_INVITATIONS as InvitationConfig[])[idx] = validated.data;
    return true;
  }

  try {
    const existing = await db.invitation.findUnique({ where: { slug } });
    const baseConfigParsed = existing
      ? InvitationConfigSchema.safeParse(existing.config)
      : null;
    const baseConfig =
      baseConfigParsed && baseConfigParsed.success
        ? normalizeInvitationMedia(baseConfigParsed.data)
        : findDummyInvitation(slug);
    if (!baseConfig) return false;

    const next = updater(baseConfig);
    const validated = InvitationConfigSchema.safeParse(next);
    if (!validated.success) return false;

    const jsonConfig = JSON.parse(
      JSON.stringify(validated.data)
    ) as Prisma.InputJsonValue;

    await db.invitation.upsert({
      where: { slug },
      create: {
        slug: validated.data.slug,
        eventType: validated.data.eventType,
        themeId: validated.data.themeId,
        noindex: validated.data.noindex,
        config: jsonConfig,
      },
      update: {
        config: jsonConfig,
      },
    });
    dbCooldownUntil = 0;
    return true;
  } catch (error) {
    markDbCooldown();
    console.error("Database write failed in updateInvitationConfig:", error);
    return false;
  }
}

export async function listInvitations(): Promise<
  readonly {
    readonly slug: string;
    readonly eventType: string;
    readonly themeId: string;
    readonly title: string;
    readonly rsvpCount: number;
  }[]
> {
  if (!hasDatabaseUrl() || shouldSkipDbTemporarily()) {
    return DUMMY_INVITATIONS.map((inv) => ({
      slug: inv.slug,
      eventType: inv.eventType,
      themeId: inv.themeId,
      title: inv.people.map((p) => p.nickname).join(" & "),
      rsvpCount: DUMMY_RSVPS.filter((r) => r.slug === inv.slug).length,
    }));
  }

  try {
    const rows = await withDbTimeout(
      db.invitation.findMany({
        orderBy: { createdAt: "desc" },
        include: { _count: { select: { rsvps: true } } },
      })
    );

    if (rows.length === 0) {
      return DUMMY_INVITATIONS.map((inv) => ({
        slug: inv.slug,
        eventType: inv.eventType,
        themeId: inv.themeId,
        title: inv.people.map((p) => p.nickname).join(" & "),
        rsvpCount: 0,
      }));
    }

    return rows.map((row) => {
      const parsed = InvitationConfigSchema.safeParse(row.config);
      const title = parsed.success
        ? parsed.data.people.map((p) => p.nickname).join(" & ")
        : row.slug;
      return {
        slug: row.slug,
        eventType: row.eventType,
        themeId: row.themeId,
        title,
        rsvpCount: row._count.rsvps,
      };
    });
  } catch (error) {
    markDbCooldown();
    console.error("Database read failed in listInvitations, falling back to config:", error);
    return DUMMY_INVITATIONS.map((inv) => ({
      slug: inv.slug,
      eventType: inv.eventType,
      themeId: inv.themeId,
      title: inv.people.map((p) => p.nickname).join(" & "),
      rsvpCount: 0,
    }));
  }
}
