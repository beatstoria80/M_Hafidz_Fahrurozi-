"use client";

import { useEffect, useState } from "react";

interface CountdownProps {
  readonly targetIso: string;
}

interface Remaining {
  readonly days: number;
  readonly hours: number;
  readonly minutes: number;
  readonly seconds: number;
}

function compute(targetMs: number): Remaining {
  const diff = Math.max(0, targetMs - Date.now());
  return {
    days: Math.floor(diff / 86_400_000),
    hours: Math.floor((diff % 86_400_000) / 3_600_000),
    minutes: Math.floor((diff % 3_600_000) / 60_000),
    seconds: Math.floor((diff % 60_000) / 1000),
  };
}

export function Countdown({ targetIso }: CountdownProps) {
  // null saat SSR agar tidak terjadi hydration mismatch
  const [remaining, setRemaining] = useState<Remaining | null>(null);

  useEffect(() => {
    const target = new Date(targetIso).getTime();
    const tick = () => setRemaining(compute(target));
    const initialId = window.setTimeout(tick, 0);
    const intervalId = window.setInterval(tick, 1000);
    return () => {
      window.clearTimeout(initialId);
      window.clearInterval(intervalId);
    };
  }, [targetIso]);

  const pad = (n: number): string => String(n).padStart(2, "0");

  const items: readonly { readonly label: string; readonly value: string }[] = [
    { label: "Hari", value: remaining ? pad(remaining.days) : "--" },
    { label: "Jam", value: remaining ? pad(remaining.hours) : "--" },
    { label: "Menit", value: remaining ? pad(remaining.minutes) : "--" },
    { label: "Detik", value: remaining ? pad(remaining.seconds) : "--" },
  ];

  return (
    <ul className="grid grid-cols-4 gap-2 text-center" aria-live="off">
      {items.map((item) => (
        <li
          key={item.label}
          className="flex flex-col items-center rounded-2xl border-[1.5px] border-amber-300/70 bg-transparent px-1 py-2 shadow-[0_0_12px_rgba(251,191,36,0.2)] sm:py-2.5"
        >
          <span className="font-serif text-2xl font-semibold tabular-nums text-amber-200 drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)] sm:text-3xl">
            {item.value}
          </span>
          <span className="mt-0.5 text-[9px] font-bold tracking-[0.16em] uppercase text-white/90 drop-shadow sm:text-[10px]">
            {item.label}
          </span>
        </li>
      ))}
    </ul>
  );
}
