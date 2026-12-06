"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { HOURS } from "@/lib/site-data";
import { useMotion } from "@/lib/motion-gate";
import Reveal from "./Reveal";

// Find your hour: when do you spray? The tab changes the ATMOSPHERE, not
// just the quote — section tint + the glow behind the bottle shift per hour
// (v4 finding #8). The bottle panel itself STAYS DARK in every hour; the
// hour arrives as a radial glow behind the bottle. The caption sits BELOW
// the image (v4 finding #2: it was covered by the bottle base).
export default function HourFinder() {
  const [active, setActive] = useState(HOURS[0].id);
  const hour = HOURS.find((h) => h.id === active) ?? HOURS[0];
  const { allowed } = useMotion();
  const dark = hour.dark;

  return (
    <section
      id="hour"
      className="px-5 py-24 transition-colors duration-700 md:px-12"
      style={{ backgroundColor: hour.bg, color: dark ? "#f3eee3" : "#14110d" }}
    >
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-12 md:grid-cols-[1fr_1fr] md:gap-20">
        <Reveal>
          <p className={`eyebrow ${dark ? "text-[#f3eee3]/60" : "text-[#6b5f4f]"}`}>
            Find your hour
          </p>
          <h2 className="display mt-4 text-[12vw] md:text-[5vw]">
            When do <em className="shimmer">you</em> spray?
          </h2>
          <div className="mt-10 flex flex-wrap gap-2" role="tablist" aria-label="Time of day">
            {HOURS.map((h) => (
              <button
                key={h.id}
                type="button"
                role="tab"
                aria-selected={h.id === active}
                onClick={() => setActive(h.id)}
                className={`relative flex min-h-12 items-center rounded-full border px-6 text-[13px] font-medium tracking-[0.12em] uppercase transition-colors duration-300 ${
                  h.id === active
                    ? "border-[#9a7414] text-[#14110d]"
                    : dark
                      ? "border-[#f3eee3]/25 text-[#f3eee3]/75 hover:border-[#f3eee3]/60"
                      : "border-[#14110d]/25 text-[#14110d]/70 hover:border-[#14110d]/60"
                }`}
              >
                {h.id === active &&
                  (allowed ? (
                    <motion.span
                      layoutId="hour-pill"
                      className="absolute inset-0 rounded-full bg-[#9a7414]"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    />
                  ) : (
                    <span className="absolute inset-0 rounded-full bg-[#9a7414]" />
                  ))}
                <span className="relative">
                  {h.name} · {h.time}
                </span>
              </button>
            ))}
          </div>
          <div key={hour.id} className="mt-10">
            {allowed ? (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              >
                <p className="display text-3xl italic leading-snug md:text-4xl">
                  “{hour.line}”
                </p>
                <p
                  className={`mt-4 text-[14px] leading-relaxed ${
                    dark ? "text-[#f3eee3]/65" : "text-[#3f362c]"
                  }`}
                >
                  {hour.notes}
                </p>
              </motion.div>
            ) : (
              <>
                <p className="display text-3xl italic leading-snug md:text-4xl">
                  “{hour.line}”
                </p>
                <p
                  className={`mt-4 text-[14px] leading-relaxed ${
                    dark ? "text-[#f3eee3]/65" : "text-[#3f362c]"
                  }`}
                >
                  {hour.notes}
                </p>
              </>
            )}
          </div>
        </Reveal>

        <Reveal delay={0.1}>
          <div className="relative overflow-hidden bg-[#0e0c0a] p-6 md:p-8">
            <div
              className="pointer-events-none absolute inset-0 transition-opacity duration-700"
              style={{
                background: `radial-gradient(circle at 50% 42%, ${hour.glow}, transparent 68%)`,
              }}
              aria-hidden
            />
            {allowed ? (
              <AnimatePresence mode="wait">
                <motion.img
                  key={hour.id}
                  src="/bottle-cutout.webp"
                  alt="LUVE Eau de Parfum — the bottle"
                  className="relative aspect-[4/5] w-full object-cover"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.6 }}
                />
              </AnimatePresence>
            ) : (
              <img
                src="/bottle-cutout.webp"
                alt="LUVE Eau de Parfum — the bottle"
                className="relative aspect-[4/5] w-full object-cover"
              />
            )}
            <p className="eyebrow relative mt-5 text-[#f3eee3]/80">
              Eau de Parfum — 50 ml
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
