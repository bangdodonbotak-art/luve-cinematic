"use client";

import { useEffect, useRef, useState } from "react";
import { useMotion } from "@/lib/motion-gate";

// Gold dot + thin ring. The ring VANISHES while hovering small interactive
// text (v4: the ring covered nav labels). Pointer:fine only; off entirely
// when the motion gate is closed.
export default function Cursor() {
  const { allowed } = useMotion();
  const [enabled, setEnabled] = useState(false);
  const [hovering, setHovering] = useState(false);
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!allowed) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;
    setEnabled(true);
    const pos = { x: -100, y: -100 };
    const ring = { x: -100, y: -100 };
    let raf = 0;
    const onMove = (e: MouseEvent) => {
      pos.x = e.clientX;
      pos.y = e.clientY;
      const t = e.target as HTMLElement | null;
      setHovering(!!t?.closest("a, button, [role='tab'], input, [data-cursor-hide]"));
    };
    const loop = () => {
      ring.x += (pos.x - ring.x) * 0.18;
      ring.y += (pos.y - ring.y) * 0.18;
      if (dotRef.current)
        dotRef.current.style.transform = `translate(${pos.x}px, ${pos.y}px) translate(-50%, -50%)`;
      if (ringRef.current)
        ringRef.current.style.transform = `translate(${ring.x}px, ${ring.y}px) translate(-50%, -50%)`;
      raf = requestAnimationFrame(loop);
    };
    window.addEventListener("mousemove", onMove, { passive: true });
    raf = requestAnimationFrame(loop);
    return () => {
      window.removeEventListener("mousemove", onMove);
      cancelAnimationFrame(raf);
      setEnabled(false);
    };
  }, [allowed]);

  if (!enabled) return null;

  return (
    <>
      <div
        ref={dotRef}
        aria-hidden
        className="pointer-events-none fixed left-0 top-0 z-[90] h-1.5 w-1.5 rounded-full bg-[#9a7414]"
      />
      <div
        ref={ringRef}
        aria-hidden
        className={`pointer-events-none fixed left-0 top-0 z-[90] h-7 w-7 rounded-full border border-[#9a7414]/60 transition-opacity duration-200 ${
          hovering ? "opacity-0" : "opacity-100"
        }`}
      />
    </>
  );
}
