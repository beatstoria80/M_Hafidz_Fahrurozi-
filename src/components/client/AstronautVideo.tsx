"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

interface AstronautVideoProps {
  readonly className?: string;
}

function isAppleSafari(): boolean {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent;
  return /safari/i.test(ua) && !/chrome|chromium|crios|fxios|android/i.test(ua);
}

const emptySubscribe = () => () => undefined;

function getShouldUseCanvasFallback(): boolean {
  if (typeof document === "undefined") return false;
  const probe = document.createElement("video");
  const canPlayWebm = probe.canPlayType('video/webm; codecs="vp9"') !== "";
  return isAppleSafari() || !canPlayWebm;
}

export function AstronautVideo({ className = "" }: AstronautVideoProps) {
  const prefersCanvasFallback = useSyncExternalStore(
    emptySubscribe,
    getShouldUseCanvasFallback,
    () => false
  );
  const [webmFailed, setWebmFailed] = useState(false);
  const useCanvasFallback = prefersCanvasFallback || webmFailed;
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const webmVideoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (useCanvasFallback) return;
    const webmVideo = webmVideoRef.current;
    if (!webmVideo) return;
    void webmVideo.play().catch(() => undefined);
  }, [useCanvasFallback]);

  useEffect(() => {
    if (!useCanvasFallback) return;
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;

    let rafId = 0;
    const width = 270;
    const height = 480;
    canvas.width = width;
    canvas.height = height;

    const keyR = 46;
    const keyG = 125;
    const keyB = 24;
    const maxDist = 0.16 * 441.67;
    const blendDist = 0.04 * 441.67;

    const renderFrame = () => {
      if (video.readyState >= 2) {
        ctx.drawImage(video, 0, 0, width, height);
        const frame = ctx.getImageData(0, 0, width, height);
        const data = frame.data;

        for (let i = 0; i < data.length; i += 4) {
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          const dr = r - keyR;
          const dg = g - keyG;
          const db = b - keyB;
          const dist = Math.sqrt(dr * dr + dg * dg + db * db);

          if (dist < maxDist) {
            data[i + 3] = 0;
          } else if (dist < maxDist + blendDist) {
            const alphaRatio = (dist - maxDist) / blendDist;
            data[i + 3] = Math.round(data[i + 3] * alphaRatio);
            // Subtle green despill on transition edge
            data[i + 1] = Math.min(g, Math.round((r + b) * 0.55));
          }
        }
        ctx.putImageData(frame, 0, 0);
      }
      rafId = window.requestAnimationFrame(renderFrame);
    };

    void video.play().catch(() => undefined);
    rafId = window.requestAnimationFrame(renderFrame);

    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [useCanvasFallback]);

  if (useCanvasFallback) {
    return (
      <div className={className} aria-hidden="true">
        <video
          ref={videoRef}
          src="/astronauts.mp4"
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
          className="pointer-events-none absolute h-px w-px opacity-0"
        />
        <canvas
          ref={canvasRef}
          className="h-full w-full object-contain object-left"
        />
      </div>
    );
  }

  return (
    <div className={className} aria-hidden="true">
      <video
        ref={webmVideoRef}
        src="/astronauts.webm"
        autoPlay
        loop
        muted
        playsInline
        preload="auto"
        disablePictureInPicture
        onError={() => setWebmFailed(true)}
        className="h-full w-full object-contain object-left drop-shadow-[0_10px_24px_rgba(0,0,0,0.45)]"
      />
    </div>
  );
}
