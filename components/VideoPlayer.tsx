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
 * error → fallback (poster + tap-to-play). Stall timer #1 starts on
 * entering loading (3s without canplay → stalled); timer #2 starts on
 * entering stalled (3s more with readyState < 3 → fallback). Retry once,
 * then permanent fallback.
 * `paused` flag: element paused in place while state stays `playing`.
 *
 * C1 fix — the load MUST be forced: `preload="none"` alone never fetches,
 * so `canplay` could never fire and `play()` (which only runs in state
 * `playing`) was unreachable. When this element is activated
 * (`shouldPlay`), the load effect calls `v.load()` explicitly and the
 * element uses `preload="auto"`; the idle element keeps `metadata`.
 * The <video> stays mounted in fallback/error too, so Retry's `v.load()`
 * actually reloads (previously the element was unmounted and Retry was
 * a no-op). The tap-to-play button only renders when a src exists — the
 * idle pool element (src null) must not show a ghost ▶.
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
  const savedTimeRef = useRef(0);
  /** src for which a load was already kicked off (per-src guard). */
  const loadStartedRef = useRef<string | null>(null);

  const setVideoRef = (el: HTMLVideoElement | null) => {
    innerRef.current = el;
    if (typeof ref === "function") ref(el);
    else if (ref) ref.current = el;
  };

  /* Media listeners: attached whenever a src is mounted, independent of
   * the load trigger below (so a later shouldPlay flip never drops them). */
  useEffect(() => {
    const v = innerRef.current;
    if (!mounted || !src || !v) return;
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
      v.removeEventListener("canplay", handleCanPlay);
      v.removeEventListener("error", onErr);
      v.removeEventListener("loadedmetadata", onMeta);
      v.removeEventListener("timeupdate", onTime);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src, mounted]);

  /* Load trigger: force the fetch the moment this element is activated.
   * Never resets state when shouldPlay flips false (linger pauses the
   * element in place — it must NOT fall back to the poster overlay). */
  useEffect(() => {
    const v = innerRef.current;
    if (!mounted || !src || !v) {
      // Unload: remove src so the element never shows a stale frame.
      if (v && !src) {
        v.removeAttribute("src");
        v.load();
      }
      loadStartedRef.current = null;
      setState("poster");
      return;
    }
    if (!shouldPlay || loadStartedRef.current === src) return;
    loadStartedRef.current = src;
    stallStartRef.current = performance.now();
    setState("loading");
    v.load();
  }, [src, mounted, shouldPlay]);

  /* Stall watchdog #1: entering loading starts the 3s canplay timer. */
  useEffect(() => {
    if (state !== "loading") return;
    const v = innerRef.current;
    const t1 = window.setTimeout(() => {
      if (v && v.readyState < 3) {
        setState((s) => (s === "loading" ? "stalled" : s));
        stallStartRef.current = performance.now();
      }
    }, 3000);
    return () => window.clearTimeout(t1);
  }, [state]);

  /* Stall watchdog #2: 3s more in stalled with readyState < 3 → fallback. */
  useEffect(() => {
    if (state !== "stalled") return;
    const v = innerRef.current;
    const t2 = window.setTimeout(() => {
      if (
        v &&
        v.readyState < 3 &&
        performance.now() - (stallStartRef.current ?? 0) >= 3000
      ) {
        setState("fallback");
        announcer.announce("Video failed, tap to retry");
      }
    }, 3000);
    return () => window.clearTimeout(t2);
  }, [state]);

  // Play/pause is driven by the element's own state (v.paused), not by a
  // React flag — no setState inside this effect.
  useEffect(() => {
    const v = innerRef.current;
    if (!v || state !== "playing") return;
    if (shouldPlay && v.paused) void v.play().catch(() => undefined);
    else if (!shouldPlay && !v.paused) v.pause();
  }, [shouldPlay, state]);

  const retry = () => {
    if (retried) {
      setState("fallback");
      return;
    }
    setRetried(true);
    const v = innerRef.current;
    loadStartedRef.current = null;
    stallStartRef.current = performance.now();
    setState("loading");
    if (v && src) {
      v.load();
      loadStartedRef.current = src;
    }
  };

  if (!mounted) {
    return (
      <div className={className} style={style} role="img" aria-label={alt}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={poster} alt={alt} className="h-full w-full object-cover" />
      </div>
    );
  }

  // The <video> stays mounted in every state (including fallback/error)
  // so Retry can reload it and the element never loses its listeners.
  return (
    <div className={className} style={style}>
      <video
        ref={setVideoRef}
        src={src ?? undefined}
        poster={poster}
        muted
        loop
        playsInline
        preload={shouldPlay ? "auto" : "metadata"}
        disablePictureInPicture
        aria-hidden="true"
        className="h-full w-full object-cover"
      />
      {(state === "fallback" || state === "error") && (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={poster} alt={alt} className="absolute inset-0 h-full w-full object-cover" />
          <button
            type="button"
            className="absolute bottom-24 left-1/2 z-[6] -translate-x-1/2 rounded-full border border-bone/40 bg-ink/70 px-5 py-2 text-[11px] uppercase tracking-[0.2em] text-bone"
            onClick={retry}
          >
            {retried ? "Video failed — tap to retry" : "Retry video"}
          </button>
        </>
      )}
      {state === "stalled" && (
        <p className="absolute bottom-24 left-1/2 z-[6] -translate-x-1/2 text-[11px] uppercase tracking-[0.3em] text-bone/70">
          Loading…
        </p>
      )}
      {state === "poster" && src && (
        <button
          type="button"
          aria-label={`Play ${alt}`}
          className="absolute inset-0 z-[6] flex items-center justify-center"
          onClick={() => {
            const v = innerRef.current;
            if (v) {
              loadStartedRef.current = src;
              stallStartRef.current = performance.now();
              v.load();
              void v.play().catch(() => undefined);
            }
            setState("loading");
          }}
        >
          <span className="flex h-16 w-16 items-center justify-center rounded-full border border-bone/50 bg-ink/50 text-xl text-bone">▶</span>
        </button>
      )}
    </div>
  );
}
