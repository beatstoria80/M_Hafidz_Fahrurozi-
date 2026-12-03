import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Fredoka, Nunito } from "next/font/google";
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

export const metadata: Metadata = {
  title: "Walimatul Khitan — Muhammad Hafidz Fahrurozi",
  description:
    "Undangan Walimatul Khitan Muhammad Hafidz Fahrurozi — 20 Desember 2026.",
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
      <body className="min-h-dvh bg-[#07051a] text-white">{children}</body>
    </html>
  );
}
