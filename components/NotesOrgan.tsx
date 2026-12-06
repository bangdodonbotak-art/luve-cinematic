"use client";

import { useState } from "react";
import { NOTE_GROUPS } from "@/lib/site-data";

// The perfumer's organ: three movements. Hovering (or tapping) a movement
// retints the whole section and swaps the film frame + the note list.
export default function NotesOrgan() {
  const [active, setActive] = useState(NOTE_GROUPS[0].id);
  const group = NOTE_GROUPS.find((g) => g.id === active) ?? NOTE_GROUPS[0];

  return (
    <section
      id="notes"
      data-header-theme="light"
      className="relative px-5 py-24 transition-colors duration-700 md:px-12 md:py-36"
      style={{ backgroundColor: group.tint }}
    >
      <div className="mx-auto max-w-6xl">
        <p className="eyebrow text-[#8a7d6b]">The notes — one organ, three movements</p>
        <h2 className="display mt-4 text-[12vw] text-[#191410] md:text-[5.5vw]">
          What the day <em>is made of.</em>
        </h2>

        <div className="mt-12 grid grid-cols-1 gap-10 md:mt-16 md:grid-cols-[1fr_1.1fr] md:gap-16">
          <div className="relative overflow-hidden">
            {/* key changes force a fresh fade via CSS animation on remount */}
            <img
              key={group.id}
              src={group.frame}
              alt={`${group.name} notes — film frame`}
              className="aspect-[4/3] w-full object-cover"
            />
            <p className="eyebrow mt-4 text-[#8a7d6b]">
              {group.name} — {group.when}
            </p>
          </div>

          <div>
            <div className="flex gap-2" role="tablist" aria-label="Note movements">
              {NOTE_GROUPS.map((g) => (
                <button
                  key={g.id}
                  role="tab"
                  aria-selected={g.id === active}
                  onMouseEnter={() => setActive(g.id)}
                  onClick={() => setActive(g.id)}
                  className={`rounded-full border px-5 py-2.5 text-[12px] font-medium tracking-[0.14em] uppercase transition-all duration-300 ${
                    g.id === active
                      ? "border-[#191410] bg-[#191410] text-[#f3eee3]"
                      : "border-[#191410]/25 bg-transparent text-[#191410]/70 hover:border-[#191410]/60"
                  }`}
                >
                  {g.name}
                </button>
              ))}
            </div>
            <ul key={group.id} className="mt-8">
              {group.notes.map((n, i) => (
                <li
                  key={n}
                  className="flex items-baseline justify-between border-b border-[#191410]/12 py-3.5"
                >
                  <span className="display text-2xl text-[#191410] md:text-[1.7rem]">
                    {n}
                  </span>
                  <span className="text-[11px] font-medium tracking-[0.2em] text-[#8a7d6b]">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-6 max-w-md text-[14px] leading-relaxed text-[#4a3f33]">
              {group.id === "top" &&
                "The opening — bright, green, a little loud. Gone in fifteen minutes, remembered all day."}
              {group.id === "heart" &&
                "The middle — the part that walks into the room a second before you do. Floral, open, unhurried."}
              {group.id === "base" &&
                "The staying power — wood, amber, musk. This is what is left on the pillow at 08:00."}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
