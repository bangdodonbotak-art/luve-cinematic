"use client";

import { useRef, useState } from "react";

// Speaker icon (not ♪ — v4 finding #12) + animated EQ bars while playing.
// Audio unlocks on click; preload="none" so nothing loads until then.
// iconOnly: no "Sound on/off" label (the discreet corner control).
export default function SoundToggle({ iconOnly = false }: { iconOnly?: boolean }) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);

  const toggle = () => {
    const a = audioRef.current;
    if (!a) return;
    if (playing) {
      a.pause();
      setPlaying(false);
    } else {
      void a.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
    }
  };

  return (
    <>
      <audio ref={audioRef} src="/luve_music.mp3" preload="none" loop />
      <button
        type="button"
        onClick={toggle}
        aria-pressed={playing}
        aria-label={playing ? "Mute the music" : "Play the music"}
        className="flex h-11 min-w-11 items-center justify-center gap-1.5 rounded-full border border-[#14110d]/20 px-3 text-[#14110d] transition-colors hover:border-[#14110d]/50"
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden
        >
          <path d="M11 5 6 9H2v6h4l5 4V5z" fill="currentColor" stroke="none" />
          {playing ? (
            <>
              <path d="M15.5 8.5a5 5 0 0 1 0 7" />
              <path d="M18.5 5.5a9 9 0 0 1 0 13" />
            </>
          ) : (
            <>
              <line x1="16" y1="9" x2="22" y2="15" />
              <line x1="22" y1="9" x2="16" y2="15" />
            </>
          )}
        </svg>
        {playing && (
          <span className="flex h-3 items-end gap-[2px]" aria-hidden>
            <span className="eq-bar h-full w-[2px] bg-[#9a7414]" style={{ animationDelay: "0s" }} />
            <span className="eq-bar h-full w-[2px] bg-[#9a7414]" style={{ animationDelay: "0.2s" }} />
            <span className="eq-bar h-full w-[2px] bg-[#9a7414]" style={{ animationDelay: "0.45s" }} />
          </span>
        )}
        {!iconOnly && (
          <span className="hidden text-[11px] font-medium tracking-[0.14em] uppercase lg:inline">
            {playing ? "Sound on" : "Sound off"}
          </span>
        )}
      </button>
    </>
  );
}
