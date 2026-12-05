"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { animAllowed, readPausedPreference, readUrlKill, setPausedState, subscribePaused } from "@/lib/anim-gate";
import { audioStore } from "@/lib/audio-state";
import { WA_LINK_BASE } from "@/lib/site-data";
import { KEYBOARD_HINT } from "@/lib/keyboard-nav";

/** Global header: wordmark · nav · Pause motion · mute · WhatsApp CTA.
 *  Present on every page, including reduced-motion (button disabled then). */
export default function Header() {
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [urlKill, setUrlKill] = useState(false);
  const [muted, setMuted] = useState(false);
  const pausedRef = useRef(false);
  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => {
      setReduced(mq.matches);
      if (mq.matches) setPausedState(true);
    };
    // Post-hydration browser state — deferred so this effect only
    // subscribes (react-hooks/set-state-in-effect).
    queueMicrotask(() => {
      apply();
      setPaused(readPausedPreference());
      setUrlKill(readUrlKill(window.location.search));
    });
    mq.addEventListener("change", apply);
    const unsub = subscribePaused(setPaused);
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t?.closest?.("input, textarea, select")) return;
      if (e.key === "m" || e.key === "M") {
        setPausedState(!pausedRef.current);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      mq.removeEventListener("change", apply);
      unsub();
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  const motionOff = reduced || urlKill;
  const allowed = animAllowed({ reduced, paused, hidden: false, urlKill });

  return (
    <header className="fixed inset-x-0 top-0 z-40 flex h-14 items-center justify-between gap-3 bg-ink/70 px-4 backdrop-blur-sm md:px-7">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-2 focus:z-50 focus:bg-ember focus:px-3 focus:py-2 focus:text-ink">
        Skip to content
      </a>
      <Link href="/" className="text-[12px] font-medium tracking-[0.32em] text-bone" aria-label="LUVE home">
        LUVE
      </Link>
      <nav aria-label="Sections" className="hidden items-center gap-5 text-[11px] uppercase tracking-[0.2em] text-bone/70 md:flex">
        <a href="#00-00-spray" className="transition-colors hover:text-bone">Film</a>
        <a href="#notes" className="transition-colors hover:text-bone">Notes</a>
        <a href="#find-your-hour" className="transition-colors hover:text-bone">Find Your Hour</a>
        <a href="#dawn" className="transition-colors hover:text-bone">Dawn</a>
      </nav>
      <div className="flex items-center gap-2">
        <span className="mr-1 hidden text-[10px] uppercase tracking-[0.2em] text-bone/50 lg:block" title={KEYBOARD_HINT}>
          ← → act · M motion
        </span>
        <button
          type="button"
          className="btn-outline inline-flex min-h-[36px] items-center rounded-full border border-ember/60 px-3 text-[11px] uppercase tracking-[0.18em] text-ember transition-colors hover:border-ember disabled:cursor-not-allowed disabled:opacity-50"
          aria-pressed={paused}
          aria-label={motionOff ? "Motion reduced — motion is off" : paused ? "Resume motion" : "Pause motion"}
          disabled={motionOff}
          onClick={() => setPausedState(!paused)}
        >
          {motionOff ? "Motion reduced" : paused ? "Resume motion" : "Pause motion"}
        </button>
        <button
          type="button"
          className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-full border border-bone/25 px-2 text-[11px] uppercase tracking-[0.14em] text-bone/80 transition-colors hover:text-bone"
          aria-pressed={muted}
          aria-label={muted ? "Unmute music" : "Mute music"}
          onClick={() => {
            const next = !muted;
            setMuted(next);
            audioStore.setMuted(next);
            const el = document.querySelector<HTMLAudioElement>("audio[data-luve-music]");
            if (el) el.volume = next ? 0 : 0.6;
          }}
        >
          {muted ? "♪ Off" : "♪ On"}
        </button>
        <a
          href={WA_LINK_BASE}
          target="_blank"
          rel="noopener noreferrer"
          className="hidden min-h-[36px] items-center rounded-full bg-ember px-4 text-[11px] font-medium uppercase tracking-[0.18em] text-ink transition-transform hover:scale-[1.03] sm:inline-flex"
        >
          WhatsApp
        </a>
      </div>
      <span className="sr-only">{allowed ? "Motion on" : "Motion off"}</span>
    </header>
  );
}
