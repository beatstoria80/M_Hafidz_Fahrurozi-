import { z } from "zod";

export const EventTypeSchema = z.enum(["wedding", "khitan", "aqiqah", "birthday"]);
export type EventType = z.infer<typeof EventTypeSchema>;

export const PersonSchema = z.object({
  id: z.string().min(1),
  fullName: z.string().min(1),
  nickname: z.string().min(1),
  parentsNote: z.string(),
  photoUrl: z.string().min(1),
});
export type Person = z.infer<typeof PersonSchema>;

export const EventScheduleSchema = z.object({
  title: z.string().min(1),
  startsAtIso: z.string().min(1),
  timeLabel: z.string().min(1),
  venueName: z.string().min(1),
  address: z.string().min(1),
  mapsUrl: z.string().url(),
  mapsEmbedUrl: z.string().url().optional(),
});
export type EventSchedule = z.infer<typeof EventScheduleSchema>;

export const InvitationConfigSchema = z.object({
  slug: z.string().min(1),
  eventType: EventTypeSchema,
  themeId: z.string().min(1),
  eventTitle: z.string().min(1).optional(),
  people: z.array(PersonSchema).min(1),
  schedules: z.array(EventScheduleSchema).min(1),
  gallery: z.array(z.string().min(1)),
  musicUrl: z.string().nullable(),
  whatsappGroupUrl: z.string().url().nullable().optional(),
  openingPrayer: z.string(),
  closingNote: z.string(),
  noindex: z.boolean(),
});

export interface InvitationConfig {
  readonly slug: string;
  readonly eventType: EventType;
  readonly themeId: string;
  readonly eventTitle?: string;
  readonly people: readonly Person[];
  readonly schedules: readonly EventSchedule[];
  readonly gallery: readonly string[];
  readonly musicUrl: string | null;
  readonly whatsappGroupUrl?: string | null;
  readonly openingPrayer: string;
  readonly closingNote: string;
  readonly noindex: boolean;
}
