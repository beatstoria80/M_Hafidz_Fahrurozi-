"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { isConstantTimeMatch } from "@/lib/auth";

const ADMIN_COOKIE_NAME = "inv_admin_session";

const TokenSchema = z.object({
  token: z.string().trim().min(1).max(256),
});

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
  redirect("/admin");
}
