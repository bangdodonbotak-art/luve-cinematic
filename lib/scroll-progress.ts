// One scroll-progress source for the whole page (engineering review:
// the old code had five concurrent scroll-observation systems for one
// value — page progress, LightDial, LightShader, GSAP ScrollTriggers,
// Lenis). A module singleton installs ONE passive scroll listener,
// rAF-throttled, and shares the value via a mutable ref (for rAF readers
// like the shader) and React subscriptions (for components).

export const scrollProgressRef = { current: 0 };

type Listener = (progress: number) => void;

const listeners = new Set<Listener>();
let installed = false;
let raf = 0;

function read(): number {
  if (typeof window === "undefined" || typeof document === "undefined") return 0;
  const max = document.documentElement.scrollHeight - window.innerHeight;
  return max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
}

function update() {
  raf = 0;
  scrollProgressRef.current = read();
  listeners.forEach((fn) => fn(scrollProgressRef.current));
}

function ensureInstalled() {
  if (installed || typeof window === "undefined") return;
  installed = true;
  const onScroll = () => {
    if (!raf) raf = requestAnimationFrame(update);
  };
  update();
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
}

export function subscribeScrollProgress(fn: Listener): () => void {
  ensureInstalled();
  listeners.add(fn);
  fn(scrollProgressRef.current);
  return () => {
    listeners.delete(fn);
  };
}

export function getScrollProgress(): number {
  return scrollProgressRef.current;
}

import { useEffect, useState } from "react";

/** React hook over the shared source — one listener, many readers. */
export function useScrollProgress(): number {
  const [progress, setProgress] = useState(scrollProgressRef.current);
  useEffect(() => subscribeScrollProgress(setProgress), []);
  return progress;
}
