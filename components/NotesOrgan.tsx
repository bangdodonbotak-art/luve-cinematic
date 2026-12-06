"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { NOTE_GROUPS } from "@/lib/site-data";
import { useMotion } from "@/lib/motion-gate";
import Reveal from "./Reveal";

// The perfumer's organ: three movements. Hovering (or tapping) a movement
// retints the whole section and swaps the film frame + the note list.
// HEART is a white-jasmine crop — totally different from the green citrus
// TOP frame (v4 finding #1: the two frames looked identical).
export default function NotesOrgan() {
  const [active, setActive] = useState(NOTE_GROUPS[0].id);
  const group = NOTE_GROUPS.find((g) => g.id === active) ?? NOTE_GROUPS[0];
  const { allowed } = useMotion();

  return (
    <section
      id="notes"
      className="relative px-5 py-24 transition-colors duration-700 md:px-12"
      style={{ backgroundColor: group.tint }}
    >
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <p className="eyebrow text-[#6b5f4f]">The notes — one organ, three movements</p>
          <h2 className="display mt-4 text-[12vw] text-[#14110d] md:text-[5.5vw]">
            What the day <em className="shimmer">is made of.</em>
          </h2>
        </Reveal>

        <div className="mt-12 grid grid-cols-1 gap-10 md:mt-16 md:grid-cols-[1fr_1.1fr] md:gap-16">
          <Reveal>
            <div className="relative overflow-hidden">
              {allowed ? (
                <AnimatePresence mode="wait">
                  <motion.img
                    key={group.id}
                    src={group.frame}
                    alt={group.frameAlt}
                    className="aspect-[4/3] w-full object-cover"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.5 }}
                  />
                </AnimatePresence>
              ) : (
                <img
                  key={group.id}
                  src={group.frame}
                  alt={group.frameAlt}
                  className="aspect-[4/3] w-full object-cover"
                />
              )}
              <p className="eyebrow mt-4 text-[#6b5f4f]">
                {group.name} — {group.when}
              </p>
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <div className="flex flex-wrap gap-2" role="tablist" aria-label="Note movements">
              {NOTE_GROUPS.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  role="tab"
                  aria-selected={g.id === active}
                  onMouseEnter={() => setActive(g.id)}
                  onClick={() => setActive(g.id)}
                  className={`relative flex min-h-11 items-center rounded-full border px-5 text-[12px] font-medium tracking-[0.14em] uppercase transition-colors duration-300 ${
                    g.id === active
                      ? "border-[#14110d] text-[#f3eee3]"
                      : "border-[#14110d]/25 bg-transparent text-[#14110d]/70 hover:border-[#14110d]/60"
                  }`}
                >
                  {g.id === active &&
                    (allowed ? (
                      <motion.span
                        layoutId="notes-pill"
                        className="absolute inset-0 rounded-full bg-[#14110d]"
                        transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      />
                    ) : (
                      <span className="absolute inset-0 rounded-full bg-[#14110d]" />
                    ))}
                  <span className="relative">{g.name}</span>
                </button>
              ))}
            </div>
            <ul key={group.id} className="mt-8">
              {group.notes.map((n, i) => (
                <li
                  key={n}
                  className="flex items-baseline justify-between border-b border-[#14110d]/12 py-3.5"
                >
                  <span className="display text-2xl text-[#14110d] md:text-[1.7rem]">
                    {n}
                  </span>
                  <span className="text-[11px] font-medium tracking-[0.2em] text-[#6b5f4f]">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-6 max-w-md text-[14px] leading-relaxed text-[#3f362c]">
              {group.blurb}
            </p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
