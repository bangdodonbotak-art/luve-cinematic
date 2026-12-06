"use client";

import { useCallback, useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { MotionProvider, useMotion } from "@/lib/motion-gate";
import { CHAPTERS, HERO, WA_URL, WA_TEXT, WA_NUMBER } from "@/lib/site-data";
import Cursor from "@/components/Cursor";
import LightDial from "@/components/LightDial";
import LightShader from "@/components/LightShader";
import AuroraBeams from "@/components/AuroraBeams";
import Chapter from "@/components/Chapter";
import DawnBreak from "@/components/DawnBreak";
import NotesOrgan from "@/components/NotesOrgan";
import HourFinder from "@/components/HourFinder";
import WornTimeline from "@/components/WornTimeline";
import HouseSection from "@/components/HouseSection";
import SampleStrip from "@/components/SampleStrip";
import SoundToggle from "@/components/SoundToggle";
import TimeScrubber from "@/components/TimeScrubber";
import Magnetic from "@/components/MagneticButton";
import Reveal from "@/components/Reveal";
import { KineticWords } from "@/components/Kinetic";

gsap.registerPlugin(ScrollTrigger);

// LUVE v5 — "One Room. Eight Hours of Light." Full $100k pass:
// Scroll = the sun crossing one room: night (00:00) → dawn (04:00) →
// morning (08:00). The bottle never leaves; the light tells the story.
// The scroll now has ACTS: a pinned hero, five distinct chapters, a
// pinned dawn break, a worn timeline, a tasting, a quiz, a house, a
// sample, a finale. The mobile time control is a bottom scrubber pill.

function PauseButton({ iconOnly = false }: { iconOnly?: boolean }) {
  const { paused, togglePaused } = useMotion();
  return (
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
      {!iconOnly && (
        <span className="hidden text-[11px] font-medium tracking-[0.14em] uppercase lg:inline">
          {paused ? "Resume" : "Pause"}
        </span>
      )}
    </button>
  );
}

function Nav({ onJump }: { onJump: (id: string) => void }) {
  return (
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
          {/* Mobile: the two icon controls live in the nav (icon-only). */}
          <div className="flex items-center gap-2 md:hidden">
            <SoundToggle iconOnly />
            <PauseButton iconOnly />
          </div>
          <Magnetic
            href={`${WA_URL}?text=${encodeURIComponent(WA_TEXT)}`}
            className="flex h-11 items-center rounded-full bg-[#14110d] px-5 text-[12px] font-medium tracking-[0.14em] text-[#f3eee3] uppercase transition-all duration-300 hover:-translate-y-0.5 hover:opacity-90 hover:shadow-md"
          >
            WhatsApp ↗
          </Magnetic>
        </div>
      </nav>
    </header>
  );
}

// Desktop: sound + pause as one small discreet corner group, bottom-right.
// (The dial owns bottom-left; the nav owns the top.)
function CornerControls() {
  return (
    <div className="fixed bottom-5 right-5 z-40 hidden items-center gap-2 md:flex">
      <SoundToggle iconOnly />
      <PauseButton iconOnly />
    </div>
  );
}

function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const mediaRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const { allowed } = useMotion();

  // Pinned hero (desktop only): the bottle stays fixed for ~2 viewports
  // while the light sweeps across it — bottle recedes 1 → 0.9, the
  // headline hands off to chapter 00:00. Mobile gets no pin (the hero
  // is a tall stacked composition there; pinning it would trap the scroll).
  useEffect(() => {
    if (!allowed) return;
    if (!window.matchMedia("(min-width: 768px)").matches) return;
    const section = sectionRef.current;
    const media = mediaRef.current;
    const text = textRef.current;
    if (!section || !media || !text) return;
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: section,
        start: "top top",
        end: "+=100%",
        pin: true,
        scrub: true,
        anticipatePin: 1,
      },
    });
    tl.fromTo(media, { scale: 1 }, { scale: 0.9, ease: "none" }, 0);
    tl.to(text, { y: -80, opacity: 0, ease: "none" }, 0);
    // Refresh after the pin is created: the pin-spacer is inserted
    // during refresh, and triggers created post-load (this pin, the
    // wipe, the dawn) measure their start/end against the pre-spacer
    // layout without it — the dawn crossfade was finishing ~1000px
    // early for exactly this reason (measured 6 Des).
    ScrollTrigger.refresh();
    return () => {
      tl.scrollTrigger?.kill();
      tl.kill();
      gsap.set(media, { scale: 1 });
      gsap.set(text, { y: 0, opacity: 1 });
    };
  }, [allowed]);

  return (
    <section ref={sectionRef} id="hero" className="relative overflow-hidden bg-[#0b0908]">
      {/* Desktop bottle (absolute, right). */}
      <div
        ref={mediaRef}
        className="absolute right-0 top-[4%] hidden h-[92%] w-[54%] md:block"
      >
        <div
          className="pointer-events-none absolute inset-0"
          aria-hidden
          style={{
            background:
              "radial-gradient(ellipse 58% 52% at 56% 42%, rgba(201,138,27,0.30), transparent 70%)",
          }}
        />
        <img
          src={HERO.bottle}
          alt="LUVE Eau de Parfum — the bottle in the dark"
          fetchPriority="high"
          className="absolute inset-0 h-full w-full object-cover object-[70%_center] opacity-90"
        />
      </div>
      <div
        className="absolute inset-0 hidden bg-gradient-to-r from-[#0b0908] via-[#0b0908]/72 to-[#0b0908]/10 md:block"
        aria-hidden
      />
      <div
        className="absolute inset-0 hidden bg-gradient-to-t from-[#0b0908] via-transparent to-transparent md:block md:from-[#0b0908]/40"
        aria-hidden
      />
      <div
        ref={textRef}
        className="relative z-10 mx-auto flex min-h-[78svh] max-w-6xl flex-col justify-end px-5 pb-14 pt-32 md:min-h-svh md:justify-center md:pb-24"
      >
        <p className="eyebrow text-[#f3eee3]/70">{HERO.eyebrow}</p>
        {/* leading 1.02 + mt-8 on the sub: the old 0.95 line-height let the
            sub-line print through the "g" descender of "at midnight." */}
        <h1 className="display mt-6 text-[13vw] leading-[1.02] text-[#f3eee3] md:text-[7.5vw] lg:text-[7vw]">
          <KineticWords text={HERO.line1} />
          <br />
          <em>
            <KineticWords text={HERO.line2} delay={0.18} shimmer />
          </em>
        </h1>
        <p className="display mt-8 text-2xl italic text-[#f3eee3]/85 md:text-3xl">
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
      {/* Mobile: the bottle is a separate band BELOW the type — never
          behind it, never fighting the LUVE wordmark on the glass. */}
      <div className="relative h-[52svh] md:hidden">
        <img
          src={HERO.bottle}
          alt=""
          aria-hidden
          loading="lazy"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover object-[50%_20%]"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#0b0908] via-transparent to-transparent"
          aria-hidden
        />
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
          Wear the sample from midnight to morning. Then decide if it is
          yours.
        </p>
        <Magnetic
          href={`${WA_URL}?text=${encodeURIComponent(WA_TEXT)}`}
          className="mt-10 inline-flex min-h-14 items-center rounded-full bg-[#14110d] px-8 text-[13px] font-medium tracking-[0.14em] text-[#f3eee3] uppercase transition-all duration-300 hover:-translate-y-0.5 hover:opacity-90 hover:shadow-lg"
        >
          Ask about the sample ↗
        </Magnetic>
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
        </nav>
      </div>
      <p className="mt-10 text-[11px] tracking-[0.14em] text-[#6b5f4f] uppercase">
        Film &amp; photography: LUVE&nbsp;&nbsp;·&nbsp;&nbsp;Music: LUVE
      </p>
      {/* Giant faded wordmark + thin gold rule — rises on entry. */}
      <Reveal className="mt-12 overflow-hidden border-t border-[#9a7414]/30 pt-6">
        <p
          className="footer-wordmark display select-none text-center text-[clamp(88px,24vw,280px)] leading-[0.85] tracking-[0.04em]"
          aria-hidden
        >
          LUVE
        </p>
      </Reveal>
    </footer>
  );
}

