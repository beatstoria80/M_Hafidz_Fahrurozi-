"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { z } from "zod";
import { db } from "@/lib/db";
import { DUMMY_RSVPS, findDummyInvitation } from "@/lib/dummy-data";
import { rateLimit } from "@/lib/rate-limit";

const RsvpSchema = z.object({
  slug: z.string().min(1).max(100),
  name: z.string().trim().min(2).max(60),
  status: z.enum(["HADIR", "TIDAK_HADIR", "RAGU"]),
  message: z
    .string()
    .trim()
    .max(500)
    .transform((val) => (val.length === 0 ? undefined : val))
    .optional(),
});

export type RsvpResult =
  | { ok: true }
  | { ok: false; error: "VALIDATION" | "RATE_LIMITED" | "NOT_FOUND" | "SERVER" };

export async function submitRsvp(formData: FormData): Promise<RsvpResult> {
  const rawMessage = formData.get("message");
  const parsed = RsvpSchema.safeParse({
    slug: formData.get("slug"),
    name: formData.get("name"),
    status: formData.get("status"),
    message: typeof rawMessage === "string" ? rawMessage : undefined,
  });
  if (!parsed.success) return { ok: false, error: "VALIDATION" };

  const ip = (await headers()).get("x-forwarded-for") ?? "unknown";
  if (!(await rateLimit(`rsvp:${ip}`, 5, 60))) {
    return { ok: false, error: "RATE_LIMITED" };
  }

  if (!process.env.DATABASE_URL) {
    if (!findDummyInvitation(parsed.data.slug)) {
      return { ok: false, error: "NOT_FOUND" };
    }
    DUMMY_RSVPS.unshift({
      id: `dummy-rsvp-${Date.now()}`,
      slug: parsed.data.slug,
      name: parsed.data.name,
      status: parsed.data.status,
      message: parsed.data.message ?? null,
      createdAt: new Date(),
    });
    revalidatePath("/");
    revalidatePath(`/${parsed.data.slug}`);
    return { ok: true };
  }

  try {
    const invitation = await db.invitation.findUnique({
      where: { slug: parsed.data.slug },
      select: { slug: true },
    });
    if (!invitation) return { ok: false, error: "NOT_FOUND" };

    await db.rsvp.create({
      data: {
        slug: parsed.data.slug,
        name: parsed.data.name,
        status: parsed.data.status,
        message: parsed.data.message ?? null,
      },
    });
    revalidatePath("/");
    revalidatePath(`/${parsed.data.slug}`);
    return { ok: true };
  } catch {
    return { ok: false, error: "SERVER" };
  }
}
