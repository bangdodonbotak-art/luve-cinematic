"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useMotion } from "@/lib/motion-gate";

gsap.registerPlugin(ScrollTrigger);

// The dawn break — pinned between 01:00 and 04:00. A 250vh section with
// a sticky 100svh stage: the night film crossfades into the amber
// morning film as you scroll, a radial light wash scales up, and the
// ghost "04:00" scales in. This is the one felt transition in the page
// (pola #11: a curtain between acts) — the chapters no longer butt-joint
// with hard cuts.
//
// Sticky + scrub, not ScrollTrigger pin: a second pin on the same page
// risks pin-spacer conflicts with the hero pin; sticky gives the
// identical effect with no spacer math. Gate closed → the dawn state
// (amber film visible, wash up, ghost in) is written as the final value.
export default function DawnBreak() {
  const sectionRef = useRef<HTMLElement>(null);
  const nightRef = useRef<HTMLVideoElement>(null);
  const dawnRef = useRef<HTMLVideoElement>(null);
  const washRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLParagraphElement>(null);
  const captionRef = useRef<HTMLDivElement>(null);
  const { allowed } = useMotion();

  // The two films play explicitly while the dawn is near.
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        [nightRef.current, dawnRef.current].forEach((v) => {
          if (!v) return;
          if (entry.isIntersecting) {
            if (!v.getAttribute("src")) {
              v.setAttribute(
                "src",
                v === nightRef.current
                  ? "/film/ch-0400-desktop.mp4"
                  : "/film/ch-0800-desktop.mp4",
              );
              v.load();
            }
            void v.play().catch(() => undefined);
          } else {
            v.pause();
          }
        });
      },
      { rootMargin: "400px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    const dawn = dawnRef.current;
    const wash = washRef.current;
    const ghost = ghostRef.current;
    const caption = captionRef.current;
    if (!section || !dawn || !wash || !ghost || !caption) return;
    if (!allowed) {
      // Final values, no animation.
      gsap.set(dawn, { opacity: 1 });
      gsap.set(wash, { opacity: 0.8, scale: 1.3 });
      gsap.set(ghost, { opacity: 0.35, scale: 1.1 });
      gsap.set(caption, { opacity: 1 });
      return;
    }
    const tween = gsap.timeline({
      scrollTrigger: {
        trigger: section,
        start: "top top",
        // Numeric pixels, not a percentage: "+=150%" measured as a
        // 750px range (half of 1500) for reasons I could not pin down
        // after two rounds of probing, so the distance is now
        // explicit — 1500px = the full 250vh section minus one
        // viewport of sticky travel.
        end: "+=1500",
        scrub: true,
      },
    });
    // Refresh AFTER creation: the hero pin-spacer is inserted during
    // refresh, and this trigger is created post-load (after the
    // automatic load refresh) — without an explicit refresh its
    // start/end are measured against the pre-spacer layout, ~1000px
    // too high, so the whole crossfade had already finished by the
    // time you reached the dawn. (Measured 6 Des: amber 0.98 at
    // progress 0.47 — the timeline was at ~1.0 before the section
    // was even in view.)
    ScrollTrigger.refresh();
    tween
      .fromTo(
        dawn,
        { opacity: 0 },
        { opacity: 1, ease: "none", duration: 1 },
        0,
      )
      .fromTo(
        wash,
        { opacity: 0.25, scale: 0.6 },
        { opacity: 0.8, scale: 1.3, ease: "none", duration: 1 },
        0,
      )
      .fromTo(
        ghost,
        { opacity: 0.04, scale: 0.8 },
        { opacity: 0.35, scale: 1.1, ease: "none", duration: 1 },
        0,
      )
      // Caption fades in during the second half (duration 0.45 at
      // position 0.55 → the timeline's total duration stays 1.0, so
      // the crossfade maps exactly onto the scroll range).
      .fromTo(
        caption,
        { opacity: 0, y: 24 },
        { opacity: 1, y: 0, ease: "none", duration: 0.45 },
        0.55,
      );
    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, [allowed]);

  return (
    <section
      ref={sectionRef}
      id="dawn"
      aria-label="Dawn breaks — 04:00"
      className="relative h-[250vh] bg-[#0c1220]"
    >
      <div className="sticky top-0 h-svh overflow-hidden">
        <video
          ref={nightRef}
          className="absolute inset-0 h-full w-full object-cover"
          muted
          loop
          playsInline
          preload="none"
          aria-hidden
        />
        <video
          ref={dawnRef}
          className="absolute inset-0 h-full w-full object-cover"
          muted
          loop
          playsInline
          preload="none"
          aria-hidden
        />
        {/* Amber wash — the dawn itself, scaling with scroll. */}
        <div
          ref={washRef}
          className="pointer-events-none absolute inset-0"
          aria-hidden
          style={{
            background:
              "radial-gradient(circle at 50% 42%, rgba(225,145,45,0.55), transparent 68%)",
            opacity: 0.25,
          }}
        />
        <p
          ref={ghostRef}
          aria-hidden
          className="display pointer-events-none absolute inset-0 flex items-center justify-center select-none text-[34vw] leading-none text-[#f3eee3] md:text-[26vw]"
          style={{ opacity: 0.04 }}
        >
          04:00
        </p>
        <div
          ref={captionRef}
          className="absolute inset-x-0 bottom-0 px-5 pb-16 md:px-12 md:pb-24"
          style={{ opacity: 0 }}
        >
          <p className="eyebrow text-[#f3eee3]/70">04:00 — the light turns</p>
          <p className="display mt-4 max-w-2xl text-[11vw] text-[#f3eee3] md:text-[5vw]">
            Dawn breaks.
          </p>
        </div>
      </div>
    </section>
  );
}
