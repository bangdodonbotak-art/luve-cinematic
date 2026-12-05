"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Custom cursor: a padel ball.
 *
 * A bright optic-yellow ball (SVG: radial gradient + white seam + gloss)
 * that trails the pointer with a soft lerp, grows over anything clickable,
 * and squashes like a bounce on press. Desktop only: it renders nothing
 * on touch pointers or under prefers-reduced-motion, and the native
 * cursor is hidden only while this ball is active (html.padel-cursor).
 */
export default function PadelCursor() {
  const ballRef = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)").matches;
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (!fine || reduce) return;
    // Post-mount enablement — deferred so the effect only subscribes.
    queueMicrotask(() => setEnabled(true));
    document.documentElement.classList.add("padel-cursor");
    return () => {
      document.documentElement.classList.remove("padel-cursor");
    };
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const ball = ballRef.current;
    if (!ball) return;

    let tx = window.innerWidth / 2;
    let ty = window.innerHeight / 2;
    let x = tx;
    let y = ty;
    let hovering = false;
    let down = false;
    let visible = false;
    let raf = 0;

    const onMove = (e: PointerEvent) => {
      tx = e.clientX;
      ty = e.clientY;
      visible = true;
    };
    const onDown = () => {
      down = true;
    };
    const onUp = () => {
      down = false;
    };
    const onLeave = () => {
      visible = false;
    };
    const onOver = (e: MouseEvent) => {
      const t = e.target as HTMLElement | null;
      hovering = !!t?.closest("a, button, [role='button']");
    };
    const tick = () => {
      x += (tx - x) * 0.16;
      y += (ty - y) * 0.16;
      // squash on press (bounce), grow on anything clickable
      const sx = down ? 1.35 : hovering ? 1.55 : 1;
      const sy = down ? 0.8 : sx;
      ball.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) translate(-50%, -50%) scale(${sx.toFixed(3)}, ${sy.toFixed(3)})`;
      ball.style.opacity = visible ? "1" : "0";
      raf = requestAnimationFrame(tick);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    document.documentElement.addEventListener("pointerleave", onLeave);
    document.addEventListener("mouseover", onOver, { passive: true });
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("mouseover", onOver);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div ref={ballRef} aria-hidden="true" className="padel-ball">
      <svg viewBox="0 0 32 32" aria-hidden="true">
        <defs>
          <radialGradient id="padel-g" cx="35%" cy="30%" r="80%">
            <stop offset="0%" stopColor="#F2FF7A" />
            <stop offset="55%" stopColor="#D4F92E" />
            <stop offset="100%" stopColor="#9DC81A" />
          </radialGradient>
        </defs>
        <circle cx="16" cy="16" r="15" fill="url(#padel-g)" />
        <path
          d="M3 9 C10 13.5, 22 13.5, 29 9"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="1.7"
          strokeLinecap="round"
          opacity="0.9"
        />
        <path
          d="M3 23 C10 18.5, 22 18.5, 29 23"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="1.7"
          strokeLinecap="round"
          opacity="0.9"
        />
        <ellipse
          cx="11.5"
          cy="9"
          rx="5.5"
          ry="3.2"
          fill="#FFFFFF"
          opacity="0.38"
          transform="rotate(-18 11.5 9)"
        />
      </svg>
    </div>
  );
}
