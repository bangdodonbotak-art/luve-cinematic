"use client";

import { WORN_TIMELINE } from "@/lib/site-data";
import Reveal from "./Reveal";

// The worn timeline — the proof of the eight-hour promise.
// 00:00 spray → 01:00 heart opens → 04:00 base arrives → 08:00 what's
// left. One concrete sensory sentence per beat, tied to a real object
// (collar, wrist, pillow, skin). Concept copy — no invented test data.
export default function WornTimeline() {
  return (
    <section
      id="worn"
      className="relative overflow-hidden bg-[#14110d] px-5 py-24 text-[#f3eee3] md:px-12"
    >
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <p className="eyebrow text-[#f3eee3]/60">
            Worn — one spray, eight hours
          </p>
          <h2 className="display mt-4 text-[12vw] md:text-[5.5vw]">
            The night, <em>on skin.</em>
          </h2>
        </Reveal>
        <div className="relative mt-14 md:mt-20">
          {/* The connecting line — the eight hours, drawn once. */}
          <div
            aria-hidden
            className="absolute left-0 right-0 top-[7px] hidden h-px bg-[#f3eee3]/20 md:block"
          />
          <ol className="grid grid-cols-1 gap-10 md:grid-cols-4 md:gap-8">
            {WORN_TIMELINE.map((beat, i) => (
              <li key={beat.time} className="relative">
                <Reveal delay={i * 0.08}>
                  <span
                    aria-hidden
                    className="relative block h-[15px] w-[15px] rounded-full border-2 border-[#c9a227] bg-[#14110d]"
                  />
                  <p className="display mt-5 text-4xl text-[#c9a227] md:text-5xl">
                    {beat.time}
                  </p>
                  <p className="display mt-3 text-2xl italic">{beat.title}</p>
                  <p className="mt-3 max-w-xs text-[14px] leading-relaxed text-[#f3eee3]/75">
                    {beat.body}
                  </p>
                  <p className="eyebrow mt-4 text-[#f3eee3]/50">
                    On the {beat.object.toLowerCase()}
                  </p>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
