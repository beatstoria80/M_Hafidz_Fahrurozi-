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

interface CoverProps {
  readonly invitation: InvitationConfig;
  readonly guestName?: string | null;
  readonly children?: ReactNode;
}

export function Cover({ invitation, children }: CoverProps) {
  const [phase, setPhase] = useState<StagePhase>("idle");
  const openingVideoRef = useRef<HTMLVideoElement | null>(null);
  const touchStartYRef = useRef<number | null>(null);

  const displayNames = invitation.people.map((p) => p.fullName).join(" & ");

  const triggerLaunch = useCallback(() => {
    if (phase !== "idle") return;
    setPhase("launching");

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

    const handleEnded = () => {
      if (phase === "launching") {
        setPhase("opened");
      }
    };
    video.addEventListener("ended", handleEnded);

    let rafId = 0;
    const monitorFrame = () => {
      const current = video.currentTime;
      if (phase === "idle") {
        if (current >= LOOP_END_SEC || current < LOOP_START_SEC - 0.15) {
          video.currentTime = LOOP_START_SEC;
        }
      } else if (phase === "launching") {
        const hasDuration = Number.isFinite(video.duration) && video.duration > 0;
        if (video.ended || (hasDuration && current >= video.duration - 0.12)) {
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
      video.removeEventListener("ended", handleEnded);
    };
  }, [phase]);

  // Safety fallback if slow network buffers during 5s -> 20s playback
  useEffect(() => {
    if (phase !== "launching") return;
    const timer = window.setTimeout(() => {
      setPhase("opened");
    }, 18000);
    return () => window.clearTimeout(timer);
  }, [phase]);

  // Keyboard scroll trigger for desktop testing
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
    if (phase === "idle" && event.deltaY > 10) {
      triggerLaunch();
    }
  };

  const handleTouchStart = (event: TouchEvent<HTMLElement>) => {
    touchStartYRef.current = event.touches[0]?.clientY ?? null;
  };

  const handleTouchMove = (event: TouchEvent<HTMLElement>) => {
    if (phase !== "idle" || touchStartYRef.current === null) return;
    const currentY = event.touches[0]?.clientY ?? touchStartYRef.current;
    if (touchStartYRef.current - currentY > 20) {
      touchStartYRef.current = null;
      triggerLaunch();
    }
  };

  if (phase === "opened") {
    return (
      <>
        {/* Final space scene backdrop */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-y-0 left-1/2 z-0 w-full max-w-[430px] -translate-x-1/2 overflow-hidden bg-[#0a0823] bg-cover bg-center"
          style={{ backgroundImage: "url('/images/space-bg.png')" }}
        >
          <video
            src="/animasi_rocket.mp4"
            poster="/images/space-bg.png"
            autoPlay
            loop
            muted
            playsInline
            preload="auto"
            disablePictureInPicture
            className="h-full w-full object-cover opacity-70"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#08061c]/55 via-[#0b0924]/40 to-[#060416]/80" />
        </div>

        {/* Replay intro button */}
        <div className="pointer-events-none fixed top-0 left-1/2 z-30 flex w-full max-w-[430px] -translate-x-1/2 justify-end px-4 pt-[max(0.75rem,env(safe-area-inset-top))]">
          <button
            type="button"
            onClick={replayIntro}
            className="pointer-events-auto inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-white/20 bg-slate-950/70 px-3.5 py-1.5 text-[11px] font-semibold text-amber-200 shadow-lg backdrop-blur-md transition active:scale-95 hover:bg-slate-900"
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

      {/* Top centered name with wide balanced kerning */}
      <header
        className={`relative z-10 flex w-full justify-center px-6 pt-[max(2rem,env(safe-area-inset-top))] transition-opacity duration-500 ${
          phase === "launching" ? "opacity-0" : "opacity-100"
        }`}
      >
        <h1 className="w-full text-center font-sans text-[13px] leading-relaxed font-semibold tracking-[0.26em] uppercase text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.45)] sm:text-sm">
          {displayNames}
        </h1>
      </header>

      {/* Bottom animated upward chevron icon only */}
      <div
        className={`relative z-10 flex w-full justify-center pb-[max(2.25rem,env(safe-area-inset-bottom))] transition-opacity duration-300 ${
          phase === "launching" ? "pointer-events-none opacity-0" : "opacity-100"
        }`}
      >
        <button
          type="button"
          onClick={triggerLaunch}
          aria-label="Scroll ke atas untuk melanjutkan"
          className="flex min-h-[56px] min-w-[56px] flex-col items-center justify-center rounded-full text-white/95 drop-shadow-[0_2px_8px_rgba(0,0,0,0.65)] focus:outline-none"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="animate-chevron-rise h-6 w-6"
          >
            <path d="M6 15l6-6 6 6" />
          </svg>
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="animate-chevron-rise-delayed -mt-3 h-6 w-6 text-white/75"
          >
            <path d="M6 15l6-6 6 6" />
          </svg>
        </button>
      </div>
    </main>
  );
}
