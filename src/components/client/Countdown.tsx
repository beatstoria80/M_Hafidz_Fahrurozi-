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
    <ul className="grid grid-cols-4 gap-2 sm:gap-3" aria-live="off">
      {items.map((item) => (
        <li
          key={item.label}
          className="flex flex-col items-center rounded-2xl border border-white/20 bg-white/10 px-3 py-2.5 backdrop-blur-sm"
        >
          <span className="font-mono text-xl font-bold tabular-nums sm:text-2xl">
            {item.value}
          </span>
          <span className="text-[11px] tracking-wide uppercase opacity-80">
            {item.label}
          </span>
        </li>
      ))}
    </ul>
  );
}
