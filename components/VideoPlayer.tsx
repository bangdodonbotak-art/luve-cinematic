"use client";

import { useEffect, useRef, useState } from "react";
import type { PlayerState } from "@/lib/video-gate";
import { announcer } from "@/lib/keyboard-nav";

export interface VideoPlayerProps {
  src: string | null;
  poster: string;
  alt: string;
  /** true while this element is the active (or incoming) act video */
  shouldPlay: boolean;
  /** when false the element is unmounted to poster (reduced-motion) */
  mounted: boolean;
  onCanPlay?: () => void;
  onError?: () => void;
  className?: string;
  style?: React.CSSProperties;
  /** React 19 ref-as-prop: the parent passes its video element ref here. */
  ref?: React.Ref<HTMLVideoElement | null>;
}

/**
 * VideoPlayer state machine: poster → loading → playing → stalled →
 * error → fallback. Stall timer #1 starts on entering loading (3s without
 * canplay → stalled); timer #2 starts on entering stalled (3s more with
 * readyState < 3 → fallback). Retry once, then permanent fallback.
 * `paused` flag: element paused in place while state stays `playing`.
 */
export default function VideoPlayer({
  src,
  poster,
  alt,
  shouldPlay,
  mounted,
  onCanPlay,
  onError,
  className,
  style,
  ref,
}: VideoPlayerProps) {
  const innerRef = useRef<HTMLVideoElement | null>(null);
  const [state, setState] = useState<PlayerState>("poster");
  const [retried, setRetried] = useState(false);
  const stallStartRef = useRef<number | null>(null);
  const timersRef = useRef<number[]>([]);
  const savedTimeRef = useRef(0);

  const setVideoRef = (el: HTMLVideoElement | null) => {
    innerRef.current = el;
    if (typeof ref === "function") ref(el);
    else if (ref) ref.current = el;
  };

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, []);

  useEffect(() => {
    const v = innerRef.current;
    if (!mounted || !src || !v) {
      // Unload: remove src so the element never shows a stale frame.
      if (v && !src) {
        v.removeAttribute("src");
        v.load();
      }
      setState("poster");
      return;
    }
    setState("loading");
    stallStartRef.current = performance.now();
    const t1 = window.setTimeout(() => {
      if (v.readyState < 3) {
        setState((s) => (s === "loading" ? "stalled" : s));
        stallStartRef.current = performance.now();
        const t2 = window.setTimeout(() => {
          if (v.readyState < 3 && performance.now() - (stallStartRef.current ?? 0) > 3000) {
            setState("fallback");
            announcer.announce("Video failed, tap to retry");
          }
        }, 3000);
        timersRef.current.push(t2);
      }
    }, 3000);
    timersRef.current.push(t1);
    const handleCanPlay = () => {
      stallStartRef.current = null;
      setState("playing");
      onCanPlay?.();
    };
    const onErr = () => {
      setState("error");
      onError?.();
    };
    // Restore currentTime after a variant swap (matchMedia Act 5).
    const onMeta = () => {
      if (savedTimeRef.current > 0 && v.duration > savedTimeRef.current) {
        v.currentTime = savedTimeRef.current;
      }
    };
    const onTime = () => {
      savedTimeRef.current = v.currentTime;
    };
    v.addEventListener("canplay", handleCanPlay);
    v.addEventListener("error", onErr);
    v.addEventListener("loadedmetadata", onMeta);
    v.addEventListener("timeupdate", onTime);
    return () => {
      window.clearTimeout(t1);
      v.removeEventListener("canplay", handleCanPlay);
      v.removeEventListener("error", onErr);
      v.removeEventListener("loadedmetadata", onMeta);
      v.removeEventListener("timeupdate", onTime);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src, mounted]);

  // Play/pause is driven by the element's own state (v.paused), not by a
  // React flag — no setState inside this effect.
  useEffect(() => {
    const v = innerRef.current;
    if (!v || state !== "playing") return;
    if (shouldPlay && v.paused) void v.play().catch(() => undefined);
    else if (!shouldPlay && !v.paused) v.pause();
  }, [shouldPlay, state]);

  if (!mounted) {
    return (
      <div className={className} style={style} role="img" aria-label={alt}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={poster} alt={alt} className="h-full w-full object-cover" />
      </div>
    );
  }

  if (state === "fallback" || state === "error") {
    return (
      <div className={className} style={style}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={poster} alt={alt} className="h-full w-full object-cover" />
        <button
          type="button"
          className="absolute bottom-24 left-1/2 z-[6] -translate-x-1/2 rounded-full border border-bone/40 bg-ink/70 px-5 py-2 text-[11px] uppercase tracking-[0.2em] text-bone"
          onClick={() => {
            if (retried) {
              setState("fallback");
              return;
            }
            setRetried(true);
            setState("loading");
            const v = innerRef.current;
            if (v && src) {
              v.load();
            }
          }}
        >
          {retried ? "Video failed — tap to retry" : "Retry video"}
        </button>
      </div>
    );
  }

  return (
    <div className={className} style={style}>
      <video
        ref={setVideoRef}
        src={src ?? undefined}
        poster={poster}
        muted
        loop
        playsInline
        preload="none"
        disablePictureInPicture
        aria-hidden="true"
        className="h-full w-full object-cover"
      />
      {state === "stalled" && (
        <p className="absolute bottom-24 left-1/2 z-[6] -translate-x-1/2 text-[11px] uppercase tracking-[0.3em] text-bone/70">
          Loading…
        </p>
      )}
      {state === "poster" && (
        <button
          type="button"
          aria-label={`Play ${alt}`}
          className="absolute inset-0 z-[6] flex items-center justify-center"
          onClick={() => {
            const v = innerRef.current;
            if (v) void v.play().catch(() => undefined);
            setState("loading");
          }}
        >
          <span className="flex h-16 w-16 items-center justify-center rounded-full border border-bone/50 bg-ink/50 text-xl text-bone">▶</span>
        </button>
      )}
    </div>
  );
}
