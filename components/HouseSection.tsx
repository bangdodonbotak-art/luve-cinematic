"use client";

import { HOUSE } from "@/lib/site-data";
import Reveal from "./Reveal";

// House of LUVE — one paragraph, concept-honest. No fake heritage,
// no fake years, no fake awards. The truth is the story: one person
// made everything here himself.
export default function HouseSection() {
  return (
    <section
      id="house"
      className="relative overflow-hidden bg-[#f3eee3] px-5 py-24 text-[#14110d] md:px-12"
    >
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-12 md:grid-cols-[1.1fr_1fr] md:gap-20 md:items-center">
        <Reveal>
          <p className="eyebrow text-[#6b5f4f]">{HOUSE.eyebrow}</p>
          <h2 className="display mt-4 text-[12vw] md:text-[5vw]">
            Made by one person, <em>in one room.</em>
          </h2>
          <p className="mt-6 max-w-xl text-[16px] leading-relaxed text-[#3f362c]">
            {HOUSE.body}
          </p>
        </Reveal>
        <Reveal delay={0.1}>
          <div className="relative overflow-hidden">
            <img
              src="/bottle-detail.webp"
              alt="LUVE Eau de Parfum — the bottle, a detail"
              loading="lazy"
              decoding="async"
              className="aspect-[4/3] w-full object-cover"
            />
            <p className="eyebrow mt-4 text-[#6b5f4f]">
              Film &amp; photography — made by hand, in one room
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
