"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import {
  ADMIN_COOKIE_NAME,
  isAdminSessionValid,
  isConstantTimeMatch,
} from "@/lib/auth";
import { HAFIDZ_INVITATION } from "@/lib/dummy-data";
import {
  SafeAssetUrlSchema,
  type GalleryMediaItem,
  type GiftAccount,
} from "@/lib/invitation";
import {
  initializeAndSeedDatabase,
  updateInvitationConfig,
  type DbMutationResult,
} from "@/lib/invitation-repo";
import { deleteMediaAsset } from "@/lib/media-store";

const TokenSchema = z.object({
  token: z.string().trim().min(1).max(256),
});

const ReplySchema = z.object({
  slug: z.string().min(1).max(100),
  wishId: z.string().min(1).max(120),
  reply: z.string().trim().min(1).max(500),
});

const AddMediaSchema = z.object({
  slug: z.string().min(1).max(100),
  type: z.enum(["photo", "video"]),
  url: SafeAssetUrlSchema,
  caption: z.string().trim().max(120).optional(),
});

const RemoveItemSchema = z.object({
  slug: z.string().min(1).max(100),
  itemId: z.string().min(1).max(120),
});

const AddGiftSchema = z.object({
  slug: z.string().min(1).max(100),
  bankName: z.string().trim().min(1).max(40),
  accountNumber: z.string().trim().min(4).max(40),
  accountHolder: z.string().trim().min(2).max(80),
  note: z.string().trim().max(160).optional(),
});

const UpdateGiftSchema = AddGiftSchema.extend({
  itemId: z.string().min(1).max(120),
});

async function isAdminAuthorized(): Promise<boolean> {
  return isAdminSessionValid();
}

function revalidateAllViews(slug: string): void {
  revalidatePath("/");
  revalidatePath("/family");
  revalidatePath(`/${slug}`);
  revalidatePath(`/${slug}/family`);
  revalidatePath("/admin");
}

function finishAdminMutation(
  result: DbMutationResult,
  slug: string,
  successStatus: string
): never {
  if (!result.ok) {
    redirect(`/admin?status=save_failed&code=${encodeURIComponent(result.code)}`);
  }
  revalidateAllViews(slug);
  redirect(`/admin?status=${encodeURIComponent(successStatus)}`);
}

export async function retryDatabaseSetup(): Promise<void> {
  if (!(await isAdminAuthorized())) redirect("/admin");

  const result = await initializeAndSeedDatabase();
  if (!result.ok) {
    redirect(`/admin?status=db_failed&code=${encodeURIComponent(result.code)}`);
  }
  revalidatePath("/admin");
  revalidatePath("/");
  redirect("/admin?status=db_ready");
}

export async function loginAdmin(formData: FormData): Promise<void> {
  const expected = process.env.ADMIN_TOKEN;
  if (!expected) {
    redirect("/admin?error=missing_config");
  }

  const parsed = TokenSchema.safeParse({
    token: formData.get("token"),
  });

  if (!parsed.success || !isConstantTimeMatch(parsed.data.token, expected)) {
    redirect("/admin?error=invalid_token");
  }

  const cookieStore = await cookies();
  cookieStore.set(ADMIN_COOKIE_NAME, expected, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/admin",
    maxAge: 60 * 60 * 8,
  });

  redirect("/admin");
}

export async function logoutAdmin(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(ADMIN_COOKIE_NAME);
  cookieStore.delete({ name: ADMIN_COOKIE_NAME, path: "/admin" });
  redirect("/admin");
}

export async function replyToWish(formData: FormData): Promise<void> {
  if (!(await isAdminAuthorized())) redirect("/admin");

  const parsed = ReplySchema.safeParse({
    slug: formData.get("slug"),
    wishId: formData.get("wishId"),
    reply: formData.get("reply"),
  });
  if (!parsed.success) redirect("/admin?status=invalid_input");

  const result = await updateInvitationConfig(parsed.data.slug, (current) => ({
    ...current,
    wishReplies: {
      ...(current.wishReplies ?? {}),
      [parsed.data.wishId]: {
        reply: parsed.data.reply,
        repliedAtIso: new Date().toISOString(),
      },
    },
  }));

  finishAdminMutation(result, parsed.data.slug, "replied");
}

