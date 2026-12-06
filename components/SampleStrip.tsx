"use client";

import { SAMPLE, WA_URL, WA_TEXT } from "@/lib/site-data";
import Reveal from "./Reveal";
import Magnetic from "./MagneticButton";

// The sample — before the bottle. What it is, and what happens after
// you message. Concept copy: a 2 ml spray, three nights, one decision.
export default function SampleStrip() {
  return (
    <section
      id="sample"
      className="relative overflow-hidden bg-[#14110d] px-5 py-24 text-[#f3eee3] md:px-12"
    >
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <p className="eyebrow text-[#f3eee3]/60">{SAMPLE.eyebrow}</p>
          <h2 className="display mt-4 max-w-3xl text-[12vw] md:text-[5.5vw]">
            Wear it first. <em>Decide later.</em>
          </h2>
          <p className="mt-6 max-w-xl text-[16px] leading-relaxed text-[#f3eee3]/75">
            {SAMPLE.body}
          </p>
        </Reveal>
        <div className="mt-14 grid grid-cols-1 gap-10 md:grid-cols-3 md:gap-8">
          {SAMPLE.steps.map((step, i) => (
            <Reveal key={step.n} delay={i * 0.08}>
              <p className="display text-5xl text-[#c9a227]">{step.n}</p>
              <p className="display mt-4 text-2xl italic">{step.title}</p>
              <p className="mt-3 max-w-xs text-[14px] leading-relaxed text-[#f3eee3]/75">
                {step.body}
              </p>
            </Reveal>
          ))}
        </div>
        <Reveal delay={0.2}>
          <Magnetic
            href={`${WA_URL}?text=${encodeURIComponent(WA_TEXT)}`}
            className="mt-14 inline-flex min-h-14 items-center rounded-full bg-[#f3eee3] px-8 text-[13px] font-medium tracking-[0.14em] text-[#14110d] uppercase transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg"
          >
            Ask about the sample ↗
          </Magnetic>
        </Reveal>
      </div>
    </section>
  );
}
