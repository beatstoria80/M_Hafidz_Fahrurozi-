"use client";

import { useEffect, useRef, useState } from "react";

interface MusicPlayerProps {
  readonly musicUrl: string | null;
  readonly autoStart?: boolean;
}

export function MusicPlayer({ musicUrl, autoStart = false }: MusicPlayerProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  useEffect(() => {
    if (!musicUrl || !autoStart || !audioRef.current) return;
    const audio = audioRef.current;
    void audio
      .play()
      .then(() => setIsPlaying(true))
      .catch(() => setIsPlaying(false));
  }, [musicUrl, autoStart]);

  if (!musicUrl) return null;

  const togglePlayback = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      void audio
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    }
  };

  return (
    <>
      <audio ref={audioRef} src={musicUrl} loop preload="none" />
      <button
        type="button"
        onClick={togglePlayback}
        aria-label={isPlaying ? "Matikan musik latar" : "Putar musik latar"}
        className="fixed right-4 bottom-[calc(5.25rem+env(safe-area-inset-bottom))] z-40 flex h-11 w-11 items-center justify-center rounded-full border border-amber-300/40 bg-slate-950/85 text-xs font-semibold text-amber-300 shadow-lg backdrop-blur-md transition active:scale-95"
      >
        {isPlaying ? "🔊" : "🔇"}
      </button>
    </>
  );
}
