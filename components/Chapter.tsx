"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useMotion } from "@/lib/motion-gate";
import Reveal from "./Reveal";
import { KineticWords } from "./Kinetic";
import type { Chapter } from "@/lib/site-data";

gsap.registerPlugin(ScrollTrigger);

// One chapter of the day, moving FORWARD 00:00 → 08:00.
// - Film lazy-loads: preload="none", src set by IntersectionObserver ±200px.
// - The video is played explicitly when it enters the viewport (never left
//   to browser autoplay alone); the poster Ken-Burns until it starts.
// - A slow light sweep drifts across the film (12s loop, only while visible).
// - Grade is a RAMP per chapter (cold → amber → cream), not one wash.
// - NO timecode / progress hairline on the film (v4 lesson: generic UI
//   reads as slop; time lives in the light and the copy).
export default function Chapter({
  chapter,
  index,
}: {
  chapter: Chapter;
  index: number;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const mediaRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [visible, setVisible] = useState(false);
  const [playing, setPlaying] = useState(false);
  const { allowed } = useMotion();

  useEffect(() => {
    const el = sectionRef.current;
    const video = videoRef.current;
    if (!el || !video) return;
    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        setVisible(entry.isIntersecting);
        if (entry.isIntersecting) {
          if (!video.getAttribute("src")) {
            video.setAttribute("src", chapter.video);
            video.load();
          }
          void video
            .play()
            .then(() => setPlaying(true))
            .catch(() => setPlaying(false));
        } else {
          video.pause();
          setPlaying(false);
        }
      },
      { rootMargin: "600px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [chapter.video]);

  // Gentle parallax on the film (±6%, transform only), scrubbed.
  useEffect(() => {
    if (!allowed) return;
    const media = mediaRef.current;
    const section = sectionRef.current;
    if (!media || !section) return;
    const tween = gsap.fromTo(
      media,
      { yPercent: -6 },
      {
        yPercent: 6,
        ease: "none",
        scrollTrigger: {
          trigger: section,
          start: "top bottom",
          end: "bottom top",
          scrub: true,
        },
      },
    );
    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
      gsap.set(media, { yPercent: 0 });
    };
  }, [allowed]);

  const dark = chapter.dark;
  const eyebrowCls = dark ? "text-[#f3eee3]/85" : "text-[#6b5f4f]";
  const bodyCls = dark ? "text-[#f3eee3]/85" : "text-[#3f362c]";
  const titleCls = dark ? "text-[#c98a1b]" : "text-[#9a7414]";
  const headingCls = dark ? "text-[#f3eee3]" : "text-[#14110d]";

  const media = (
    <div ref={mediaRef} className="absolute inset-0 scale-[1.12] overflow-hidden">
      <img
        src={chapter.poster}
        alt=""
        aria-hidden
        className={`kb absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${
          playing ? "opacity-0" : "opacity-100"
        }`}
      />
      <video
        ref={videoRef}
        className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${
          playing ? "opacity-100" : "opacity-0"
        }`}
        muted
        loop
        playsInline
        preload="none"
        aria-label={`Film — ${chapter.title}, ${chapter.time}`}
      />
      {/* Grade tint — one light direction, temperature changes per chapter. */}
      <div className="absolute inset-0" style={{ backgroundColor: chapter.tint }} />
      {/* Sun glow — this chapter's light, a soft radial bloom over the film. */}
      <div
        className="pointer-events-none absolute inset-0"
        aria-hidden
        style={{
          background: `radial-gradient(circle at ${chapter.glowPos}, ${chapter.glow}, transparent 68%)`,
        }}
      />
      {/* Light sweep — a soft beam, 12s loop, only while the chapter is seen. */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
        <div
          className="sweep absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/10 to-transparent"
          style={{ animationPlayState: visible && allowed ? "running" : "paused" }}
        />
      </div>
    </div>
  );

  const text = (
    <>
      <p className={`eyebrow ${eyebrowCls}`}>{chapter.kicker}</p>
      <h2 className={`display mt-5 max-w-xl text-[11vw] md:text-[4.6vw] ${headingCls}`}>
        <KineticWords text={chapter.line} />
      </h2>
      <p className={`mt-6 max-w-md text-[15px] leading-relaxed ${bodyCls}`}>
        {chapter.body}
      </p>
      <p className={`display shimmer mt-10 text-5xl italic md:text-6xl ${titleCls}`}>
        <KineticWords text={chapter.title} />
      </p>
    </>
  );

  // ---- split layouts (film one side, words the other) ----
  if (chapter.layout === "split-left" || chapter.layout === "split-right") {
    const flip = chapter.layout === "split-right";
    return (
      <section
        ref={sectionRef}
        id={chapter.id}
        data-chapter={chapter.id}
        className="relative grid grid-cols-1 overflow-hidden md:grid-cols-2"
        style={{ backgroundColor: chapter.bg }}
      >
        <div className={`relative min-h-[62svh] overflow-hidden ${flip ? "md:order-2" : ""}`}>
          {media}
        </div>
        <div
          className={`flex flex-col justify-center px-5 py-16 md:px-12 md:py-24 ${
            flip ? "md:order-1 md:items-end md:text-right" : ""
          }`}
        >
          <Reveal>{text}</Reveal>
        </div>
      </section>
    );
  }

  // ---- full-bleed landscape (text over the film) ----
  if (chapter.layout === "full-left" || chapter.layout === "full-right") {
    const right = chapter.layout === "full-right";
    return (
      <section
        ref={sectionRef}
        id={chapter.id}
        data-chapter={chapter.id}
        className="relative flex min-h-[105svh] flex-col justify-end overflow-hidden"
        style={{ backgroundColor: chapter.bg }}
      >
        {media}
        <div
          className="absolute inset-0"
          style={{ background: chapter.veil }}
          aria-hidden
        />
        {right && (
          <p
            aria-hidden
            className="display pointer-events-none absolute right-5 top-24 select-none text-[26vw] text-[#f3eee3]/10 md:right-12 md:text-[15vw]"
          >
            {chapter.time}
          </p>
        )}
        <div
          className={`relative px-5 pb-16 pt-40 md:px-12 md:pb-24 ${
            right ? "md:flex md:flex-col md:items-end md:text-right" : ""
          }`}
        >
          <Reveal>
            <p className={`eyebrow ${eyebrowCls}`}>{chapter.kicker}</p>
            <h2 className={`display mt-4 max-w-5xl text-[13vw] md:text-[7.5vw] ${headingCls}`}>
              <KineticWords text={chapter.line} />
            </h2>
            <div
              className={`mt-6 flex flex-col gap-6 md:flex-row md:items-end ${
                right ? "md:justify-end" : "md:justify-between"
              }`}
            >
              <p className={`max-w-md text-[15px] leading-relaxed ${bodyCls}`}>
                {chapter.body}
              </p>
              <p className={`display shimmer shrink-0 text-5xl italic md:text-6xl ${titleCls}`}>
                <KineticWords text={chapter.title} />
              </p>
            </div>
          </Reveal>
        </div>
      </section>
    );
  }

  // ---- center (08:00, morning, cream) — film in a framed box ----
  return (
    <section
      ref={sectionRef}
      id={chapter.id}
      data-chapter={chapter.id}
      className="relative overflow-hidden px-5 pb-24 pt-24 md:px-12"
      style={{ backgroundColor: chapter.bg }}
    >
      <div className="mx-auto max-w-6xl text-center">
        <Reveal>
          <p className={`eyebrow ${eyebrowCls}`}>{chapter.kicker}</p>
          <h2 className={`display mx-auto mt-5 max-w-4xl text-[12vw] md:text-[6vw] ${headingCls}`}>
            <KineticWords text={chapter.line} />
          </h2>
          <p className={`mx-auto mt-6 max-w-md text-[15px] leading-relaxed ${bodyCls}`}>
            {chapter.body}
          </p>
          <p className={`display shimmer mt-8 text-5xl italic md:text-6xl ${titleCls}`}>
            <KineticWords text={chapter.title} />
          </p>
        </Reveal>
        <Reveal delay={0.15} className="mt-12">
          <div className="relative mx-auto aspect-video max-w-5xl overflow-hidden">
            {media}
            <div
              className="absolute inset-0"
              style={{ background: chapter.veil }}
              aria-hidden
            />
          </div>
          <p className="eyebrow mt-4 text-[#6b5f4f]">08:00 — the sun is up</p>
        </Reveal>
      </div>
    </section>
  );
}
