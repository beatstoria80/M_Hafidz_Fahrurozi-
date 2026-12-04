"use client";

import Image from "next/image";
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
import { HAFIDZ_INVITATION } from "@/lib/dummy-data";
import { MusicPlayer } from "@/components/client/MusicPlayer";
import { TopMenu } from "@/components/client/TopMenu";

type StagePhase = "idle" | "launching" | "opened";

const LOOP_START_SEC = 1.0;
const LOOP_END_SEC = 5.0;
const LAUNCH_START_SEC = 5.0;
const LAUNCH_END_SEC = 15.5;
const OPENING_FALLBACK_IMAGE = "/Bocah%20dan%20Robot%20Mecha%20Raksasa.png";

interface CoverProps {
  readonly invitation: InvitationConfig;
  readonly guestName?: string | null;
  readonly initialOpened?: boolean;
  readonly children?: ReactNode;
}

export function Cover({
  invitation,
  initialOpened = false,
  children,
}: CoverProps) {
  const [phase, setPhase] = useState<StagePhase>(
    initialOpened ? "opened" : "idle"
  );
  const [isOpeningVideoReady, setIsOpeningVideoReady] = useState<boolean>(false);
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
    setIsOpeningVideoReady(false);
    setPhase("idle");
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      if (url.searchParams.has("open") || url.hash) {
        url.searchParams.delete("open");
        url.hash = "";
        window.history.replaceState(null, "", url.pathname + url.search);
      }
      window.scrollTo({ top: 0, behavior: "instant" });
    }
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

    const handleReady = () => {
      if (video.currentTime >= LOOP_START_SEC - 0.1) {
        setIsOpeningVideoReady(true);
      }
    };
    const handleEnded = () => {
      if (phase === "launching") {
        setPhase("opened");
      }
    };
    video.addEventListener("playing", handleReady);
    video.addEventListener("canplay", handleReady);
    video.addEventListener("ended", handleEnded);

    let rafId = 0;
    const monitorFrame = () => {
      const current = video.currentTime;
      if (phase === "idle") {
        if (current >= LOOP_END_SEC || current < LOOP_START_SEC - 0.15) {
          video.currentTime = LOOP_START_SEC;
        }
        if (video.readyState >= 2 && current >= LOOP_START_SEC - 0.1) {
          setIsOpeningVideoReady(true);
        }
      } else if (phase === "launching") {
        const hasDuration = Number.isFinite(video.duration) && video.duration > 0;
        if (
          video.ended ||
          current >= LAUNCH_END_SEC ||
          (hasDuration && current >= video.duration - 0.12)
        ) {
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
      video.removeEventListener("playing", handleReady);
      video.removeEventListener("canplay", handleReady);
      video.removeEventListener("ended", handleEnded);
    };
  }, [phase]);

  // Safety fallback if slow network buffers during 5s -> 15.5s playback
  useEffect(() => {
    if (phase !== "launching") return;
    const timer = window.setTimeout(() => {
      setPhase("opened");
    }, 13000);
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
            className="h-full w-full object-cover opacity-100"
          />
          <div className="pointer-events-none absolute inset-0 bg-black/15" />
        </div>

        {/* Top navigation bar: left burger menu (Gift & Login Admin) + right replay button */}
        <div className="pointer-events-none fixed top-0 left-1/2 z-30 flex w-full max-w-[430px] -translate-x-1/2 items-center justify-between px-4 pt-[max(0.75rem,env(safe-area-inset-top))]">
          <TopMenu gifts={invitation.gifts ?? HAFIDZ_INVITATION.gifts ?? []} />
          <button
            type="button"
            onClick={replayIntro}
            className="pointer-events-auto inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-white/15 bg-black/30 px-3.5 py-1.5 text-[11px] font-semibold text-amber-200 backdrop-blur-md transition active:scale-95 hover:bg-black/45"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-3.5 w-3.5"
            >
              <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
              <path d="M3 3v5h5" />
            </svg>
            <span>Ulangi</span>
          </button>
        </div>

        <div className="relative">{children}</div>
        <MusicPlayer musicUrl={invitation.musicUrl} autoStart />
      </>
    );
  }

  return (
    <>
      {/* Pre-buffer rocket space loop as soon as launch begins so transition to dashboard has zero gap */}
      {phase === "launching" && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-y-0 left-1/2 z-0 w-full max-w-[430px] -translate-x-1/2 overflow-hidden opacity-0"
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
            className="h-full w-full object-cover"
          />
        </div>
      )}

      <main
        onWheel={handleWheel}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        className="relative z-10 mx-auto flex min-h-dvh w-full max-w-[430px] touch-none select-none flex-col justify-between overflow-hidden bg-white text-[#191347] shadow-2xl"
      >
      {/* Instant mecha + Hafidz visual while opening video buffers */}
      <Image
        src={OPENING_FALLBACK_IMAGE}
        alt={displayNames}
        fill
        priority
        unoptimized
        className="pointer-events-none object-contain object-center px-3 pt-20 pb-16"
      />

      <video
        ref={openingVideoRef}
        src="/Amasi_opening.mp4"
        poster={OPENING_FALLBACK_IMAGE}
        autoPlay
        muted
        playsInline
        preload="auto"
        disablePictureInPicture
        className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${
          isOpeningVideoReady ? "opacity-100" : "opacity-0"
        }`}
      />

      {/* Top centered animated name with larger scale & high contrast on white video background */}
      <header
        className={`relative z-10 flex w-full justify-center px-4 pt-[max(1.5rem,env(safe-area-inset-top))] transition-opacity duration-500 ${
          phase === "launching" ? "opacity-0" : "opacity-100"
        }`}
      >
        <h1 className="animate-opening-title w-full text-balance bg-gradient-to-r from-[#141038] via-[#1d4ed8] to-[#be123c] bg-clip-text text-center font-serif text-[clamp(1.3rem,5.4vw,1.75rem)] leading-[1.16] font-bold tracking-[0.08em] uppercase text-transparent drop-shadow-[0_2px_10px_rgba(255,255,255,0.95)]">
          {displayNames}
        </h1>
      </header>

      {/* Bottom animated upward chevron icon only */}
      <div
        className={`relative z-10 flex w-full justify-center pb-[max(1.5rem,env(safe-area-inset-bottom))] transition-opacity duration-300 ${
          phase === "launching" ? "pointer-events-none opacity-0" : "opacity-100"
        }`}
      >
        <button
          type="button"
          onClick={triggerLaunch}
          aria-label="Scroll ke atas untuk melanjutkan"
          className="flex min-h-[56px] min-w-[56px] flex-col items-center justify-center rounded-full text-[#191347] focus:outline-none"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="animate-chevron-rise h-7 w-7"
          >
            <path d="M6 15l6-6 6 6" />
          </svg>
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="animate-chevron-rise-delayed -mt-3.5 h-7 w-7 text-[#191347]/60"
          >
            <path d="M6 15l6-6 6 6" />
          </svg>
        </button>
      </div>
    </main>
    </>
  );
}
