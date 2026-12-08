const DEFAULT_SITE_URL = "https://www.undanganceria.fun";

export const DEFAULT_OG_IMAGE_PATH = "/robot-ceria-anak-hati.png";

export function getSiteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (!raw) return DEFAULT_SITE_URL;
  try {
    const parsed = new URL(raw);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.origin;
    }
  } catch {
    return DEFAULT_SITE_URL;
  }
  return DEFAULT_SITE_URL;
}

export function getMetadataBase(): URL {
  return new URL(getSiteUrl());
}
