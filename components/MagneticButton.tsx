"use client";

import { useRef, type ReactNode } from "react";
import gsap from "gsap";
import { useMotion } from "@/lib/motion-gate";

// Magnetic + press-spring link (pointer:fine only, gate-respecting).
// The button pulls gently toward the pointer and springs to 0.97 on
// press — the small delight the old buttons lacked. Gate closed → a
// plain link, no motion at all.
export default function Magnetic({
  href,
  className,
  children,
}: {
  href: string;
  className?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLAnchorElement>(null);
  const { allowed } = useMotion();
  const finePointer =
    typeof window !== "undefined" &&
    window.matchMedia("(pointer: fine)").matches;

  const onMove = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const el = ref.current;
    if (!allowed || !finePointer || !el) return;
    const r = el.getBoundingClientRect();
    gsap.to(el, {
      x: (e.clientX - (r.left + r.width / 2)) * 0.3,
      y: (e.clientY - (r.top + r.height / 2)) * 0.3,
      duration: 0.4,
      ease: "power3.out",
    });
  };
  const onLeave = () => {
    const el = ref.current;
    if (!el) return;
    gsap.to(el, { x: 0, y: 0, scale: 1, duration: 0.6, ease: "elastic.out(1, 0.4)" });
  };
  const onDown = () => {
    const el = ref.current;
    if (!allowed || !finePointer || !el) return;
    gsap.to(el, { scale: 0.97, duration: 0.15 });
  };
  const onUp = () => {
    const el = ref.current;
    if (!allowed || !finePointer || !el) return;
    gsap.to(el, { scale: 1, duration: 0.4, ease: "elastic.out(1, 0.4)" });
  };

  return (
    <a
      ref={ref}
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      onMouseDown={onDown}
      onMouseUp={onUp}
    >
      {children}
    </a>
  );
}
