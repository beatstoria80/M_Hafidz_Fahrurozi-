import type { MetadataRoute } from "next";
import { PRIMARY_INVITATION_SLUG } from "@/lib/dummy-data";
import { getSiteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = getSiteUrl();

  return [
    {
      url: `${siteUrl}/`,
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: `${siteUrl}/family`,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${siteUrl}/${PRIMARY_INVITATION_SLUG}`,
      changeFrequency: "daily",
      priority: 0.7,
    },
    {
      url: `${siteUrl}/${PRIMARY_INVITATION_SLUG}/family`,
      changeFrequency: "weekly",
      priority: 0.6,
    },
  ];
}
