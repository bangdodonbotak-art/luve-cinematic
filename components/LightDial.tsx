"use client";

import { useEffect, useState } from "react";
import { CHAPTERS } from "@/lib/site-data";

// Light Dial — 64px, desktop only. A clock + a navigator, not a gimmick:
// the gold arc is the sun's path 00:00 → 08:00, the dot rides it, the label
// names the NEXT chapter's time ("Next → 04:00", never "Next chapter").
// Hidden while the hero is in view and while the footer is visible
// (v4: the dial covered the footer credits).
export default function LightDial({
  onJump,
}: {
  onJump: (id: string) => void;
}) {
  const [progress, setProgress] = useState(0);
  const [next, setNext] = useState<{ id: string; time: string } | null>(null);
  const [hidden, setHidden] = useState(true);

  useEffect(() => {
    let raf = 0;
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

      // Current chapter = last chapter whose top is at or above the middle
      // of the viewport. Next = the chapter after it; null at the last
      // chapter (dial becomes "Back to the start"). At the hero (before
      // any chapter) the next chapter is the first one.
      let currentIdx = -1;
      CHAPTERS.forEach((c, i) => {
        const el = document.getElementById(c.id);
        if (el && el.offsetTop <= y + vh * 0.5) currentIdx = i;
      });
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
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  const minutes = Math.round(progress * 480); // 8 hours = 480 minutes
  const hh = String(Math.floor(minutes / 60)).padStart(2, "0");
  const mm = String(minutes % 60).padStart(2, "0");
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
      className={`fixed bottom-5 left-5 z-40 hidden items-center gap-3 transition-all duration-500 md:flex ${
        hidden ? "pointer-events-none translate-y-3 opacity-0" : "opacity-100"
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
            {hh}:{mm}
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
