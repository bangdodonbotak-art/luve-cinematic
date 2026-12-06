"use client";

import type { Chapter } from "@/lib/site-data";

// One chapter of the backwards day. Landscape chapters go full-bleed with
// the film behind a paper veil; portrait chapters split — film on one side,
// words on the other. The video is real LUVE footage, muted + looping.
export default function Chapter({
  chapter,
  index,
}: {
  chapter: Chapter;
  index: number;
}) {
  const flip = index % 2 === 1;

  if (!chapter.portrait) {
    return (
      <section
        id={chapter.id}
        data-chapter={chapter.id}
        data-header-theme="dark"
        className="relative flex min-h-[105svh] flex-col justify-end overflow-hidden"
      >
        <div className="absolute inset-0">
          <video
            className="chapter-media h-full w-full object-cover"
            src={chapter.video}
            poster={chapter.poster}
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#191410]/85 via-[#191410]/25 to-[#191410]/10" />
        </div>
        <div className="relative px-5 pb-16 pt-40 md:px-12 md:pb-24">
          <p className="eyebrow text-[#f3eee3]/80">
            {chapter.kicker} — {chapter.time}
          </p>
          <h2 className="display mt-4 max-w-5xl text-[13vw] text-[#f3eee3] md:text-[7.5vw]">
            {chapter.line}
          </h2>
          <div className="mt-6 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <p className="max-w-md text-[15px] leading-relaxed text-[#f3eee3]/85">
              {chapter.body}
            </p>
            <p className="display shrink-0 text-5xl italic text-[#f3eee3] md:text-6xl">
              {chapter.title}
            </p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      id={chapter.id}
      data-chapter={chapter.id}
      data-header-theme="light"
      className="relative grid min-h-[100svh] grid-cols-1 overflow-hidden md:grid-cols-2"
    >
      <div
        className={`relative min-h-[62svh] overflow-hidden ${flip ? "md:order-2" : ""}`}
      >
        <video
          className="chapter-media absolute inset-0 h-full w-full object-cover"
          src={chapter.video}
          poster={chapter.poster}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
        />
      </div>
      <div
        className={`flex flex-col justify-center px-5 py-16 md:px-12 md:py-24 ${
          flip ? "md:order-1 md:text-right md:items-end" : ""
        }`}
      >
        <p className="eyebrow text-[#8a7d6b]">
          {chapter.kicker} — {chapter.time}
        </p>
        <h2 className="display mt-5 max-w-xl text-[11vw] text-[#191410] md:text-[4.6vw]">
          {chapter.line}
        </h2>
        <p className="mt-6 max-w-md text-[15px] leading-relaxed text-[#4a3f33]">
          {chapter.body}
        </p>
        <p className="display mt-10 text-5xl italic text-[#b98a2f] md:text-6xl">
          {chapter.title}
        </p>
      </div>
    </section>
  );
}
