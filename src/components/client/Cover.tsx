"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type TouchEvent,
  type WheelEvent,
} from "react";
import type { InvitationConfig } from "@/lib/invitation";
import { MusicPlayer } from "@/components/client/MusicPlayer";

type StagePhase = "idle" | "launching" | "opened";

const LOOP_START_SEC = 1.0;
const LOOP_END_SEC = 5.0;
const LAUNCH_START_SEC = 5.0;
const LAUNCH_END_SEC = 12.5;

interface CoverProps {
  readonly invitation: InvitationConfig;
  readonly guestName: string | null;
  readonly children?: ReactNode;
}

export function Cover({ invitation, guestName, children }: CoverProps) {
  const [phase, setPhase] = useState<StagePhase>("idle");
  const [launchProgress, setLaunchProgress] = useState<number>(0);
  const openingVideoRef = useRef<HTMLVideoElement | null>(null);
  const touchStartYRef = useRef<number | null>(null);

  const displayNames = invitation.people.map((p) => p.fullName).join(" & ");

  const triggerLaunch = useCallback(() => {
    if (phase !== "idle") return;
    setPhase("launching");
    setLaunchProgress(0);

    const video = openingVideoRef.current;
    if (video) {
      if (video.currentTime < LAUNCH_START_SEC) {
        video.currentTime = LAUNCH_START_SEC;
      }
      void video.play().catch(() => {
        setPhase("opened");
      });
    }
  }, [phase]);

  const replayIntro = useCallback(() => {
    setLaunchProgress(0);
    setPhase("idle");
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);

  useEffect(() => {
    if (phase === "opened") return;

    const video = openingVideoRef.current;
    if (!video) return;

    const ensureLoopStart = () => {
      if (phase === "idle" && video.currentTime < LOOP_START_SEC) {
        video.currentTime = LOOP_START_SEC;
      }
      void video.play().catch(() => undefined);
    };

    if (video.readyState >= 1) {
      ensureLoopStart();
    } else {
      video.addEventListener("loadedmetadata", ensureLoopStart, { once: true });
    }

    let rafId = 0;
    const monitorFrame = () => {
      const current = video.currentTime;
      if (phase === "idle") {
        if (current >= LOOP_END_SEC || current < LOOP_START_SEC - 0.15) {
          video.currentTime = LOOP_START_SEC;
        }
      } else if (phase === "launching") {
        const ratio = Math.min(
          1,
          Math.max(0, (current - LAUNCH_START_SEC) / (LAUNCH_END_SEC - LAUNCH_START_SEC))
        );
        setLaunchProgress(Math.round(ratio * 100));
        if (current >= LAUNCH_END_SEC || video.ended) {
          setPhase("opened");
          return;
        }
      }
      rafId = window.requestAnimationFrame(monitorFrame);
    };

    rafId = window.requestAnimationFrame(monitorFrame);

    return () => {
      window.cancelAnimationFrame(rafId);
      video.removeEventListener("loadedmetadata", ensureLoopStart);
    };
  }, [phase]);

  // Safety timeout if mobile network buffers during launching phase
  useEffect(() => {
    if (phase !== "launching") return;
    const timer = window.setTimeout(() => {
      setPhase("opened");
    }, 11000);
    return () => window.clearTimeout(timer);
  }, [phase]);

  // Keyboard support for desktop testing (ArrowDown / PageDown / Space)
  useEffect(() => {
    if (phase !== "idle") return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (
        event.key === "ArrowDown" ||
        event.key === "PageDown" ||
        event.key === " "
      ) {
        event.preventDefault();
        triggerLaunch();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [phase, triggerLaunch]);

  const handleWheel = (event: WheelEvent<HTMLElement>) => {
    if (phase === "idle" && event.deltaY > 12) {
      triggerLaunch();
    }
  };

  const handleTouchStart = (event: TouchEvent<HTMLElement>) => {
    touchStartYRef.current = event.touches[0]?.clientY ?? null;
  };

  const handleTouchMove = (event: TouchEvent<HTMLElement>) => {
    if (phase !== "idle" || touchStartYRef.current === null) return;
    const currentY = event.touches[0]?.clientY ?? touchStartYRef.current;
    if (touchStartYRef.current - currentY > 24) {
      touchStartYRef.current = null;
      triggerLaunch();
    }
  };

  if (phase === "opened") {
    return (
      <>
        {/* Fixed Space & Rocket cosmic ambient backdrop */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-y-0 left-1/2 z-0 w-full max-w-[430px] -translate-x-1/2 overflow-hidden bg-[#050816]"
        >
          <video
            src="/animasi_rocket.mp4"
            autoPlay
            loop
            muted
            playsInline
            preload="auto"
            disablePictureInPicture
            className="h-full w-full object-cover opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#050816]/80 via-[#070d24]/60 to-[#050816]/90" />
        </div>

        {/* Replay intro pill */}
        <div className="pointer-events-none fixed top-0 left-1/2 z-30 flex w-full max-w-[430px] -translate-x-1/2 justify-end px-4 pt-[max(0.75rem,env(safe-area-inset-top))]">
          <button
            type="button"
            onClick={replayIntro}
            className="pointer-events-auto inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-white/20 bg-slate-950/75 px-3.5 py-1.5 text-[11px] font-semibold text-amber-200 shadow-lg backdrop-blur-md transition active:scale-95 hover:bg-slate-900"
          >
            <span aria-hidden="true">↺</span>
            <span>Ulangi Intro</span>
          </button>
        </div>

        <div className="relative z-10">{children}</div>
        <MusicPlayer musicUrl={invitation.musicUrl} autoStart />
      </>
    );
  }

  return (
    <main
      onWheel={handleWheel}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      className="relative mx-auto flex min-h-dvh w-full max-w-[430px] touch-none select-none flex-col justify-between overflow-hidden bg-[#050816] text-white shadow-2xl"
    >
      <video
        ref={openingVideoRef}
        src="/Amasi_opening.mp4"
        autoPlay
        muted
        playsInline
        preload="auto"
        disablePictureInPicture
        className="absolute inset-0 h-full w-full object-cover"
      />

      {/* Gradient scrims keeping character visible in center */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-slate-950/80 via-transparent to-slate-950/90"
      />

      {/* Top HUD */}
      <header className="relative z-10 flex items-start justify-between gap-3 px-5 pt-[max(1.5rem,env(safe-area-inset-top))]">
        <div>
          <span className="inline-block rounded-full border border-amber-300/35 bg-slate-950/55 px-3 py-1 text-[10px] font-semibold tracking-[0.22em] uppercase text-amber-300 backdrop-blur-md">
            {invitation.eventTitle ?? invitation.eventType}
          </span>
          <h1 className="mt-2 font-serif text-2xl leading-tight font-semibold text-white drop-shadow">
            {displayNames}
          </h1>
        </div>

        {phase === "launching" && (
          <button
            type="button"
            onClick={() => setPhase("opened")}
            className="min-h-[38px] shrink-0 rounded-full border border-white/25 bg-slate-950/65 px-3.5 py-1.5 text-xs font-semibold text-white/90 backdrop-blur-md transition active:scale-95"
          >
            Lewati ›
          </button>
        )}
      </header>

      {/* Bottom Interactive Video Trigger */}
      <section className="relative z-10 px-5 pb-[max(2rem,env(safe-area-inset-bottom))]">
        {phase === "idle" ? (
          <div className="flex flex-col items-center gap-4 text-center">
            <div className="w-full rounded-3xl border border-white/15 bg-slate-950/65 px-5 py-4 backdrop-blur-xl">
              <p className="text-[10px] font-semibold tracking-[0.2em] uppercase text-sky-200/80">
                Kepada Yth. Bapak/Ibu/Saudara/i
              </p>
              {/* React meng-escape teks otomatis, jangan pakai dangerouslySetInnerHTML */}
              <p className="mt-1 text-lg font-semibold text-amber-200">
                {guestName ?? "Tamu Undangan"}
              </p>
            </div>

            <button
              type="button"
              onClick={triggerLaunch}
              className="group flex min-h-[52px] w-full items-center justify-center gap-3 rounded-full border border-amber-300/50 bg-gradient-to-r from-amber-400 to-orange-500 px-6 py-3 text-sm font-bold tracking-wide text-slate-950 shadow-[0_0_28px_rgba(251,191,36,0.35)] transition active:scale-[0.98]"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                className="h-4 w-4 animate-bounce"
              >
                <path d="M12 19V5M5 12l7-7 7 7" />
              </svg>
              <span>Scroll / Geser ke Atas</span>
            </button>
          </div>
        ) : (
          <div className="rounded-3xl border border-white/15 bg-slate-950/75 p-4 backdrop-blur-xl">
            <div className="flex items-center justify-between text-xs font-semibold text-amber-200">
              <span>Meluncur ke Ruang Angkasa...</span>
              <span className="font-mono tabular-nums">{launchProgress}%</span>
            </div>
            <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-white/15">
              <div
                className="h-full rounded-full bg-gradient-to-r from-amber-300 via-orange-400 to-rose-400 transition-all duration-150"
                style={{ width: `${launchProgress}%` }}
              />
            </div>
          </div>
        )}
      </section>
    </main>
  );
}
