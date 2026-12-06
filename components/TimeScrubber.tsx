"use client";

import { useEffect, useRef, useState } from "react";
import { CHAPTERS } from "@/lib/site-data";
import { subscribeScrollProgress } from "@/lib/scroll-progress";

// Mobile time control (the dial is desktop-only). A fixed bottom pill:
// live 00:00→08:00 readout (snapped to the chapter you are standing in),
// a draggable range that scrubs page scroll, and chapter-time chips to
// jump. Hidden while the footer is visible (it would cover the credits).
export default function TimeScrubber({
  scrollToY,
  scrollToId,
}: {
  scrollToY: (y: number) => void;
  scrollToId: (id: string) => void;
}) {
  const [progress, setProgress] = useState(0);
  const [currentTime, setCurrentTime] = useState("00:00");
  const [hidden, setHidden] = useState(false);
  const dragging = useRef(false);

  useEffect(() => {
    const update = () => {
      const y = window.scrollY;
      const vh = window.innerHeight;
      let idx = -1;
      CHAPTERS.forEach((c, i) => {
        const el = document.getElementById(c.id);
        if (el && el.offsetTop <= y + vh * 0.25) idx = i;
      });
      setCurrentTime(idx === -1 ? "00:00" : CHAPTERS[idx].time);
      const footerEl = document.getElementById("footer");
      setHidden(
        footerEl ? footerEl.getBoundingClientRect().top < vh : false,
      );
      if (!dragging.current) {
        const max = document.documentElement.scrollHeight - vh;
        setProgress(max > 0 ? Math.min(1, Math.max(0, y / max)) : 0);
      }
    };
    const unsub = subscribeScrollProgress(update);
    update();
    return unsub;
  }, []);

  const onScrub = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = Number(e.target.value) / 480;
    setProgress(v);
    const max = document.documentElement.scrollHeight - window.innerHeight;
    scrollToY(v * max);
  };

  return (
    <div
      className={`fixed inset-x-3 bottom-3 z-50 transition-all duration-500 md:hidden ${
        hidden
          ? "pointer-events-none translate-y-24 opacity-0"
          : "opacity-100"
      }`}
      role="group"
      aria-label="Scrub through the eight hours"
    >
      <div className="rounded-2xl border border-[#14110d]/10 bg-[#f3eee3]/95 px-4 pb-2 pt-2.5 shadow-lg backdrop-blur">
        <div className="flex items-center justify-between">
          <span className="text-[13px] font-medium tracking-wide text-[#14110d]">
            {currentTime}{" "}
            <span className="text-[10px] tracking-[0.14em] text-[#6b5f4f]">
              ON SKIN
            </span>
          </span>
          <span className="text-[10px] tracking-[0.18em] text-[#6b5f4f] uppercase">
            Drag the light
          </span>
        </div>
        <input
          type="range"
          min={0}
          max={480}
          value={Math.round(progress * 480)}
          onChange={onScrub}
          onPointerDown={() => {
            dragging.current = true;
          }}
          onPointerUp={() => {
            dragging.current = false;
          }}
          onPointerCancel={() => {
            dragging.current = false;
          }}
          aria-label="Scrub time from 00:00 to 08:00"
          className="w-full accent-[#9a7414]"
        />
        <div className="flex justify-between">
          {CHAPTERS.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => scrollToId(c.id)}
              aria-label={`Jump to ${c.time} ${c.title}`}
              className="flex min-h-7 items-center px-1 text-[10px] font-medium tracking-wider text-[#6b5f4f]"
            >
              {c.time}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
