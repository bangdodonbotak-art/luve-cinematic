"use client";

import { useEffect, useRef } from "react";
import { ACTS } from "@/lib/film";

/**
 * Left act index: scramble-settle letters + 8px active marker + deep links.
 * Row 7 is "↓ Notes" — a navigation affordance, not an act.
 * Scramble is hand-rolled (no ScrambleTextPlugin bytes): chars settle
 * from random to final, 0.05s per char.
 */
export default function ActIndex({
  act,
  filmReleased,
  onJump,
  onNotes,
}: {
  act: number;
  filmReleased: boolean;
  onJump: (i: number) => void;
  onNotes: () => void;
}) {
  const labelRefs = useRef<(HTMLSpanElement | null)[]>([]);

  useEffect(() => {
    // Scramble-settle the active row's label on act change.
    const el = labelRefs.current[act];
    if (!el) return;
    const finalText = el.dataset.final ?? "";
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ&";
    let frame = 0;
    const total = finalText.length * 2 + 6;
    const id = window.setInterval(() => {
      frame += 1;
      const settled = Math.floor((frame / total) * finalText.length);
      let out = "";
      for (let i = 0; i < finalText.length; i++) {
        out +=
          i < settled || finalText[i] === " "
            ? finalText[i]
            : chars[Math.floor(Math.random() * chars.length)];
      }
      el.textContent = out;
      if (frame >= total) {
        el.textContent = finalText;
        window.clearInterval(id);
      }
    }, 50);
    return () => window.clearInterval(id);
  }, [act]);

  return (
    // Top-anchored below the HUD (top-[120px]), NOT vertically centred:
    // a centred rail collides with the bottom-anchored scene slate and,
    // in Act 5, with the centred headline + CTA (audit H2). Rows are
    // tightened so the rail ends well above the slate on short viewports.
    <nav
      aria-label="Acts"
      data-act-index
      className="absolute top-[120px] left-5 z-[6] hidden flex-col gap-0.5 md:flex"
    >
      {ACTS.map((a, i) => (
        <button
          key={a.id}
          type="button"
          onClick={() => onJump(i)}
          aria-current={act === i ? "step" : undefined}
          aria-label={`${a.time} — ${a.title}`}
          className="relative flex min-h-[32px] items-center py-0.5 pl-4 text-left text-[11px] uppercase tracking-[0.24em] transition-colors"
          data-no-linger
        >
          {act === i && (
            <span
              className="absolute top-1/2 left-0 h-[2px] w-[8px] -translate-y-1/2 bg-ember"
              aria-hidden="true"
            />
          )}
          <span
            ref={(el) => {
              labelRefs.current[i] = el;
            }}
            data-final={a.time}
            className={act === i ? "text-bone" : "text-bone/50"}
          >
            {a.time}
          </span>
          <span className={`ml-2 ${act === i ? "text-ember" : "text-bone/40"}`}>
            {a.title}
          </span>
        </button>
      ))}
      <button
        type="button"
        onClick={onNotes}
        aria-label="Go to the Notes section"
        className={`relative flex min-h-[32px] items-center py-0.5 pl-4 text-left text-[11px] uppercase tracking-[0.24em] transition-colors ${
          filmReleased ? "text-ember" : "text-bone/50"
        }`}
        data-no-linger
      >
        ↓ Notes
      </button>
    </nav>
  );
}
