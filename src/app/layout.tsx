import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Playfair_Display, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  display: "swap",
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Walimatul Khitan — Muhammad Hafidz Fahrurozi",
  description:
    "Undangan digital interaktif Walimatul Khitan Muhammad Hafidz Fahrurozi.",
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
  themeColor: "#050816",
};

export default function RootLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <html
      lang="id"
      className={`${plusJakarta.variable} ${playfair.variable} h-full antialiased`}
    >
      <body className="min-h-dvh bg-[#03050f] text-slate-50">{children}</body>
    </html>
  );
}