export async function addGalleryMedia(formData: FormData): Promise<void> {
  if (!(await isAdminAuthorized())) redirect("/admin");

  const rawCaption = formData.get("caption");
  const parsed = AddMediaSchema.safeParse({
    slug: formData.get("slug"),
    type: formData.get("type"),
    url: formData.get("url"),
    caption: typeof rawCaption === "string" && rawCaption.trim().length > 0 ? rawCaption : undefined,
  });
  if (!parsed.success) redirect("/admin?status=invalid_input");

  const newItem: GalleryMediaItem = {
    id: `${parsed.data.type}-${Date.now()}`,
    type: parsed.data.type,
    url: parsed.data.url,
    caption: parsed.data.caption,
  };

  const result = await updateInvitationConfig(parsed.data.slug, (current) => {
    const baseMedia =
      current.galleryMedia && current.galleryMedia.length > 0
        ? current.galleryMedia
        : (HAFIDZ_INVITATION.galleryMedia ?? []);
    return {
      ...current,
      galleryMedia: [newItem, ...baseMedia],
    };
  });

  finishAdminMutation(result, parsed.data.slug, "media_added");
}

export async function removeGalleryMedia(formData: FormData): Promise<void> {
  if (!(await isAdminAuthorized())) redirect("/admin");

  const parsed = RemoveItemSchema.safeParse({
    slug: formData.get("slug"),
    itemId: formData.get("itemId"),
  });
  if (!parsed.success) redirect("/admin?status=invalid_input");

  let removedMediaId: string | null = null;
  const result = await updateInvitationConfig(parsed.data.slug, (current) => {
    const baseMedia =
      current.galleryMedia && current.galleryMedia.length > 0
        ? current.galleryMedia
        : (HAFIDZ_INVITATION.galleryMedia ?? []);
    const target = baseMedia.find((item) => item.id === parsed.data.itemId);
    if (target?.url.startsWith("/api/media/")) {
      removedMediaId = target.url.slice("/api/media/".length);
    }
    return {
      ...current,
      galleryMedia: baseMedia.filter((item) => item.id !== parsed.data.itemId),
    };
  });

  if (result.ok && removedMediaId) {
    await deleteMediaAsset(removedMediaId);
  }

  finishAdminMutation(result, parsed.data.slug, "media_removed");
}

export async function addGiftAccount(formData: FormData): Promise<void> {
  if (!(await isAdminAuthorized())) redirect("/admin");

  const rawNote = formData.get("note");
  const parsed = AddGiftSchema.safeParse({
    slug: formData.get("slug"),
    bankName: formData.get("bankName"),
    accountNumber: formData.get("accountNumber"),
    accountHolder: formData.get("accountHolder"),
    note: typeof rawNote === "string" && rawNote.trim().length > 0 ? rawNote : undefined,
  });
  if (!parsed.success) redirect("/admin?status=invalid_input");

  const newGift: GiftAccount = {
    id: `gift-${Date.now()}`,
    bankName: parsed.data.bankName,
    accountNumber: parsed.data.accountNumber,
    accountHolder: parsed.data.accountHolder,
    note: parsed.data.note,
  };

  const result = await updateInvitationConfig(parsed.data.slug, (current) => ({
    ...current,
    gifts: [...(current.gifts ?? HAFIDZ_INVITATION.gifts ?? []), newGift],
  }));

  finishAdminMutation(result, parsed.data.slug, "gift_added");
}

export async function updateGiftAccount(formData: FormData): Promise<void> {
  if (!(await isAdminAuthorized())) redirect("/admin");

  const rawNote = formData.get("note");
  const parsed = UpdateGiftSchema.safeParse({
    slug: formData.get("slug"),
    itemId: formData.get("itemId"),
    bankName: formData.get("bankName"),
    accountNumber: formData.get("accountNumber"),
    accountHolder: formData.get("accountHolder"),
    note: typeof rawNote === "string" && rawNote.trim().length > 0 ? rawNote : undefined,
  });
  if (!parsed.success) redirect("/admin?status=invalid_input");

  const result = await updateInvitationConfig(parsed.data.slug, (current) => {
    const existingGifts = current.gifts ?? HAFIDZ_INVITATION.gifts ?? [];
    return {
      ...current,
      gifts: existingGifts.map((gift) =>
        gift.id === parsed.data.itemId
          ? {
              ...gift,
              bankName: parsed.data.bankName,
              accountNumber: parsed.data.accountNumber,
              accountHolder: parsed.data.accountHolder,
              note: parsed.data.note,
            }
          : gift
      ),
    };
  });

  finishAdminMutation(result, parsed.data.slug, "gift_updated");
}

export async function removeGiftAccount(formData: FormData): Promise<void> {
  if (!(await isAdminAuthorized())) redirect("/admin");

  const parsed = RemoveItemSchema.safeParse({
    slug: formData.get("slug"),
    itemId: formData.get("itemId"),
  });
  if (!parsed.success) redirect("/admin?status=invalid_input");

  const result = await updateInvitationConfig(parsed.data.slug, (current) => ({
    ...current,
    gifts: (current.gifts ?? HAFIDZ_INVITATION.gifts ?? []).filter(
      (gift) => gift.id !== parsed.data.itemId
    ),
  }));

  finishAdminMutation(result, parsed.data.slug, "gift_removed");
}
