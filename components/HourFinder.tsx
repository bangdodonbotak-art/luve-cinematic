"use client";

import { useState } from "react";
import { HOURS, HERO } from "@/lib/site-data";

// Find your hour: when do you spray? The answer changes the line — and the
// bottle stays the same.
export default function HourFinder() {
  const [active, setActive] = useState(HOURS[0].id);
  const hour = HOURS.find((h) => h.id === active) ?? HOURS[0];

  return (
    <section
      id="hour"
      data-header-theme="dark"
      className="bg-[#191410] px-5 py-24 text-[#f3eee3] md:px-12 md:py-36"
    >
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-12 md:grid-cols-[1fr_1fr] md:gap-20">
        <div>
          <p className="eyebrow text-[#f3eee3]/60">Find your hour</p>
          <h2 className="display mt-4 text-[12vw] md:text-[5vw]">
            When do <em>you</em> spray?
          </h2>
          <div className="mt-10 flex flex-wrap gap-2" role="tablist" aria-label="Time of day">
            {HOURS.map((h) => (
              <button
                key={h.id}
                role="tab"
                aria-selected={h.id === active}
                onClick={() => setActive(h.id)}
                className={`rounded-full border px-6 py-3 text-[13px] font-medium tracking-[0.12em] uppercase transition-all duration-300 ${
                  h.id === active
                    ? "border-[#b98a2f] bg-[#b98a2f] text-[#191410]"
                    : "border-[#f3eee3]/25 text-[#f3eee3]/75 hover:border-[#f3eee3]/60"
                }`}
              >
                {h.name} · {h.time}
              </button>
            ))}
          </div>
          <div key={hour.id} className="mt-10">
            <p className="display text-3xl italic leading-snug text-[#f3eee3] md:text-4xl">
              “{hour.line}”
            </p>
            <p className="mt-4 text-[14px] leading-relaxed text-[#f3eee3]/65">
              {hour.notes}
            </p>
          </div>
        </div>
        <div className="relative overflow-hidden">
          <img
            src={HERO.bottleCutout}
            alt="LUVE Eau de Parfum — the bottle"
            className="h-full w-full object-cover"
          />
          <p className="eyebrow absolute bottom-4 left-4 text-[#f3eee3]/80">
            Eau de Parfum — 50 ml
          </p>
        </div>
      </div>
    </section>
  );
}
