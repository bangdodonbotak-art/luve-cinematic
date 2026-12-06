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
// Full $100k pass:
// - ONE LOCKED SHOT per chapter (no montage lottery), landscape on
//   desktop / portrait on mobile, 480p variants on small screens or
//   slow connections (viewport + navigator.connection).
// - Film lazy-loads: preload="none", src set by IntersectionObserver
//   ±200px (was 600px — the old margin made the first video eager).
// - Hover-scrub ("touch the time"): pointer X over a chapter film
//   scrubs video.currentTime, pausing the loop on hover, resuming on
//   leave. Pointer:fine only.
// - Grade TRANSITIONS: the section background scrubs from this
//   chapter's bg to the next chapter's bg — no more hard colour cuts.
// - Sun glow drifts with scroll (GSAP scrub on opacity/position).
// - Five DISTINCT art directions (v3.1): macro / vertical / ghost /
//   split-line / sunrise — no two chapters share a frame.
// - NO timecode / progress hairline on the film (v4 lesson: generic UI
//   reads as slop; time lives in the light and the copy).

function pickFilm(chapter: Chapter): string {
  if (typeof window === "undefined") return chapter.film.desktop;
  const mobile = window.matchMedia("(max-width: 767px)").matches;
  const conn = (
    navigator as Navigator & {
      connection?: { effectiveType?: string; saveData?: boolean };
    }
  ).connection;
  const slow =
    !!conn &&
    (conn.saveData === true ||
      ["slow-2g", "2g", "3g"].includes(conn.effectiveType ?? ""));
  const f = chapter.film;
  if (mobile) return slow ? f.mobile480 : f.mobile;
  return slow ? f.desktop480 : f.desktop;
}

