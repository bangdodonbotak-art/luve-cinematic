"use client";

import { useEffect, useRef, useState } from "react";
import { audioStore } from "@/lib/audio-state";
import { announcer } from "@/lib/keyboard-nav";

/**
 * S0 loader: real progress (not fake) — 6 poster slots 50% + bottle 20%
 * + fonts 15% (7.5% per family) + music 15%. Forced to 100% at 3s.
 * Content auto-shows only when the first poster decoded; otherwise an
 * explicit "Enter now" third button appears. No skip button.
 */
export default function Loader({ onDismiss }: { onDismiss: (choice: "sound" | "silent") => void }) {
  const [progress, setProgress] = useState(0);
  const [ready, setReady] = useState(false);
  const [posterReady, setPosterReady] = useState(false);
  const [showEnterNow, setShowEnterNow] = useState(false);
  const [exiting, setExiting] = useState(false);
  const dismissedRef = useRef(false);
  const posterPinnedRef = useRef(false);
  const posterReadyRef = useRef(false);

  const posters = [
    "/posters/luve_video_03.jpg",
    "/posters/luve_video_landscape_002.jpg",
    "/posters/luve_video_landscape_004.jpg",
    "/posters/luve_video_02.jpg",
    "/posters/luve_video_landscape_001.jpg",
    "/posters/luve_video_landscape.jpg",
  ];

  useEffect(() => {
    // Pin the Act 5 variant at loader mount; mid-loader matchMedia
    // changes do not alter the denominator.
    const isMobile = window.matchMedia("(max-aspect-ratio: 1/1)").matches;
    const act5Poster = isMobile
      ? "/posters/luve_video_potrait.jpg"
      : "/posters/luve_video_landscape.jpg";
    posterPinnedRef.current = true;
    const list = [...posters.slice(0, 5), act5Poster];
    let postersLoaded = 0;
    let bottleLoaded = false;
    let fontsLoaded = 0;
    let musicReady = false;
    let done = false;

    const compute = () =>
      (postersLoaded / 6) * 0.5 +
      (bottleLoaded ? 0.2 : 0) +
      (fontsLoaded / 2) * 0.15 +
      (musicReady ? 0.15 : 0);
    const update = () => setProgress((p) => Math.max(p, compute()));

    const loadImg = (src: string) =>
      new Promise<void>((res) => {
        const im = new Image();
        im.onload = () => res();
        im.onerror = () => res();
        im.src = src;
      });

    list.forEach((src, i) => {
      loadImg(src).then(() => {
        postersLoaded += 1;
        if (i === 0) {
          posterReadyRef.current = true;
          setPosterReady(true);
        }
        update();
      });
    });
    loadImg("/bottle-cutout.webp").then(() => {
      bottleLoaded = true;
      update();
    });
    if (document.fonts) {
      document.fonts
        .load('16px Fraunces')
        .then(() => {
          fontsLoaded += 1;
          update();
        })
        .catch(() => undefined);
      document.fonts
        .load('16px "Space Grotesk"')
        .then(() => {
          fontsLoaded += 1;
          update();
        })
        .catch(() => undefined);
    } else {
      fontsLoaded = 2;
      update();
    }
    const audio = new Audio("/luve_music.mp3");
    const onMusic = () => {
      musicReady = true;
      update();
    };
    audio.addEventListener("canplaythrough", onMusic, { once: true });

    // First poster decode race vs 3s timeout.
    const first = new Image();
    first.src = list[0];
    const decodeRace = Promise.race([
      first.decode().then(() => true),
      new Promise<boolean>((res) => setTimeout(() => res(false), 3000)),
    ]);
    decodeRace.then((ok) => {
      if (ok) {
        posterReadyRef.current = true;
        setPosterReady(true);
      }
    });

    const t3 = window.setTimeout(() => {
      setProgress(1);
      setReady(true);
      if (!posterReadyRef.current) setShowEnterNow(true);
      done = true;
    }, 3000);
    const check = window.setInterval(() => {
      if (compute() >= 1 && !done) {
        done = true;
        setProgress(1);
        setReady(true);
      }
    }, 200);
    return () => {
      window.clearTimeout(t3);
      window.clearInterval(check);
      audio.removeEventListener("canplaythrough", onMusic);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const dismiss = (choice: "sound" | "silent") => {
    if (dismissedRef.current) return;
    dismissedRef.current = true;
    audioStore.setChoice(choice);
    announcer.announce(`Site ready — sound ${choice === "sound" ? "on" : "off"}`);
    setExiting(true);
    onDismiss(choice);
  };

  if (exiting) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-ink px-6 text-center"
      role="dialog"
      aria-label="Loading the film"
      data-loader
    >
      <div className="drop-fall mb-6 h-2 w-2 rounded-full bg-ember" aria-hidden="true" />
      <p data-wordmark className="mist-in font-display text-[clamp(48px,9vw,96px)] leading-none font-light tracking-[0.28em] text-bone [text-indent:0.28em]">
        LUVE
      </p>
      <p className="mt-4 text-[11px] uppercase tracking-[0.42em] text-bone/60">
        Eight hours in ninety seconds
      </p>
      <p className="mt-10 text-[11px] uppercase tracking-[0.3em] text-ember tabular-nums" aria-live="off">
        Loading the film — {Math.round(progress * 100)}%
      </p>
      <div className="mt-4 h-px w-48 bg-bone/15" aria-hidden="true">
        <div className="h-px bg-ember transition-[width] duration-300" style={{ width: `${Math.round(progress * 100)}%` }} />
      </div>
      <div className="mt-10 flex flex-col items-center gap-3 sm:flex-row">
        {ready ? (
          <>
            <button
              type="button"
              onClick={() => dismiss("sound")}
              className="inline-flex min-h-[52px] items-center justify-center rounded-full bg-ember px-8 text-[12px] font-medium tracking-[0.22em] text-ink uppercase transition-transform duration-300 hover:scale-[1.04]"
            >
              Enter with sound
            </button>
            <button
              type="button"
              onClick={() => dismiss("silent")}
              className="btn-outline inline-flex min-h-[52px] items-center justify-center rounded-full border border-bone/30 px-8 text-[12px] font-medium tracking-[0.22em] text-bone uppercase transition-colors duration-300 hover:border-bone"
            >
              Enter silent
            </button>
          </>
        ) : null}
        <button
          type="button"
          onClick={() => dismiss("silent")}
          className="inline-flex min-h-[52px] items-center justify-center rounded-full border border-ember/60 px-8 text-[12px] font-medium tracking-[0.22em] text-ember uppercase transition-colors duration-300 hover:border-ember"
          style={{ visibility: showEnterNow ? "visible" : "hidden" }}
        >
          Enter now
        </button>
      </div>
      {ready && !posterReady && (
        <p className="mt-4 text-[11px] uppercase tracking-[0.24em] text-bone/50">
          Poster still loading — the film will appear as it arrives
        </p>
      )}
    </div>
  );
}
