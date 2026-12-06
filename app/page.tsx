"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { MotionProvider, useMotion } from "@/lib/motion-gate";
import { CHAPTERS, HERO, WA_URL, WA_TEXT, WA_NUMBER } from "@/lib/site-data";
import Cursor from "@/components/Cursor";
import LightDial from "@/components/LightDial";
import LightShader from "@/components/LightShader";
import Chapter from "@/components/Chapter";
import NotesOrgan from "@/components/NotesOrgan";
import HourFinder from "@/components/HourFinder";
import SoundToggle from "@/components/SoundToggle";
import Reveal from "@/components/Reveal";
import { KineticWords } from "@/components/Kinetic";

gsap.registerPlugin(ScrollTrigger);

// LUVE v5 — "One Room. Eight Hours of Light."
// Scroll = the sun crossing one room: night (00:00) → dawn (04:00) →
// morning (08:00). The bottle never leaves; the light tells the story.

function Nav({
  onJump,
  progress,
}: {
  onJump: (id: string) => void;
  progress: number;
}) {
  const { paused, togglePaused } = useMotion();
  return (
    <>
      {/* Mobile hairline progress (dial is desktop-only). */}
      <div className="fixed left-0 right-0 top-0 z-[60] h-[3px] bg-transparent md:hidden" aria-hidden>
        <div className="h-full bg-[#9a7414] transition-[width] duration-150" style={{ width: `${progress * 100}%` }} />
      </div>
      <header className="fixed inset-x-0 top-0 z-50 px-4 pt-4">
        <nav
          aria-label="Main"
          className="mx-auto flex max-w-6xl items-center justify-between gap-2 rounded-full border border-[#14110d]/10 bg-[#f3eee3]/95 py-2 pl-5 pr-2 shadow-sm backdrop-blur"
        >
          <a
            href="#hero"
            onClick={(e) => {
              e.preventDefault();
              onJump("hero");
            }}
            className="font-display text-xl tracking-[0.08em] text-[#14110d]"
          >
            LUVE
          </a>
          <div className="hidden items-center md:flex">
            {[
              { label: "Chapters", id: "chapters" },
              { label: "Notes", id: "notes" },
              { label: "Your hour", id: "hour" },
            ].map((l) => (
              <a
                key={l.id}
                href={`#${l.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  onJump(l.id);
                }}
                className="flex min-h-11 items-center px-3 text-[12px] font-medium tracking-[0.14em] text-[#3f362c] uppercase transition-all hover:-translate-y-px hover:text-[#14110d] hover:underline hover:underline-offset-4 hover:decoration-[#9a7414]"
              >
                {l.label}
              </a>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <SoundToggle />
            <button
              type="button"
              onClick={togglePaused}
              aria-pressed={paused}
              aria-label={paused ? "Resume motion" : "Pause motion"}
              title={paused ? "Resume motion" : "Pause motion"}
              className="flex h-11 min-w-11 items-center justify-center gap-1.5 rounded-full border border-[#14110d]/20 px-3 text-[#14110d] transition-colors hover:border-[#14110d]/50"
            >
              {paused ? (
                <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                  <path d="M7 4.5v15l13-7.5-13-7.5z" />
                </svg>
              ) : (
                <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                  <rect x="6" y="4" width="4" height="16" />
                  <rect x="14" y="4" width="4" height="16" />
                </svg>
              )}
              <span className="hidden text-[11px] font-medium tracking-[0.14em] uppercase lg:inline">
                {paused ? "Resume" : "Pause"}
              </span>
            </button>
            <a
              href={`${WA_URL}?text=${encodeURIComponent(WA_TEXT)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-11 items-center rounded-full bg-[#14110d] px-5 text-[12px] font-medium tracking-[0.14em] text-[#f3eee3] uppercase transition-all duration-300 hover:-translate-y-0.5 hover:opacity-90 hover:shadow-md"
            >
              WhatsApp ↗
            </a>
          </div>
        </nav>
      </header>
    </>
  );
}

function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const { allowed } = useMotion();

  // Bottle scroll parallax: the bottle grows 1 -> 1.06 and drifts up
  // slightly as the hero scrolls away (GSAP scrub, transform only).
  useEffect(() => {
    if (!allowed) return;
    const img = imgRef.current;
    const section = sectionRef.current;
    if (!img || !section) return;
    const tween = gsap.fromTo(
      img,
      { scale: 1, y: 0 },
      {
        scale: 1.06,
        y: -36,
        ease: "none",
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      },
    );
    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
      gsap.set(img, { scale: 1, y: 0 });
    };
  }, [allowed]);

  return (
    <section ref={sectionRef} id="hero" className="relative min-h-svh overflow-hidden bg-[#0b0908]">
      {/* Soft radial gold glow behind the bottle (CSS, no WebGL). */}
      <div
        className="pointer-events-none absolute right-0 top-[4%] h-[92%] w-full md:w-[54%]"
        aria-hidden
        style={{
          background:
            "radial-gradient(ellipse 58% 52% at 56% 42%, rgba(201,138,27,0.30), transparent 70%)",
        }}
      />
      <img
        ref={imgRef}
        src={HERO.bottle}
        alt="LUVE Eau de Parfum — the bottle in the dark"
        className="absolute right-0 top-[4%] h-[92%] w-full object-cover object-[70%_center] opacity-90 md:w-[54%]"
      />
      <div
        className="absolute inset-0 bg-gradient-to-r from-[#0b0908] via-[#0b0908]/72 to-[#0b0908]/10"
        aria-hidden
      />
      <div
        className="absolute inset-0 bg-gradient-to-t from-[#0b0908] via-transparent to-transparent md:from-[#0b0908]/40"
        aria-hidden
      />
      <div className="relative z-10 mx-auto flex min-h-svh max-w-6xl flex-col justify-end px-5 pb-16 pt-32 md:justify-center md:pb-24">
        <p className="eyebrow text-[#f3eee3]/70">
          {HERO.eyebrow}
        </p>
        <h1 className="display mt-6 text-[13vw] text-[#f3eee3] md:text-[7.5vw] lg:text-[7vw]">
          <KineticWords text={HERO.line1} riseOnly />
          <br />
          <em className="shimmer">
            <KineticWords text={HERO.line2} riseOnly delay={0.18} />
          </em>
        </h1>
        <p className="display mt-6 text-2xl italic text-[#f3eee3]/85 md:text-3xl">
          {HERO.sub}
        </p>
        <div className="mt-12 flex flex-col gap-3 border-t border-[#f3eee3]/15 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="eyebrow text-[#f3eee3]/70">
            {HERO.time} — {HERO.timeLabel}
          </p>
          <p className="eyebrow flex items-center gap-2 text-[#f3eee3]/70">
            {HERO.scrollCue}
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
              <path d="M12 4v16m0 0-6-6m6 6 6-6" />
            </svg>
          </p>
        </div>
      </div>
    </section>
  );
}

function Finale() {
  return (
    <section className="bg-[#f3eee3] px-5 py-24 text-center text-[#14110d] md:px-12">
      <Reveal>
        <p className="eyebrow text-[#6b5f4f]">08:00 — the morning after</p>
        <h2 className="display mx-auto mt-4 max-w-4xl text-[13vw] md:text-[6.5vw]">
          Take it <em className="shimmer">with you.</em>
        </h2>
        <p className="mx-auto mt-6 max-w-md text-[15px] leading-relaxed text-[#3f362c]">
          A sample, not a store. One spray, eight hours of light — ask about
          the sample on WhatsApp.
        </p>
        <a
          href={`${WA_URL}?text=${encodeURIComponent(WA_TEXT)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-10 inline-flex min-h-14 items-center rounded-full bg-[#14110d] px-8 text-[13px] font-medium tracking-[0.14em] text-[#f3eee3] uppercase transition-all duration-300 hover:-translate-y-0.5 hover:opacity-90 hover:shadow-lg"
        >
          Ask about the sample ↗
        </a>
        <p className="mt-5 text-[13px] tracking-wide text-[#6b5f4f]">
          WhatsApp {WA_NUMBER}
        </p>
      </Reveal>
    </section>
  );
}

function Footer({ onJump }: { onJump: (id: string) => void }) {
  return (
    <footer
      id="footer"
      className="border-t border-[#14110d]/15 bg-[#f3eee3] px-5 py-10 text-[#14110d] md:px-12"
    >
      <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
        <div>
          <p className="font-display text-2xl tracking-[0.08em]">LUVE</p>
          <p className="mt-2 max-w-xs text-[12px] leading-relaxed text-[#6b5f4f]">
            Eau de Parfum — 50 ml. One spray, eight hours, told in light.
            A sample, not a store.
          </p>
        </div>
        <nav className="flex flex-wrap gap-x-10 gap-y-3" aria-label="Footer">
          {CHAPTERS.map((c) => (
            <a
              key={c.id}
              href={`#${c.id}`}
              onClick={(e) => {
                e.preventDefault();
                onJump(c.id);
              }}
              className="flex min-h-11 items-center text-[11px] font-medium tracking-[0.18em] text-[#3f362c] uppercase transition-colors hover:text-[#14110d] hover:underline hover:underline-offset-4 hover:decoration-[#9a7414]"
            >
              {c.time}&nbsp;&nbsp;{c.title}
            </a>
          ))}
          <a
            href="/llms.txt"
            className="flex min-h-11 items-center text-[11px] font-medium tracking-[0.18em] text-[#3f362c] uppercase transition-colors hover:text-[#14110d] hover:underline hover:underline-offset-4 hover:decoration-[#9a7414]"
          >
            LLMS.TXT
          </a>
        </nav>
      </div>
      <p className="mt-10 text-[11px] tracking-[0.14em] text-[#6b5f4f] uppercase">
        Film &amp; photography: LUVE&nbsp;&nbsp;·&nbsp;&nbsp;Music: LUVE
      </p>
      {/* Giant faded wordmark + thin gold rule. Decorative only. */}
      <div
        className="mt-12 overflow-hidden border-t border-[#9a7414]/30 pt-6"
        aria-hidden
      >
        <p className="footer-wordmark display select-none text-center text-[clamp(88px,24vw,280px)] leading-[0.85] tracking-[0.04em]">
          LUVE
        </p>
      </div>
    </footer>
  );
}

function Site() {
  const { allowed } = useMotion();
  const lenisRef = useRef<Lenis | null>(null);
  const [progress, setProgress] = useState(0);

  // Lenis on the single GSAP ticker (canonical wiring, teknik #6).
  // Skipped entirely when the motion gate is closed (native scroll).
  useEffect(() => {
    if (!allowed) return;
    const lenis = new Lenis({ autoRaf: false, lerp: 0.1 });
    lenisRef.current = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [allowed]);

  // Page scroll progress (mobile hairline).
  useEffect(() => {
    let raf = 0;
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(1, window.scrollY / max) : 0);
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

  const scrollToId = useCallback((id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    if (lenisRef.current) lenisRef.current.scrollTo(el, { offset: id === "hero" ? 0 : -72 });
    else el.scrollIntoView({ behavior: allowed ? "smooth" : "auto" });
  }, [allowed]);

  return (
    <div className="relative">
      <LightShader />
      <Cursor />
      <Nav onJump={scrollToId} progress={progress} />
      <main id="main">
        <Hero />
        <div id="chapters">
          {CHAPTERS.map((c, i) => (
            <Chapter key={c.id} chapter={c} index={i} />
          ))}
        </div>
        <NotesOrgan />
        <HourFinder />
        <Finale />
      </main>
      <Footer onJump={scrollToId} />
      <LightDial onJump={scrollToId} />
    </div>
  );
}

export default function Page() {
  return (
    <MotionProvider>
      <Site />
    </MotionProvider>
  );
}