export default function Chapter({
  chapter,
  index,
  nextBg,
}: {
  chapter: Chapter;
  index: number;
  nextBg?: string;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const mediaRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [visible, setVisible] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [scrubbing, setScrubbing] = useState(false);
  const [hovering, setHovering] = useState(false);
  const { allowed } = useMotion();
  const finePointer =
    typeof window !== "undefined" &&
    window.matchMedia("(pointer: fine)").matches;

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
            video.setAttribute("src", pickFilm(chapter));
            video.load();
          }
          if (!scrubbing) {
            void video
              .play()
              .then(() => setPlaying(true))
              .catch(() => setPlaying(false));
          }
        } else {
          video.pause();
          setPlaying(false);
        }
      },
      { rootMargin: "200px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chapter.film.desktop]);

  // Gentle parallax on the film (±6%, transform only), scrubbed.
  // Sun glow drifts with scroll. Grade scrubs to the next chapter's bg.
  useEffect(() => {
    if (!allowed) return;
    const media = mediaRef.current;
    const glow = glowRef.current;
    const section = sectionRef.current;
    if (!media || !section) return;
    const tweens: gsap.core.Tween[] = [];
    tweens.push(
      gsap.fromTo(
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
      ),
    );
    if (glow) {
      tweens.push(
        gsap.fromTo(
          glow,
          { opacity: 0.45, xPercent: -4 },
          {
            opacity: 1,
            xPercent: 4,
            ease: "none",
            scrollTrigger: {
              trigger: section,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          },
        ),
      );
    }
    if (nextBg) {
      tweens.push(
        gsap.fromTo(
          section,
          { backgroundColor: chapter.bg },
          {
            backgroundColor: nextBg,
            ease: "none",
            scrollTrigger: {
              trigger: section,
              start: "bottom 85%",
              end: "bottom top",
              scrub: true,
            },
          },
        ),
      );
    }
    return () => {
      tweens.forEach((t) => {
        t.scrollTrigger?.kill();
        t.kill();
      });
      gsap.set(media, { yPercent: 0 });
      if (glow) gsap.set(glow, { opacity: 1, xPercent: 0 });
      if (nextBg) gsap.set(section, { backgroundColor: chapter.bg });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allowed, nextBg]);

  const dark = chapter.dark;
  const eyebrowCls = dark ? "text-[#f3eee3]/85" : "text-[#6b5f4f]";
  const bodyCls = dark ? "text-[#f3eee3]/85" : "text-[#3f362c]";
  // Champagne gold on dark, dark gold on cream (champagne fails 3:1 on cream).
  const titleCls = dark ? "text-[#c9a227]" : "text-[#9a7414]";
  const headingCls = dark ? "text-[#f3eee3]" : "text-[#14110d]";
  const ghostCls = dark ? "text-[#f3eee3]/[0.07]" : "text-[#14110d]/[0.07]";

  // Hover-scrub ("touch the time") is attached to the SECTION, not the
  // media div: the text container and veil cover the film, so pointer
  // events over the lower 2/3 of a chapter never reach the media div.
  // The ratio is computed against the media rect, so the time mapping
  // stays exact wherever the pointer is inside the chapter.
  const onScrubEnter = () => {
    if (!finePointer) return;
    setHovering(true);
    const video = videoRef.current;
    if (video && playing) {
      video.pause();
      setScrubbing(true);
    }
  };

  const onScrubMove = (e: React.PointerEvent<HTMLElement>) => {
    const video = videoRef.current;
    const media = mediaRef.current;
    if (!finePointer || !video || !video.duration || !playing || !media) return;
    const rect = media.getBoundingClientRect();
    const ratio = Math.min(
      1,
      Math.max(0, (e.clientX - rect.left) / rect.width),
    );
    video.currentTime = ratio * video.duration;
  };

  const onScrubLeave = () => {
    setHovering(false);
    const video = videoRef.current;
    if (video && scrubbing) {
      setScrubbing(false);
      void video.play().catch(() => undefined);
    }
  };

  const scrubHandlers = {
    onPointerEnter: onScrubEnter,
    onPointerMove: onScrubMove,
    onPointerLeave: onScrubLeave,
  };

  const media = (
    <div ref={mediaRef} className="absolute inset-0 scale-[1.12] overflow-hidden">
      <picture>
        <source media="(max-width: 767px)" srcSet={chapter.poster.mobile} />
        <img
          src={chapter.poster.desktop}
          alt=""
          aria-hidden
          loading="lazy"
          decoding="async"
          className={`kb absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${
            playing ? "opacity-0" : "opacity-100"
          }`}
        />
      </picture>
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
      {/* Sun glow — this chapter's light, drifting with scroll. */}
      <div
        ref={glowRef}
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
      {/* Hover-scrub label — the signature interaction, desktop only. */}
      {finePointer && hovering && (
        <p className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-[#14110d]/80 px-4 py-2 text-[11px] font-medium tracking-[0.18em] text-[#f3eee3] uppercase backdrop-blur">
          Scrub the light
        </p>
      )}
    </div>
  );

  const ghost = (size: string) => (
    <p
      aria-hidden
      className={`display pointer-events-none absolute select-none ${size} ${ghostCls}`}
    >
      {chapter.time}
    </p>
  );

  const kicker = <p className={`eyebrow ${eyebrowCls}`}>{chapter.kicker}</p>;
  const heading = (cls: string) => (
    <h2 className={`display mt-5 max-w-xl ${cls} ${headingCls}`}>
      <KineticWords text={chapter.line} />
    </h2>
  );
  const body = (
    <p className={`mt-6 max-w-md text-[15px] leading-relaxed ${bodyCls}`}>
      {chapter.body}
    </p>
  );
  const title = (cls: string) => (
    <p className={`display mt-10 italic ${cls} ${titleCls}`}>
      <KineticWords text={chapter.title} shimmer />
    </p>
  );

  // ---- 00:00 macro — bottle macro, full-bleed, stacked type ----
  if (chapter.art === "macro") {
    return (
      <section
        ref={sectionRef}
        id={chapter.id}
        data-chapter={chapter.id}
        className="relative flex min-h-[105svh] flex-col justify-end overflow-hidden"
        style={{ backgroundColor: chapter.bg }}
        {...scrubHandlers}
      >
        {media}
        <div className="pointer-events-none absolute inset-0" style={{ background: chapter.veil }} aria-hidden />
        {ghost("right-4 top-16 text-[34vw] md:right-10 md:text-[20vw]")}
        <div className="relative px-5 pb-16 pt-40 md:px-12 md:pb-24">
          <Reveal>
            {kicker}
            <h2 className={`display mt-5 max-w-4xl text-[13vw] md:text-[6.5vw] ${headingCls}`}>
              <KineticWords text={chapter.line} scrub />
            </h2>
            <div className="mt-6 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
              {body}
              {title("shrink-0 text-6xl md:text-7xl")}
            </div>
          </Reveal>
        </div>
      </section>
    );
  }

  // ---- 00:15 vertical — still life, vertical headline column ----
  if (chapter.art === "vertical") {
    return (
      <section
        ref={sectionRef}
        id={chapter.id}
        data-chapter={chapter.id}
        className="relative grid grid-cols-1 overflow-hidden md:grid-cols-[1.25fr_1fr]"
        style={{ backgroundColor: chapter.bg }}
        {...scrubHandlers}
      >
        <div className="relative min-h-[62svh] overflow-hidden">{media}</div>
        <div className="relative flex flex-col justify-center gap-8 px-5 py-16 md:flex-row md:items-stretch md:gap-10 md:px-10 md:py-24">
          {ghost("right-2 top-6 text-[22vw] md:text-[9vw]")}
          <div className="relative order-1">
            <Reveal>
              {kicker}
              {/* Mobile: the headline reads horizontally, above the body. */}
              <h2 className={`display mt-5 text-[11vw] md:hidden ${headingCls}`}>
                <KineticWords text={chapter.line} />
              </h2>
              <p className={`mt-6 max-w-md text-[15px] leading-relaxed ${bodyCls}`}>
                {chapter.body}
              </p>
              {title("text-5xl md:text-6xl")}
            </Reveal>
          </div>
          {/* Vertical headline — the column the art direction is named for. */}
          <h2
            className={`display order-2 hidden self-center md:block ${headingCls}`}
            style={{ writingMode: "vertical-rl", fontSize: "clamp(2rem, 3.4vw, 3.4rem)", lineHeight: 1.05 }}
          >
            <KineticWords text={chapter.line} />
          </h2>
        </div>
      </section>
    );
  }

  // ---- 01:00 ghost — the giant "01:00" IS the background ----
  if (chapter.art === "ghost") {
    return (
      <section
        ref={sectionRef}
        id={chapter.id}
        data-chapter={chapter.id}
        className="relative flex min-h-[105svh] flex-col justify-end overflow-hidden"
        style={{ backgroundColor: chapter.bg }}
        {...scrubHandlers}
      >
        {media}
        <div className="pointer-events-none absolute inset-0" style={{ background: chapter.veil }} aria-hidden />
        <p
          aria-hidden
          className={`display pointer-events-none absolute inset-0 flex items-center justify-center select-none text-[38vw] leading-none md:text-[30vw] ${ghostCls}`}
        >
          {chapter.time}
        </p>
        <div className="relative px-5 pb-16 pt-40 md:px-12 md:pb-24">
          <Reveal>
            {kicker}
            <h2 className={`display mt-5 max-w-4xl text-[13vw] md:text-[6.5vw] ${headingCls}`}>
              <KineticWords text={chapter.line} scrub />
            </h2>
            <div className="mt-6 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
              {body}
              {title("shrink-0 text-6xl md:text-7xl")}
            </div>
          </Reveal>
        </div>
      </section>
    );
  }

  // ---- 04:00 split-line — a gold line splits the image from the words ----
  if (chapter.art === "split-line") {
    return (
      <section
        ref={sectionRef}
        id={chapter.id}
        data-chapter={chapter.id}
        className="relative grid grid-cols-1 overflow-hidden md:grid-cols-2"
        style={{ backgroundColor: chapter.bg }}
        {...scrubHandlers}
      >
        <div className="relative min-h-[62svh] overflow-hidden">{media}</div>
        {/* The seam — a 1px gold line down the split, dawn breaking through. */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 left-1/2 hidden w-px bg-gradient-to-b from-transparent via-[#c9a227]/70 to-transparent md:block"
        />
        <div className="relative flex flex-col justify-center px-5 py-16 md:px-12 md:py-24">
          {ghost("right-4 top-6 text-[22vw] md:text-[9vw]")}
          <Reveal>
            {kicker}
            {heading("text-[11vw] md:text-[4.6vw]")}
            {body}
            {title("text-5xl md:text-6xl")}
          </Reveal>
        </div>
      </section>
    );
  }

  // ---- 08:00 sunrise — full-bleed, the biggest moment, bottle returns ----
  return (
    <section
      ref={sectionRef}
      id={chapter.id}
      data-chapter={chapter.id}
      className="relative flex min-h-svh flex-col justify-end overflow-hidden"
      style={{ backgroundColor: chapter.bg }}
      {...scrubHandlers}
    >
      {media}
      <div className="pointer-events-none absolute inset-0" style={{ background: chapter.veil }} aria-hidden />
      {/* The bottle returns, full-height, glowing in the morning light.
          The cutout's black background disappears under screen blend. */}
      <img
        src="/bottle-cutout.webp"
        alt=""
        aria-hidden
        loading="lazy"
        decoding="async"
        className="pointer-events-none absolute bottom-0 right-0 hidden h-full object-cover object-[70%_center] mix-blend-screen md:block"
      />
      {ghost("left-4 top-14 text-[30vw] md:left-10 md:text-[18vw]")}
      <div className="relative px-5 pb-16 pt-40 md:px-12 md:pb-24">
        <Reveal>
          {kicker}
          <h2 className={`display mt-5 max-w-5xl text-[13vw] md:text-[6.5vw] ${headingCls}`}>
            <KineticWords text={chapter.line} scrub />
          </h2>
          <div className="mt-6 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            {body}
            {title("shrink-0 text-6xl md:text-7xl")}
          </div>
          <p className="eyebrow mt-10 text-[#6b5f4f]">08:00 — the sun is up</p>
        </Reveal>
      </div>
    </section>
  );
}
