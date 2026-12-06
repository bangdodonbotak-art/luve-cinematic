"use client";

import { motion } from "motion/react";
import { useMotion } from "@/lib/motion-gate";
import type { ReactNode } from "react";

// Opacity + small rise on scroll into view. When the motion gate is closed,
// renders the final state immediately — content is never hidden.
export default function Reveal({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const { allowed } = useMotion();
  if (!allowed) return <div className={className}>{children}</div>;
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.9, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
