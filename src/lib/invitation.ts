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

// Enforce http/https protocol on external URLs to block javascript:/data: URI injection.
const HttpUrlSchema = z
  .string()
  .url()
  .refine((value) => {
    try {
      const protocol = new URL(value).protocol;
      return protocol === "https:" || protocol === "http:";
    } catch {
      return false;
    }
  }, "URL must use http or https protocol");

// Allow http(s) URLs or single-slash relative public asset paths (e.g. /photo.png).
export const SafeAssetUrlSchema = z
  .string()
  .trim()
  .min(1)
  .refine((value) => {
    if (value.startsWith("/") && !value.startsWith("//")) return true;
    try {
      const protocol = new URL(value).protocol;
      return protocol === "https:" || protocol === "http:";
    } catch {
      return false;
    }
  }, "Asset URL must start with /, http://, or https://");

export const EventScheduleSchema = z.object({
  title: z.string().min(1),
  startsAtIso: z.string().min(1),
  timeLabel: z.string().min(1),
  venueName: z.string().min(1),
  address: z.string().min(1),
  mapsUrl: HttpUrlSchema,
  mapsEmbedUrl: HttpUrlSchema.optional(),
});
export type EventSchedule = z.infer<typeof EventScheduleSchema>;

export const FamilyMemberSchema = z.object({
  id: z.string().min(1),
  role: z.string().min(1),
  callsign: z.string().min(1),
  name: z.string().min(1),
  note: z.string().optional(),
  photoUrl: SafeAssetUrlSchema.optional(),
});
export type FamilyMember = z.infer<typeof FamilyMemberSchema>;

export const FamilyPhotoSchema = z.object({
  src: SafeAssetUrlSchema,
  caption: z.string().min(1),
});
export type FamilyPhoto = z.infer<typeof FamilyPhotoSchema>;

export const FamilyBioSchema = z.object({
  headline: z.string().min(1),
  biography: z.string().min(1),
  members: z.array(FamilyMemberSchema).min(1),
  album: z.array(FamilyPhotoSchema),
});
export type FamilyBio = z.infer<typeof FamilyBioSchema>;

export const GalleryMediaItemSchema = z.object({
  id: z.string().min(1),
  type: z.enum(["photo", "video"]),
  url: SafeAssetUrlSchema,
  caption: z.string().max(120).optional(),
  aspectRatio: z.number().positive().max(10).optional(),
});
export type GalleryMediaItem = z.infer<typeof GalleryMediaItemSchema>;

export const GiftAccountSchema = z.object({
  id: z.string().min(1),
  bankName: z.string().trim().min(1).max(40),
  accountNumber: z.string().trim().min(4).max(40),
  accountHolder: z.string().trim().min(2).max(80),
  note: z.string().trim().max(160).optional(),
});
export type GiftAccount = z.infer<typeof GiftAccountSchema>;

export const WishReplySchema = z.object({
  reply: z.string().trim().min(1).max(500),
  repliedAtIso: z.string().min(1),
});
export type WishReply = z.infer<typeof WishReplySchema>;

export const InvitationConfigSchema = z.object({
  slug: z.string().min(1),
  eventType: EventTypeSchema,
  themeId: z.string().min(1),
  eventTitle: z.string().min(1).optional(),
  people: z.array(PersonSchema).min(1),
  schedules: z.array(EventScheduleSchema).min(1),
  gallery: z.array(z.string().min(1)),
  galleryMedia: z.array(GalleryMediaItemSchema).optional(),
  gifts: z.array(GiftAccountSchema).optional(),
  wishReplies: z.record(z.string(), WishReplySchema).optional(),
  musicUrl: z.string().nullable(),
  whatsappGroupUrl: HttpUrlSchema.nullable().optional(),
  family: FamilyBioSchema.optional(),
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
  readonly galleryMedia?: readonly GalleryMediaItem[];
  readonly gifts?: readonly GiftAccount[];
  readonly wishReplies?: Readonly<Record<string, WishReply>>;
  readonly musicUrl: string | null;
  readonly whatsappGroupUrl?: string | null;
  readonly family?: FamilyBio;
  readonly openingPrayer: string;
  readonly closingNote: string;
  readonly noindex: boolean;
}
