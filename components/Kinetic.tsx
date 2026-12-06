"use client";

import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { useMotion } from "@/lib/motion-gate";

// Word-stagger reveal for display headings — MASKED line reveals.
// Words rise out of an overflow-hidden mask (translateY 110% → 0) with
// opacity ALWAYS 1, so a heading is never invisible mid-scroll (the old
// version blanked every chapter heading on entry — measured: all word
// spans opacity 0 at 80ms after entry). Gate closed → plain text at its
// final state. Replays on re-enter (once: false).
// scrub: the whole line also drifts with scroll (used for the two
// full-bleed headlines — the headline moves with the film's parallax).
export function KineticWords({
  text,
  className,
  delay = 0,
  scrub = false,
  shimmer = false,
}: {
  text: string;
  className?: string;
  delay?: number;
  scrub?: boolean;
  /** Per-word gold shimmer (see .shimmer-word in globals.css). */
  shimmer?: boolean;
}) {
  const { allowed } = useMotion();
  const ref = useRef<HTMLSpanElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const drift = useTransform(scrollYProgress, [0, 1], [48, -32]);

  if (!allowed) return <span className={className}>{text}</span>;
  const words = text.split(" ");
  return (
    <motion.span
      ref={ref}
      className={className}
      aria-label={text}
      style={scrub ? { y: drift } : undefined}
    >
      {words.map((w, i) => (
        <span
          key={`${w}-${i}`}
          aria-hidden
          className="inline-block overflow-hidden pb-[0.12em] -mb-[0.12em] align-bottom"
        >
          <motion.span
            className={`inline-block will-change-transform ${
              shimmer ? "shimmer-word" : ""
            }`}
            initial={{ y: "110%" }}
            whileInView={{ y: "0%" }}
            viewport={{ once: false, margin: "-40px" }}
            transition={{
              duration: 0.7,
              delay: delay + i * 0.055,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            {w}
            {i < words.length - 1 ? "\u00A0" : ""}
          </motion.span>
        </span>
      ))}
    </motion.span>
  );
}
