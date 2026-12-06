"use client";

// Fixed dial, bottom-left: the hour on skin, counting DOWN from 08:00 to
// 00:00 as the reader scrolls backwards through the day. Circle only —
// the chapter list used to overlap headlines and body copy, so it lives in
// the footer now. Clicking the dial jumps to the next chapter down the day.
// Hidden while the hero is on screen (the hero shows 08:00 itself).
export default function TimeDial({
  activeIndex,
  progress,
  visible,
  onJump,
}: {
  activeIndex: number;
  progress: number; // 0 at the top (08:00) → 1 at the spray (00:00)
  visible: boolean;
  onJump: (id: string) => void;
}) {
  const totalMinutes = 8 * 60;
  const remaining = Math.max(0, Math.round(totalMinutes * (1 - progress)));
  const hh = String(Math.floor(remaining / 60)).padStart(2, "0");
  const mm = String(remaining % 60).padStart(2, "0");
  const R = 26;
  const C = 2 * Math.PI * R;

  return (
    <button
      onClick={() => {
        const next = Math.min(activeIndex + 1, 4);
        onJump(["amber-musk", "woody", "floral", "fruity", "spray"][next]);
      }}
      aria-label="Next chapter — scroll back in time"
      title="Next chapter"
      className={`fixed bottom-5 left-5 z-40 hidden transition-opacity duration-500 md:block ${
        visible ? "opacity-100" : "pointer-events-none opacity-0"
      }`}
    >
      <span className="relative block h-14 w-14 rounded-full border border-[#191410]/15 bg-[#f3eee3]/90 shadow-[0_8px_30px_rgba(25,20,16,0.18)] backdrop-blur">
        <svg viewBox="0 0 64 64" className="h-14 w-14 -rotate-90">
          <circle
            cx="32"
            cy="32"
            r={R}
            fill="none"
            stroke="rgba(25,20,16,0.15)"
            strokeWidth="1"
          />
          <circle
            cx="32"
            cy="32"
            r={R}
            fill="none"
            stroke="#b98a2f"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeDasharray={C}
            strokeDashoffset={C * (1 - progress)}
          />
        </svg>
        <span className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-display text-[13px] leading-none text-[#191410]">
            {hh}:{mm}
          </span>
          <span className="mt-0.5 text-[8px] font-medium uppercase tracking-[0.22em] text-[#8a7d6b]">
            on skin
          </span>
        </span>
      </span>
    </button>
  );
}
