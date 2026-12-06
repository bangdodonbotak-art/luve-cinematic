"use client";

import { useEffect, useState } from "react";
import { CHAPTERS } from "@/lib/site-data";
import { subscribeScrollProgress } from "@/lib/scroll-progress";

// Light Dial — 64px, desktop only. A clock + a navigator, not a gimmick:
// the gold arc is the sun's path 00:00 → 08:00, the dot rides it, the
// label names the NEXT chapter's time ("Next → 04:00", never "Next chapter").
// Hidden while the hero is in view and while the footer is visible
// (v4: the dial covered the footer credits).
//
// Full $100k pass: the clock SNAPS to chapter times. The old dial showed
// an interpolated time ("05:03" while standing in the 04:00 chapter) —
// it told the wrong time against the chapter you were reading. Now the
// readout is the chapter you are standing in; the arc still shows the
// continuous sun path. When hidden the button is inert (the old
// opacity-0 + pointer-events-none button was still reachable by Tab).
export default function LightDial({
  onJump,
}: {
  onJump: (id: string) => void;
}) {
  const [progress, setProgress] = useState(0);
  const [currentTime, setCurrentTime] = useState("00:00");
  const [next, setNext] = useState<{ id: string; time: string } | null>(null);
  const [hidden, setHidden] = useState(true);

  useEffect(() => {
    const update = () => {
      const chaptersEl = document.getElementById("chapters");
      const footerEl = document.getElementById("footer");
      const y = window.scrollY;
      const vh = window.innerHeight;

      if (chaptersEl) {
        const top = chaptersEl.offsetTop;
        const span = chaptersEl.offsetHeight - vh;
        setProgress(Math.min(1, Math.max(0, (y - top) / Math.max(1, span))));
      }

      // Current chapter = last chapter whose top is at or above the
      // READING LINE (25% down the viewport). The old 50% rule flipped
      // to the next chapter while you were still standing in this one
      // (chapters are ~1 viewport tall, so the next chapter's top
      // crosses the middle almost immediately). The clock reads THAT
      // chapter's time — never an interpolated minute. At the hero
      // (before any chapter) it reads 00:00.
      let currentIdx = -1;
      CHAPTERS.forEach((c, i) => {
        const el = document.getElementById(c.id);
        if (el && el.offsetTop <= y + vh * 0.25) currentIdx = i;
      });
      setCurrentTime(
        currentIdx === -1 ? "00:00" : CHAPTERS[currentIdx].time,
      );
      let found: { id: string; time: string } | null = null;
      if (currentIdx === -1) {
        found = { id: CHAPTERS[0].id, time: CHAPTERS[0].time };
      } else if (currentIdx < CHAPTERS.length - 1) {
        found = {
          id: CHAPTERS[currentIdx + 1].id,
          time: CHAPTERS[currentIdx + 1].time,
        };
      }
      setNext(found);

      // Hide on hero and on footer.
      const footerVisible = footerEl
        ? footerEl.getBoundingClientRect().top < vh
        : false;
      setHidden(y < vh * 0.5 || footerVisible);
    };
    // One shared scroll source — no private scroll listener.
    const unsub = subscribeScrollProgress(update);
    update();
    return unsub;
  }, []);

  const angle = -90 + progress * 360;
  const rad = (angle * Math.PI) / 180;
  const dotX = 32 + 26 * Math.cos(rad);
  const dotY = 32 + 26 * Math.sin(rad);
  const arcLen = 2 * Math.PI * 26;

  const target = next ?? { id: "hero", time: "00:00" };

  return (
    <button
      type="button"
      onClick={() => onJump(target.id)}
      aria-label={
        next
          ? `Jump to the next chapter, ${next.time}`
          : "Back to the start, 00:00"
      }
      inert={hidden}
      className={`fixed bottom-5 left-5 z-40 hidden items-center gap-3 transition-all duration-500 md:flex ${
        hidden
          ? "invisible translate-y-3 opacity-0"
          : "visible opacity-100"
      }`}
    >
      <span className="relative block h-16 w-16 shrink-0 rounded-full bg-[#f3eee3] shadow-lg ring-1 ring-[#14110d]/10">
        <svg viewBox="0 0 64 64" className="h-16 w-16" aria-hidden>
          <circle cx="32" cy="32" r="26" fill="none" stroke="#14110d" strokeOpacity="0.15" strokeWidth="1.5" />
          <circle
            cx="32"
            cy="32"
            r="26"
            fill="none"
            stroke="#9a7414"
            strokeWidth="2"
            strokeLinecap="round"
            strokeDasharray={arcLen}
            strokeDashoffset={arcLen * (1 - progress)}
            transform="rotate(-90 32 32)"
          />
          <circle cx={dotX} cy={dotY} r="3" fill="#c98a1b" />
          <circle
            cx={dotX}
            cy={dotY}
            r="3"
            fill="none"
            stroke="#c98a1b"
            strokeWidth="1"
            className="dial-pulse"
          />
        </svg>
        <span className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-[13px] font-medium leading-none tracking-wide text-[#14110d]">
            {currentTime}
          </span>
          <span className="mt-1 text-[10px] font-medium leading-none tracking-[0.14em] text-[#6b5f4f]">
            ON SKIN
          </span>
        </span>
      </span>
      <span className="rounded-full bg-[#14110d]/85 px-4 py-3 text-[11px] font-medium tracking-[0.14em] text-[#f3eee3] uppercase backdrop-blur">
        {next ? `Next → ${next.time}` : "Back → 00:00"}
      </span>
    </button>
  );
}
