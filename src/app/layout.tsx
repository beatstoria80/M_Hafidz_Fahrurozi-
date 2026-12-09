import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Fredoka, Nunito } from "next/font/google";
import { DEFAULT_OG_IMAGE_PATH, getMetadataBase, getSiteUrl } from "@/lib/site";
import "./globals.css";

const nunito = Nunito({
  variable: "--font-nunito",
  subsets: ["latin"],
  display: "swap",
});

const fredoka = Fredoka({
  variable: "--font-fredoka",
  subsets: ["latin"],
  display: "swap",
});

const siteUrl = getSiteUrl();
const googleVerification = process.env.GOOGLE_SITE_VERIFICATION?.trim();

const siteStructuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      name: "Undangan Ceria",
      url: siteUrl,
    },
    {
      "@type": "WebPage",
      url: siteUrl,
      name: "Walimatul Khitan — Muhammad Hafidz Fahrurozi",
      description:
        "Undangan Walimatul Khitan Muhammad Hafidz Fahrurozi — 20 Desember 2026.",
      primaryImageOfPage: {
        "@type": "ImageObject",
        url: `${siteUrl}${DEFAULT_OG_IMAGE_PATH}`,
      },
      thumbnailUrl: `${siteUrl}${DEFAULT_OG_IMAGE_PATH}`,
    },
  ],
};

export const metadata: Metadata = {
  metadataBase: getMetadataBase(),
  title: "Walimatul Khitan — Muhammad Hafidz Fahrurozi",
  description:
    "Undangan Walimatul Khitan Muhammad Hafidz Fahrurozi — 20 Desember 2026.",
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    title: "Walimatul Khitan — Muhammad Hafidz Fahrurozi",
    description:
      "Undangan Walimatul Khitan Muhammad Hafidz Fahrurozi — 20 Desember 2026.",
    url: siteUrl,
    siteName: "Undangan Ceria — Khitanan Hafidz",
    locale: "id_ID",
    type: "website",
    images: [
      {
        url: DEFAULT_OG_IMAGE_PATH,
        alt: "Muhammad Hafidz Fahrurozi",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Walimatul Khitan — Muhammad Hafidz Fahrurozi",
    description:
      "Undangan Walimatul Khitan Muhammad Hafidz Fahrurozi — 20 Desember 2026.",
    images: [DEFAULT_OG_IMAGE_PATH],
  },
  verification: googleVerification ? { google: googleVerification } : undefined,
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Khitanan Hafidz",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0a0823",
};

export default function RootLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <html
      lang="id"
      className={`${nunito.variable} ${fredoka.variable} h-full antialiased`}
    >
      <body className="min-h-dvh bg-[#07051a] text-white">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(siteStructuredData),
          }}
        />
        {children}
      </body>
    </html>
  );
}
