"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

// Satu gerbang gerak (teknik #74): motionAllowed({reduced, paused, hidden}).
// - prefers-reduced-motion → gerak mati sejak awal, konten langsung terlihat.
// - Tombol Pause/Resume di nav → gerak mati/nyala.
// - Tab tersembunyi → gerak mati (tidak ada animasi yang jalan di background).
// Saat gerak mati, komponen menulis nilai akhir, bukan animasi setengah jalan.

interface MotionState {
  reduced: boolean;
  paused: boolean;
  hidden: boolean;
  /** Satu nilai: true hanya kalau semua lapis mengizinkan gerak. */
  allowed: boolean;
  togglePaused: () => void;
}

const MotionContext = createContext<MotionState | null>(null);

export function MotionProvider({ children }: { children: ReactNode }) {
  const [reduced, setReduced] = useState(false);
  const [paused, setPaused] = useState(false);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener("change", onChange);

    const onVis = () => setHidden(document.hidden);
    setHidden(document.hidden);
    document.addEventListener("visibilitychange", onVis);

    return () => {
      mq.removeEventListener("change", onChange);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  // Saat gerak mati, matikan juga animasi CSS (Ken Burns, light sweep, EQ).
  useEffect(() => {
    document.documentElement.classList.toggle(
      "motion-paused",
      reduced || paused || hidden,
    );
  }, [reduced, paused, hidden]);

  const togglePaused = useCallback(() => setPaused((p) => !p), []);

  const value = useMemo<MotionState>(
    () => ({
      reduced,
      paused,
      hidden,
      allowed: !reduced && !paused && !hidden,
      togglePaused,
    }),
    [reduced, paused, hidden, togglePaused],
  );

  return (
    <MotionContext.Provider value={value}>{children}</MotionContext.Provider>
  );
}

export function useMotion(): MotionState {
  const ctx = useContext(MotionContext);
  if (!ctx) throw new Error("useMotion must be used inside <MotionProvider>");
  return ctx;
}
