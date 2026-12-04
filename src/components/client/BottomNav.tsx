"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactElement } from "react";

interface NavItem {
  readonly id: string;
  readonly label: string;
  readonly icon: ReactElement;
}

interface BottomNavProps {
  readonly basePath?: string;
  readonly guestName?: string | null;
}

const NAV_ITEMS: readonly NavItem[] = [
  {
    id: "home",
    label: "Beranda",
    icon: (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-[18px] w-[18px]"
      >
        <path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z" />
        <path d="M12 15l-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z" />
        <path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0" />
        <path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5" />
      </svg>
    ),
  },
  {
    id: "acara",
    label: "Acara",
    icon: (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-[18px] w-[18px]"
      >
        <circle cx="12" cy="12" r="5" />
        <ellipse cx="12" cy="12" rx="10.5" ry="3.5" transform="rotate(-22 12 12)" />
        <circle cx="18.5" cy="5.5" r="1" fill="currentColor" stroke="none" />
      </svg>
    ),
  },
  {
    id: "galeri",
    label: "Galeri",
    icon: (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-[18px] w-[18px]"
      >
        <path d="M12 3l1.9 4.6L18.5 9.5l-4.6 1.9L12 16l-1.9-4.6L5.5 9.5l4.6-1.9L12 3z" />
        <path d="M5 17l.9 2.1L8 20l-2.1.9L5 23l-.9-2.1L2 20l2.1-.9L5 17z" />
        <path d="M19 15l.7 1.6L21.3 17l-1.6.7L19 19.3l-.7-1.6L16.7 17l1.6-.7L19 15z" />
      </svg>
    ),
  },
  {
    id: "rsvp",
    label: "Ucapan",
    icon: (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-[18px] w-[18px]"
      >
        <path d="M13 7 9 3 5 7l4 4" />
        <path d="m17 11 4 4-4 4-4-4" />
        <path d="m8 12 4 4 6-6-4-4Z" />
        <path d="m16 8 3-3" />
        <path d="M9 21a6 6 0 0 0-6-6" />
      </svg>
    ),
  },
  {
    id: "family",
    label: "Family",
    icon: (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-[18px] w-[18px]"
      >
        <circle cx="9" cy="9" r="4.5" />
        <rect x="6" y="7" width="6" height="3.2" rx="1.6" />
        <path d="M4 19c1-2.5 2.8-3.8 5-3.8s4 1.3 5 3.8" />
        <circle cx="17.5" cy="10.5" r="3" />
        <path d="M15.5 18.5c.6-1.6 1.7-2.4 3-2.4 1.1 0 2 .6 2.5 1.8" />
      </svg>
    ),
  },
];

function buildFamilyHref(basePath: string, guestName: string | null): string {
  const prefix = basePath === "/" ? "" : basePath;
  if (!guestName) return `${prefix}/family`;
  const params = new URLSearchParams({ to: guestName });
  return `${prefix}/family?${params.toString()}`;
}

function buildSectionHref(
  basePath: string,
  sectionId: string,
  guestName: string | null
): string {
  const params = new URLSearchParams();
  params.set("open", "1");
  if (guestName) params.set("to", guestName);
  return `${basePath}?${params.toString()}#${sectionId}`;
}

export function BottomNav({ basePath = "/", guestName = null }: BottomNavProps) {
  const pathname = usePathname();
  // REFACTOR: Null-safe pathname check for edge/test environments where usePathname() may be null.
  const isFamilyPage = pathname?.endsWith("/family") ?? false;
  const [activeSectionId, setActiveSectionId] = useState<string>("home");

  useEffect(() => {
    if (isFamilyPage) return;

    const sectionIds = ["home", "acara", "galeri", "rsvp"];
    const sections = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);
    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSectionId(entry.target.id);
          }
        }
      },
      { rootMargin: "-30% 0px -55% 0px" }
    );

    for (const section of sections) {
      observer.observe(section);
    }
    return () => observer.disconnect();
  }, [isFamilyPage]);

  const activeId = isFamilyPage ? "family" : activeSectionId;
  const familyHref = buildFamilyHref(basePath, guestName);

  const itemClassName = (isActive: boolean) =>
    `flex min-h-[44px] flex-col items-center justify-center gap-0.5 rounded-2xl px-1 py-1 text-[10px] leading-tight font-semibold transition active:scale-95 ${
      isActive
        ? "bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 shadow-sm"
        : "text-slate-300 hover:bg-white/10"
    }`;

  return (
    <nav
      aria-label="Navigasi bagian undangan"
      className="fixed bottom-0 left-1/2 z-40 w-full max-w-[430px] -translate-x-1/2 border-t border-white/10 bg-[#07051a]/55 px-1.5 pt-1 pb-[max(0.4rem,env(safe-area-inset-bottom))] backdrop-blur-md"
    >
      <ul className="grid grid-cols-5 gap-1 text-center">
        {NAV_ITEMS.map((item) => {
          const isActive = activeId === item.id;
          if (item.id === "family") {
            return (
              <li key={item.id}>
                <Link
                  href={familyHref}
                  prefetch
                  className={itemClassName(isActive)}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </Link>
              </li>
            );
          }

          if (isFamilyPage) {
            return (
              <li key={item.id}>
                <Link
                  href={buildSectionHref(basePath, item.id, guestName)}
                  prefetch
                  className={itemClassName(isActive)}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </Link>
              </li>
            );
          }

          return (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                onClick={() => setActiveSectionId(item.id)}
                className={itemClassName(isActive)}
              >
                {item.icon}
                <span>{item.label}</span>
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
