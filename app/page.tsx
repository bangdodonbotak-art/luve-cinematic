"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { CHAPTERS, HERO, WA_URL } from "@/lib/site-data";
import Cursor from "@/components/Cursor";
import TimeDial from "@/components/TimeDial";
import Chapter from "@/components/Chapter";
import NotesOrgan from "@/components/NotesOrgan";
import HourFinder from "@/components/HourFinder";

gsap.registerPlugin(ScrollTrigger);

const MARQUEE =
  "Eight hours — told backwards — one spray — 08:00 → 00:00 — ";

export default function Page() {
  const [progress, setProgress] = useState(0);
  const [activeIndex, setActiveIndex] = useState(0);
  const [headerDark, setHeaderDark] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const lenisRef = useRef<Lenis | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let lenis: Lenis | null = null;
    if (!reduced) {
      lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
      lenisRef.current = lenis;
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add((time) => lenis?.raf(time * 1000));
      gsap.ticker.lagSmoothing(0);
    }

    const ctx = gsap.context(() => {
      if (!reduced) {
        // Hero intro
        gsap.from("[data-hero-line]", {
          yPercent: 110,
          duration: 1.1,
          ease: "power4.out",
          stagger: 0.12,
          delay: 0.15,
        });
        gsap.from("[data-hero-fade]", {
          opacity: 0,
          y: 16,
          duration: 0.9,
          ease: "power3.out",
          stagger: 0.08,
          delay: 0.7,
        });
        // Generic reveals
        gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) => {
          gsap.from(el, {
            y: 44,
            opacity: 0,
            duration: 1,
            ease: "power3.out",
            scrollTrigger: { trigger: el, start: "top 88%" },
          });
        });
        // Chapter film: slow scale + drift
        gsap.utils.toArray<HTMLElement>(".chapter-media").forEach((media) => {
          gsap.fromTo(
            media,
            { scale: 1.12 },
            {
              scale: 1,
              ease: "none",
              scrollTrigger: {
                trigger: media.closest("section") ?? media,
                start: "top bottom",
                end: "bottom top",
                scrub: true,
              },
            },
          );
        });
      }

      // Header theme: dark text on light sections, light text on dark ones.
      // (mix-blend-difference does NOT work here — the fixed header is its
      // own stacking context, so children have nothing to blend against.)
      gsap.utils.toArray<HTMLElement>("[data-header-theme]").forEach((el) => {
        ScrollTrigger.create({
          trigger: el,
          start: "top 64px",
          end: "bottom 64px",
          onToggle: (self) => {
            if (self.isActive)
              setHeaderDark(el.dataset.headerTheme === "dark");
          },
        });
      });

      // Dial progress across the chapters block
      ScrollTrigger.create({
        trigger: "#chapters",
        start: "top 55%",
        end: "bottom 45%",
        onUpdate: (self) => setProgress(self.progress),
      });
      // Active chapter
      CHAPTERS.forEach((c, i) => {
        ScrollTrigger.create({
          trigger: `#${c.id}`,
          start: "top 55%",
          end: "bottom 45%",
          onToggle: (self) => {
            if (self.isActive) setActiveIndex(i);
          },
        });
      });
    });

    return () => {
      ctx.revert();
      lenis?.destroy();
      lenisRef.current = null;
    };
  }, []);

  const jumpTo = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    if (lenisRef.current) lenisRef.current.scrollTo(el, { offset: 0 });
    else el.scrollIntoView({ behavior: "smooth" });
  };

  const toggleSound = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (soundOn) {
      audio.pause();
      setSoundOn(false);
    } else {
      void audio.play();
      setSoundOn(true);
    }
  };

  return (
    <div className="grain relative min-h-svh">
      <Cursor />
      <audio ref={audioRef} src={HERO.music} loop preload="none" />
      <a
        href="#chapters"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[110] focus:rounded-full focus:bg-[#191410] focus:px-5 focus:py-2.5 focus:text-sm focus:text-[#f3eee3]"
      >
        Skip to the chapters
      </a>

      {/* Nav */}
      <header className="fixed inset-x-0 top-0 z-50 flex items-center justify-between px-5 py-4 md:px-12">
        <a
          href="#top"
          className={`font-display text-[26px] leading-none tracking-[0.08em] transition-colors duration-300 ${
            headerDark ? "text-[#f3eee3]" : "text-[#191410]"
          }`}
        >
          LUVE
        </a>
        <nav
          className={`hidden items-center gap-7 transition-colors duration-300 md:flex ${
            headerDark ? "text-[#f3eee3]" : "text-[#191410]"
          }`}
          aria-label="Sections"
        >
          {[
            ["Chapters", "#chapters"],
            ["Notes", "#notes"],
            ["Your hour", "#hour"],
          ].map(([label, href]) => (
            <a
              key={href}
              href={href}
              onClick={(e) => {
                e.preventDefault();
                jumpTo(href.slice(1));
              }}
              className="text-[12px] font-medium uppercase tracking-[0.2em] transition-opacity hover:opacity-70"
            >
              {label}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <button
            onClick={toggleSound}
            aria-pressed={soundOn}
            className="rounded-full border border-[#191410]/25 bg-[#f3eee3]/80 px-4 py-2 text-[11px] font-medium uppercase tracking-[0.18em] text-[#191410] backdrop-blur transition-colors hover:border-[#191410]"
          >
            {soundOn ? "♪ Sound on" : "♪ Sound off"}
          </button>
          <a
            href={WA_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full bg-[#191410] px-5 py-2 text-[11px] font-medium uppercase tracking-[0.18em] text-[#f3eee3] transition-colors hover:bg-[#b98a2f] hover:text-[#191410]"
          >
            WhatsApp ↗
          </a>
        </div>
      </header>

      <TimeDial
        activeIndex={activeIndex}
        progress={progress}
        visible={progress > 0}
        onJump={jumpTo}
      />

      <main id="top">
        {/* HERO — 08:00, the end of the day, where the story starts */}
        <section
          data-header-theme="light"
          className="relative flex min-h-svh flex-col justify-end overflow-hidden px-5 pb-10 pt-28 md:px-12"
        >
          <div className="pointer-events-none absolute inset-0">
            <img
              src={HERO.bottle}
              alt=""
              aria-hidden
              className="absolute right-[-6%] top-[6%] h-[74%] w-auto rotate-2 object-cover opacity-90 md:right-[4%] md:h-[82%]"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#f3eee3] via-[#f3eee3]/80 to-transparent md:via-[#f3eee3]/25" />
          </div>

          <div className="relative">
            <p data-hero-fade className="eyebrow text-[#8a7d6b]">
              LUVE Eau de Parfum — 50 ml · A sample, not a store
            </p>
            <h1 className="display mt-5 max-w-6xl text-[15.5vw] text-[#191410] md:text-[9.2vw]">
              <span className="block overflow-hidden">
                <span data-hero-line className="block">
                  Eight hours,
                </span>
              </span>
              <span className="block overflow-hidden">
                <span data-hero-line className="block">
                  told <em>backwards.</em>
                </span>
              </span>
            </h1>
            <div className="mt-8 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
              <p
                data-hero-fade
                className="max-w-md text-[15px] leading-relaxed text-[#4a3f33]"
              >
                One spray at 00:00. Eight hours on skin. This page starts
                where the day ends — at 08:00, with the scent still there —
                and walks you back to the first spray.
              </p>
              <div data-hero-fade className="flex items-center gap-6">
                <p className="display text-6xl text-[#191410] md:text-7xl">
                  08:00
                </p>
                <p className="max-w-[10rem] text-[11px] font-medium uppercase leading-relaxed tracking-[0.18em] text-[#8a7d6b]">
                  The lingering — scroll back in time ↓
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Marquee */}
        <div
          aria-hidden
          data-header-theme="dark"
          className="overflow-hidden border-y border-[#191410]/15 bg-[#191410] py-3.5 text-[#f3eee3]"
        >
          <div className="marquee-track flex w-max whitespace-nowrap">
            {[0, 1].map((n) => (
              <span
                key={n}
                className="pr-2 text-[13px] font-medium uppercase tracking-[0.3em]"
              >
                {MARQUEE.repeat(4)}
              </span>
            ))}
          </div>
        </div>

        {/* CHAPTERS */}
        <div id="chapters">
          {CHAPTERS.map((c, i) => (
            <Chapter key={c.id} chapter={c} index={i} />
          ))}
        </div>

        <NotesOrgan />
        <HourFinder />

        {/* FINALE */}
        <section
          data-header-theme="light"
          className="relative overflow-hidden bg-[#f3eee3] px-5 py-28 text-center md:px-12 md:py-40"
        >
          <p data-reveal className="eyebrow text-[#8a7d6b]">
            00:00 — The beginning, again
          </p>
          <h2
            data-reveal
            className="display mx-auto mt-6 max-w-5xl text-[14vw] text-[#191410] md:text-[8vw]"
          >
            Take it <em>with you.</em>
          </h2>
          <p
            data-reveal
            className="mx-auto mt-6 max-w-md text-[15px] leading-relaxed text-[#4a3f33]"
          >
            The sample is the whole story — one spray, eight hours, told
            backwards. Ask about it on WhatsApp. No store, no cart, just a
            sample.
          </p>
          <div data-reveal className="mt-10 flex flex-col items-center gap-4">
            <a
              href={WA_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full bg-[#b98a2f] px-9 py-4 text-[13px] font-bold uppercase tracking-[0.2em] text-[#191410] transition-transform duration-300 hover:scale-[1.03]"
            >
              Chat on WhatsApp ↗
            </a>
            <p className="text-[12px] font-medium uppercase tracking-[0.2em] text-[#8a7d6b]">
              +62 813-1456-5000 · A sample, not a store
            </p>
          </div>
        </section>
      </main>

      <footer
        data-header-theme="light"
        className="border-t border-[#191410]/15 bg-[#f3eee3] px-5 py-10 md:px-12"
      >
        <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
          <div>
            <p className="font-display text-2xl tracking-[0.08em] text-[#191410]">
              LUVE
            </p>
            <p className="mt-2 max-w-xs text-[12px] leading-relaxed text-[#8a7d6b]">
              Eau de Parfum — 50 ml. One spray, eight hours, told backwards.
            </p>
          </div>
          <nav className="flex flex-wrap gap-x-8 gap-y-3" aria-label="Footer">
            {CHAPTERS.map((c) => (
              <a
                key={c.id}
                href={`#${c.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  jumpTo(c.id);
                }}
                className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#4a3f33] hover:text-[#191410]"
              >
                {c.time} {c.title}
              </a>
            ))}
            <a
              href="/llms.txt"
              className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#4a3f33] hover:text-[#191410]"
            >
              LLMS.TXT
            </a>
          </nav>
        </div>
        <p className="mt-8 text-[11px] uppercase tracking-[0.18em] text-[#8a7d6b]">
          Film &amp; photography: LUVE · Music: LUVE · Sample, not a store
        </p>
      </footer>
    </div>
  );
}
