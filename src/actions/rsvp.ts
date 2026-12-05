"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { db, hasDatabaseUrl, runWithAutoSchema } from "@/lib/db";
import { DUMMY_RSVPS, findDummyInvitation } from "@/lib/dummy-data";
import { rateLimit } from "@/lib/rate-limit";

const WishSchema = z.object({
  slug: z.string().min(1).max(100),
  name: z.string().trim().min(2).max(60),
  whatsapp: z
    .string()
    .trim()
    .max(20)
    .refine((val) => val.length === 0 || /^[0-9+\-\s()]{8,20}$/.test(val))
    .transform((val) => (val.length === 0 ? undefined : val))
    .optional(),
  message: z.string().trim().min(2).max(500),
});

export interface SubmittedWish {
  readonly id: string;
  readonly name: string;
  readonly message: string;
  readonly hasWhatsapp: boolean;
  readonly createdAtIso: string;
}

export type RsvpResult =
  | { ok: true; wish: SubmittedWish }
  | { ok: false; error: "VALIDATION" | "RATE_LIMITED" | "NOT_FOUND" | "SERVER" };

export async function submitRsvp(formData: FormData): Promise<RsvpResult> {
  const rawWhatsapp = formData.get("whatsapp");
  const rawMessage = formData.get("message");

  const parsed = WishSchema.safeParse({
    slug: formData.get("slug"),
    name: formData.get("name"),
    whatsapp: typeof rawWhatsapp === "string" ? rawWhatsapp : undefined,
    message: typeof rawMessage === "string" ? rawMessage : "",
  });
  if (!parsed.success) return { ok: false, error: "VALIDATION" };

  const ip = (await headers()).get("x-forwarded-for") ?? "unknown";
  if (!(await rateLimit(`rsvp:${ip}`, 5, 60))) {
    return { ok: false, error: "RATE_LIMITED" };
  }

  const hasWhatsapp = Boolean(parsed.data.whatsapp);

  if (!hasDatabaseUrl()) {
    if (!findDummyInvitation(parsed.data.slug)) {
      return { ok: false, error: "NOT_FOUND" };
    }
    const id = `wish-${Date.now()}`;
    const createdAt = new Date();
    DUMMY_RSVPS.unshift({
      id,
      slug: parsed.data.slug,
      name: parsed.data.name,
      status: "HADIR",
      message: parsed.data.message,
      createdAt,
    });
    revalidatePath("/");
    revalidatePath(`/${parsed.data.slug}`);
    return {
      ok: true,
      wish: {
        id,
        name: parsed.data.name,
        message: parsed.data.message,
        hasWhatsapp,
        createdAtIso: createdAt.toISOString(),
      },
    };
  }

  try {
    let invitation = await runWithAutoSchema(
      () =>
        db.invitation.findUnique({
          where: { slug: parsed.data.slug },
          select: { slug: true },
        }),
      4000
    );
    if (!invitation) {
      const fallbackInv = findDummyInvitation(parsed.data.slug);
      if (!fallbackInv) return { ok: false, error: "NOT_FOUND" };
      const jsonConfig = JSON.parse(
        JSON.stringify(fallbackInv)
      ) as Prisma.InputJsonValue;
      invitation = await runWithAutoSchema(
        () =>
          db.invitation.create({
            data: {
              slug: fallbackInv.slug,
              eventType: fallbackInv.eventType,
              themeId: fallbackInv.themeId,
              noindex: fallbackInv.noindex,
              config: jsonConfig,
            },
            select: { slug: true },
          }),
        4000
      );
    }

    const created = await runWithAutoSchema(
      () =>
        db.rsvp.create({
          data: {
            slug: parsed.data.slug,
            name: parsed.data.name,
            status: "HADIR",
            message: parsed.data.message,
          },
        }),
      4000
    );
    revalidatePath("/");
    revalidatePath(`/${parsed.data.slug}`);
    return {
      ok: true,
      wish: {
        id: created.id,
        name: created.name,
        message: created.message ?? parsed.data.message,
        hasWhatsapp,
        createdAtIso: created.createdAt.toISOString(),
      },
    };
  } catch {
    return { ok: false, error: "SERVER" };
  }
}
