import { timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE_NAME = "inv_admin_session";

export function isConstantTimeMatch(input: string, expected: string): boolean {
  const a = Buffer.from(input);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export async function isAdminSessionValid(): Promise<boolean> {
  const expectedToken = process.env.ADMIN_TOKEN;
  if (!expectedToken) return false;
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  return Boolean(sessionCookie) && isConstantTimeMatch(sessionCookie ?? "", expectedToken);
}