function Site() {
  const { allowed } = useMotion();
  const lenisRef = useRef<Lenis | null>(null);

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

  // Chapter 00:00 opens with a clip-path wipe as it enters.
  useEffect(() => {
    if (!allowed) return;
    const el = document.getElementById("ch-0000");
    if (!el) return;
    const tween = gsap.fromTo(
      el,
      { clipPath: "inset(12% 0% 0% 0%)" },
      {
        clipPath: "inset(0% 0% 0% 0%)",
        ease: "none",
        scrollTrigger: {
          trigger: el,
          start: "top bottom",
          end: "top top",
          scrub: true,
        },
      },
    );
    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
      gsap.set(el, { clearProps: "clipPath" });
    };
  }, [allowed]);

  const scrollToId = useCallback(
    (id: string) => {
      const el = document.getElementById(id);
      if (!el) return;
      if (lenisRef.current)
        lenisRef.current.scrollTo(el, { offset: id === "hero" ? 0 : -72 });
      else el.scrollIntoView({ behavior: allowed ? "smooth" : "auto" });
    },
    [allowed],
  );

  const scrollToY = useCallback((y: number) => {
    if (lenisRef.current) lenisRef.current.scrollTo(y, { immediate: true });
    else window.scrollTo({ top: y, behavior: "auto" });
  }, []);

  return (
    <div className="relative">
      <LightShader />
      <AuroraBeams />
      <Cursor />
      <Nav onJump={scrollToId} />
      <main id="main">
        <Hero />
        <div id="chapters">
          {CHAPTERS.map((c, i) => (
            <div key={c.id}>
              <Chapter chapter={c} index={i} nextBg={CHAPTERS[i + 1]?.bg} />
              {i === 2 && <DawnBreak />}
            </div>
          ))}
        </div>
        <WornTimeline />
        <NotesOrgan />
        <HourFinder />
        <HouseSection />
        <SampleStrip />
        <Finale />
      </main>
      <Footer onJump={scrollToId} />
      <CornerControls />
      <TimeScrubber scrollToY={scrollToY} scrollToId={scrollToId} />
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
