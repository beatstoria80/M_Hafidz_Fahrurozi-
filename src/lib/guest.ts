import { z } from "zod";

const GuestSchema = z
  .string()
  .trim()
  .min(1)
  .max(60)
  .regex(/^[\p{L}\p{N}\s.'-]+$/u);

export function parseGuestName(
  raw: string | string[] | undefined
): string | null {
  const value = Array.isArray(raw) ? raw[0] : raw;
  if (!value) return null;
  const parsed = GuestSchema.safeParse(value);
  return parsed.success ? parsed.data : null;
}
