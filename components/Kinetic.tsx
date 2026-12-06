"use client";

import { motion } from "motion/react";
import { useMotion } from "@/lib/motion-gate";

// Word-stagger reveal for display headings.
// Gate closed → plain text at its final state, never opacity 0.
// riseOnly (hero): words rise from y only — opacity stays 1 the whole
// time, so the first frame is never blank (v5 review fix: the hero
// headline must be visible at opacity 1 from the first paint).
export function KineticWords({
  text,
  className,
  riseOnly = false,
  delay = 0,
}: {
  text: string;
  className?: string;
  riseOnly?: boolean;
  delay?: number;
}) {
  const { allowed } = useMotion();
  if (!allowed) return <span className={className}>{text}</span>;
  const words = text.split(" ");
  return (
    <span className={className} aria-label={text}>
      {words.map((w, i) => (
        <motion.span
          key={`${w}-${i}`}
          aria-hidden
          className="inline-block will-change-transform"
          initial={riseOnly ? { y: "0.45em" } : { opacity: 0, y: "0.45em" }}
          whileInView={riseOnly ? { y: "0em" } : { opacity: 1, y: "0em" }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{
            duration: 0.7,
            delay: delay + i * 0.055,
            ease: [0.22, 1, 0.36, 1],
          }}
        >
          {w}
          {i < words.length - 1 ? "\u00A0" : ""}
        </motion.span>
      ))}
    </span>
  );
}
