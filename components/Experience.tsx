"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import PadelCursor from "./PadelCursor";
import { ACTS, ACT_COUNT, WA_LINK, formatTimecode } from "@/lib/film";
import Particles from "./Particles";

gsap.registerPlugin(ScrollTrigger);

const TIMELINE_NAMES = [
  "Spray",
  "Fruity",
  "Floral",
  "Woody",
  "Amber & Musk",
  "Lingering",
];

const sceneName = (i: number) =>
  i === 0 ? "THE SPRAY" : i === 5 ? "THE BOTTLE" : ACTS[i].title;

function loadImage(src: string): Promise<unknown> {
  return new Promise((res) => {
    const im = new Image();
    im.onload = () => res(null);
    im.onerror = () => res(null);
    im.src = src;
  });
}

function loadVideoMeta(src: string): Promise<unknown> {
  return new Promise((res) => {
    const v = document.createElement("video");
    const done = () => res(null);
    v.onloadeddata = done;
    v.onerror = done;
    v.preload = "metadata";
    v.src = src;
    window.setTimeout(done, 6000);
  });
}

const clamp01 = (n: number) => Math.max(0, Math.min(1, n));
const smooth = (t: number) => t * t * (3 - 2 * t);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export default function Experience() {
  const rootRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);
  const bottleRef = useRef<HTMLDivElement>(null);
  const washRef = useRef<HTMLDivElement>(null);
  const timecodeRef = useRef<HTMLSpanElement>(null);
  // Last progress value actually shown in the HUD timecode. ScrollTrigger
  // scrub (0.6) keeps easing after the user stops scrolling, so the raw
  // progress jitters a hair backwards/forwards while idle — without a
  // deadband the HUD timecode visibly ticks backwards (audit 30 Nov 2026).
  // Only repaint the timecode when progress moved enough to matter.
  const lastTcProgressRef = useRef(-1);
  const fillRef = useRef<HTMLDivElement>(null);
  const cueRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const lingerTimer = useRef<number | null>(null);
  const pointerStart = useRef<{ x: number; y: number } | null>(null);

  const [phase, setPhase] = useState<"loading" | "ready" | "entered">(
    "loading",
  );
  const [loaderGone, setLoaderGone] = useState(false);
  const [loadProgress, setLoadProgress] = useState(0);
  const [act, setAct] = useState(0);
  const [lingering, setLingering] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const [hasLingered, setHasLingered] = useState(false);
  const [videoSrcs, setVideoSrcs] = useState<string[]>([]);

  const actRef = useRef(0);
  const lingeringRef = useRef(false);
  const enteredRef = useRef(false);
  const speedRef = useRef(1);
  const mobileRef = useRef(false);

  /* ---------- video play/pause sync ---------- */
  const syncVideos = useCallback(() => {
    videoRefs.current.forEach((v) => {
      if (!v) return;
      const op = parseFloat(v.style.opacity || "0");
      if (op > 0.02) {
        if (v.paused && enteredRef.current && !lingeringRef.current) {
          void v.play().catch(() => undefined);
        }
      } else if (!v.paused) {
        v.pause();
      }
    });
  }, []);

  /* ---------- scroll -> film state ---------- */
  const applyProgress = useCallback(
    (p: number) => {
      const progress = clamp01(p);
      const af = progress * ACT_COUNT;
      const idx = Math.min(ACT_COUNT - 1, Math.floor(af));

      if (timecodeRef.current) {
        if (
          lastTcProgressRef.current < 0 ||
          Math.abs(progress - lastTcProgressRef.current) >= 0.0001
        ) {
          lastTcProgressRef.current = progress;
          // Snap the DISPLAYED timecode to the act's nominal time when
          // settled within 0.0005 of its centre (~1.4 s of film time):
          // scrub easing otherwise leaves the HUD 10-15 frames short of
          // the label (audit 30 Nov 2026: FLORAL stuck at 00:59:59:11).
          // Mid-transition the value still interpolates freely.
          const nearestCentre =
            (Math.min(
              ACT_COUNT - 1,
              Math.floor(progress * ACT_COUNT),
            ) +
              0.5) /
            ACT_COUNT;
          const displayProgress =
            Math.abs(progress - nearestCentre) < 0.0005
              ? nearestCentre
              : progress;
          timecodeRef.current.textContent =
            formatTimecode(displayProgress);
        }
      }
      if (fillRef.current) {
        fillRef.current.style.width = `${(progress * 100).toFixed(2)}%`;
      }
      if (cueRef.current) {
        cueRef.current.style.opacity = progress < 0.02 ? "1" : "0";
      }
      if (idx !== actRef.current) {
        actRef.current = idx;
        setAct(idx);
        if (washRef.current) {
          washRef.current.style.backgroundColor = ACTS[idx].wash;
        }
      }

      // video crossfade: each act centred at af = i + 0.5
      videoRefs.current.forEach((v, i) => {
        if (!v) return;
        const d = Math.abs(af - (i + 0.5));
        const op = d >= 0.5 ? 0 : 1 - clamp01((d - 0.28) / 0.22);
        v.style.opacity = op.toFixed(3);
      });
      syncVideos();

      // bottle: interpolate keyframes placed at act centres
      const b = bottleRef.current;
      if (b) {
        const pos = af - 0.5; // 0 at act 0 centre
        const k0 = Math.max(0, Math.min(ACT_COUNT - 2, Math.floor(pos)));
        const k1 = k0 + 1;
        const t = smooth(clamp01(pos - k0));
        const A = ACTS[k0].bottle;
        const B = ACTS[k1].bottle;
        const scale = lerp(A.scale, B.scale, t) * (mobileRef.current ? 0.85 : 1);
        const x = lerp(A.x, B.x, t) * (mobileRef.current ? 0.45 : 1);
        const y = lerp(A.y, B.y, t);
        const rot = lerp(A.rot, B.rot, t);
        b.style.transform = `translate(${x.toFixed(2)}vw, ${y.toFixed(2)}vh) rotate(${rot.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
      }
    },
    [syncVideos],
  );

  /* ---------- loader preload (real assets) ---------- */
  useEffect(() => {
    const items = [
      loadImage("/posters/luve_video_03.jpg"),
      loadImage("/bottle-cutout.webp"),
      loadImage("/posters/luve_video_landscape_002.jpg"),
      loadImage("/posters/luve_video_landscape_004.jpg"),
      typeof document !== "undefined" && document.fonts
        ? document.fonts.ready
        : Promise.resolve(),
      loadVideoMeta("/film/luve_video_03.mp4"),
    ];
    let settled = 0;
    let ready = false;
    const finish = () => {
      if (ready) return;
      ready = true;
      setPhase("ready");
    };
    items.forEach((pr) =>
      Promise.resolve(pr).then(() => {
        settled += 1;
        setLoadProgress(Math.round((settled / items.length) * 100));
        if (settled >= items.length) finish();
      }),
    );
    const fallback = window.setTimeout(finish, 9000);
    return () => window.clearTimeout(fallback);
  }, []);

  /* ---------- video sources (client-only, avoids hydration mismatch) ---------- */
  useEffect(() => {
    const mobile = window.innerWidth < 768;
    mobileRef.current = mobile;
    setVideoSrcs(ACTS.map((a) => (mobile ? a.videoMobile : a.video)));
  }, []);

  /* ---------- scroll engine ---------- */
  useEffect(() => {
    const container = scrollRef.current;
    if (!container) return;

    const lenis = new Lenis({ lerp: 0.09 });
    lenisRef.current = lenis;
    lenis.stop(); // loader covers the screen until Enter
    lenis.on("scroll", ScrollTrigger.update);
    const onTick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    const st = ScrollTrigger.create({
      trigger: container,
      start: "top top",
      end: "bottom bottom",
      scrub: 0.6,
      onUpdate: (self) => applyProgress(self.progress),
    });
    // Apply the initial state once: ScrollTrigger's onUpdate does not
    // reliably fire before the first scroll, so without this the bottle
    // would sit on its hardcoded inline style (old act-0 position).
    applyProgress(st.progress);

    return () => {
      st.kill();
      gsap.ticker.remove(onTick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [applyProgress]);

  /* ---------- enter ---------- */
  const enter = useCallback(
    (withSound: boolean) => {
      setPhase("entered");
      enteredRef.current = true;
      const lenis = lenisRef.current;
      lenis?.scrollTo(0, { immediate: true });
      lenis?.start();
      if (withSound) {
        const a = audioRef.current;
        if (a) {
          a.volume = 0.45;
          void a.play().catch(() => undefined);
        }
        setSoundOn(true);
      }
      window.setTimeout(() => {
        syncVideos();
        setLoaderGone(true);
      }, 400);
    },
    [syncVideos],
  );

  /* ---------- linger ---------- */
  const startLinger = useCallback(() => {
    if (lingeringRef.current || !enteredRef.current) return;
    lingeringRef.current = true;
    speedRef.current = 0.06;
    setLingering(true);
    setHasLingered(true);
    lenisRef.current?.stop();
    videoRefs.current.forEach((v) => v?.pause());
  }, []);

  const endLinger = useCallback(() => {
    if (!lingeringRef.current) return;
    lingeringRef.current = false;
    speedRef.current = 1;
    setLingering(false);
    lenisRef.current?.start();
    syncVideos();
  }, [syncVideos]);

  /* ---------- jump to act ---------- */
  const goToAct = useCallback((i: number) => {
    const target = Math.max(0, Math.min(ACT_COUNT - 1, i));
    const container = scrollRef.current;
    const lenis = lenisRef.current;
    if (!container) return;
    const distance = container.offsetHeight - window.innerHeight;
    const y =
      container.offsetTop + ((target + 0.5) / ACT_COUNT) * distance;
    if (lenis) lenis.scrollTo(y, { duration: 1.4 });
    else window.scrollTo({ top: y, behavior: "smooth" });
  }, []);

  /* ---------- keyboard ---------- */
  useEffect(() => {
    const isInteractive = (el: EventTarget | null) => {
      const t = el as HTMLElement | null;
      return !!t?.closest?.("button, a, input, textarea, select");
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (!enteredRef.current || isInteractive(e.target)) return;
      if (e.code === "Space") {
        e.preventDefault();
        if (!e.repeat) startLinger();
      } else if (e.code === "ArrowDown" || e.code === "ArrowRight") {
        e.preventDefault();
        goToAct(actRef.current + 1);
      } else if (e.code === "ArrowUp" || e.code === "ArrowLeft") {
        e.preventDefault();
        goToAct(actRef.current - 1);
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === "Space") endLinger();
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, [startLinger, endLinger, goToAct]);

  /* ---------- pointer linger on the stage ---------- */
  const onPointerDown = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest("button, a, input, [data-no-linger]"))
      return;
    if (e.pointerType === "touch") {
      pointerStart.current = { x: e.clientX, y: e.clientY };
      lingerTimer.current = window.setTimeout(startLinger, 350);
    } else {
      startLinger();
    }
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (lingerTimer.current !== null && pointerStart.current) {
      const dx = e.clientX - pointerStart.current.x;
      const dy = e.clientY - pointerStart.current.y;
      if (Math.hypot(dx, dy) > 12) {
        window.clearTimeout(lingerTimer.current);
        lingerTimer.current = null;
        pointerStart.current = null;
      }
    }
  };
  const clearLingerTimer = () => {
    if (lingerTimer.current !== null) {
      window.clearTimeout(lingerTimer.current);
      lingerTimer.current = null;
    }
    pointerStart.current = null;
  };

  const toggleSound = () => {
    const a = audioRef.current;
    if (!a) return;
    if (a.paused) {
      a.volume = 0.45;
      void a.play().catch(() => undefined);
      setSoundOn(true);
    } else {
      a.pause();
      setSoundOn(false);
    }
  };

  return (
    <div ref={rootRef} className="film-root">
      <PadelCursor />
      {/* ---------- scroll container: 6 acts x 100vh ---------- */}
      <div ref={scrollRef} className="relative" style={{ height: "600vh" }}>
        <div
          ref={stageRef}
          className="sticky top-0 h-[100svh] w-full overflow-hidden bg-ink"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={() => {
            clearLingerTimer();
            endLinger();
          }}
          onPointerCancel={() => {
            clearLingerTimer();
            endLinger();
          }}
          onPointerLeave={() => {
            clearLingerTimer();
          }}
          onContextMenu={(e) => e.preventDefault()}
        >
          {/* video layers */}
          {ACTS.map((a, i) => (
            <video
              key={a.id}
              ref={(el) => {
                videoRefs.current[i] = el;
              }}
              className="absolute inset-0 h-full w-full object-cover"
              style={{
                opacity: i === 0 ? 1 : 0,
                objectPosition: a.objectPosition,
              }}
              src={videoSrcs[i]}
              poster={a.poster}
              muted
              loop
              playsInline
              preload="metadata"
              disablePictureInPicture
              aria-hidden="true"
            />
          ))}

          {/* colour wash + grade + grain */}
          <div
            ref={washRef}
            className="pointer-events-none absolute inset-0 opacity-[0.16] transition-colors duration-700"
            style={{ backgroundColor: ACTS[0].wash }}
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "linear-gradient(180deg, rgba(10,10,11,.82) 0%, rgba(10,10,11,.16) 26%, rgba(10,10,11,.08) 55%, rgba(10,10,11,.88) 100%)",
            }}
            aria-hidden="true"
          />
          <div
            className="grain pointer-events-none absolute inset-0"
            aria-hidden="true"
          />

          {/* persistent bottle photo */}
          <div
            ref={bottleRef}
            className="pointer-events-none absolute inset-0 z-[2] flex items-center justify-center"
            style={{
              transform: "translate(18vw, 7vh) rotate(0deg) scale(0.62)",
            }}
            aria-hidden="true"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/bottle-cutout.webp"
              alt=""
              className="h-[15svh] w-auto max-w-none object-contain md:h-[30svh]"
              draggable={false}
            />
          </div>

          {/* particles */}
          <div className="pointer-events-none absolute inset-0 z-[3]">
            <Particles
              mode={ACTS[act].particles}
              speedRef={speedRef}
              active={phase === "entered"}
            />
          </div>

          {/* act texts */}
          <div className="pointer-events-none absolute inset-0 z-[4]">
            {ACTS.map((a, i) => (
              <div
                key={a.id}
                className={`act-text absolute inset-0 flex flex-col px-6 pb-32 md:px-10 md:pb-36 ${
                  i === 0
                    ? "items-center justify-center text-center"
                    : i === 5
                      ? "items-center justify-center text-center md:items-start md:text-left md:pl-[6vw]"
                      : "justify-end"
                } ${act === i ? "active" : ""}`}
                aria-hidden={act !== i}
              >
                {i === 0 ? (
                  <>
                    <h1 className="font-display text-[clamp(96px,17vw,238px)] leading-[0.86] font-light tracking-[0.14em] text-bone [text-indent:0.14em] [text-shadow:0_2px_60px_rgba(0,0,0,0.55)]">
                      LUVE
                    </h1>
                    <p className="mt-6 max-w-[820px] font-display text-[clamp(21px,2.6vw,34px)] leading-[1.25] font-light italic text-bone [text-shadow:0_2px_24px_rgba(0,0,0,0.9),0_0_60px_rgba(0,0,0,0.7)]">
                      Eight hours on your skin.
                      <br />
                      One moment in theirs.
                    </p>
                    <p className="mt-5 text-[11px] uppercase tracking-[0.42em] text-bone/70">
                      One spray <span className="text-ember">·</span> Four
                      worlds
                    </p>
                  </>
                ) : i === 5 ? (
                  <div className="relative">
                    {/* scrim: sub-line + nomor WA harus terbaca di atas
                        collar emas & label LUVE botol yang terang */}
                    <div
                      className="pointer-events-none absolute -inset-x-12 -inset-y-10 z-0"
                      style={{
                        background:
                          "radial-gradient(ellipse 65% 60% at 50% 50%, rgba(10,10,11,0.66) 0%, rgba(10,10,11,0.32) 55%, transparent 78%)",
                      }}
                      aria-hidden="true"
                    />
                    <div className="relative z-[1]">
                      <h2 className="font-display text-[clamp(44px,8vw,110px)] leading-[0.95] font-light italic text-bone [text-shadow:0_2px_24px_rgba(0,0,0,0.9),0_0_80px_rgba(0,0,0,0.7)]">
                        Take it with you.
                      </h2>
                      <p className="mt-5 max-w-[560px] font-display text-[clamp(18px,2vw,24px)] leading-snug font-light italic text-bone/90 [text-shadow:0_2px_20px_rgba(0,0,0,0.9)]">
                        {a.line}
                      </p>
                      <a
                        href={WA_LINK}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-8 inline-flex min-h-[52px] items-center justify-center rounded-full bg-ember px-9 text-[13px] font-medium tracking-[0.22em] text-ink uppercase transition-transform duration-300 hover:scale-[1.04] focus-visible:scale-[1.04]"
                      >
                        Chat on WhatsApp ↗
                      </a>
                      <p className="mt-4 text-[11px] tracking-[0.3em] text-bone/60 uppercase">
                        +62 813-1456-5000
                        <span className="max-sm:hidden">
                          {" "}
                          · A sample, not a store
                        </span>
                      </p>
                    </div>
                  </div>
                ) : (
                  <>
                    <p className="mb-4 text-[11px] uppercase tracking-[0.32em] text-bone/70">
                      <span className="font-medium text-ember">
                        Scene {a.scene}
                      </span>
                      {"  "}·{"  "}
                      {a.time} · {a.notesLabel}
                    </p>
                    <h2 className="font-display text-[clamp(48px,8.5vw,120px)] leading-[0.9] font-light text-bone [text-shadow:0_2px_24px_rgba(0,0,0,0.9),0_0_80px_rgba(0,0,0,0.7)]">
                      {a.titleEm ? (
                        <>
                          AMBER{" "}
                          <em className="text-ember not-italic font-display">
                            {a.titleEm}
                          </em>{" "}
                          MUSK
                        </>
                      ) : (
                        a.title
                      )}
                    </h2>
                    <p className="mt-5 font-display text-[clamp(19px,2.2vw,28px)] font-light italic text-bone [text-shadow:0_2px_24px_rgba(0,0,0,0.65)]">
                      {a.line}
                    </p>
                    <p className="mt-4 text-[11px] uppercase tracking-[0.3em] text-bone/70">
                      {a.notes.map((n, j) => (
                        <span key={n}>
                          {j < 2 ? (
                            <b className="font-medium text-bone">{n}</b>
                          ) : (
                            n
                          )}
                          {j < a.notes.length - 1 ? "  ·  " : ""}
                        </span>
                      ))}
                    </p>
                  </>
                )}
              </div>
            ))}
          </div>

          {/* linger hint */}
          {lingering && (
            <div className="linger-pulse pointer-events-none absolute inset-x-0 top-[18%] z-[6] text-center">
              <span className="text-[11px] uppercase tracking-[0.5em] text-ember">
                Lingering…
              </span>
            </div>
          )}

          {/* hold hint, act 0 only */}
          {act === 0 && phase === "entered" && !hasLingered && (
            <div className="pointer-events-none absolute inset-x-0 bottom-24 z-[6] text-center md:bottom-28">
              <span className="text-[10px] uppercase tracking-[0.34em] text-bone/55">
                Hold anywhere to linger
              </span>
            </div>
          )}

          {/* letterbox bars */}
          <div
            className="absolute inset-x-0 top-0 z-[5] h-14 bg-ink md:h-14"
            aria-hidden="true"
          />
          <div
            className="absolute inset-x-0 bottom-0 z-[5] h-16 bg-ink md:h-16"
            aria-hidden="true"
          />

          {/* HUD */}
          <header className="absolute inset-x-0 top-0 z-[6] flex h-14 items-center justify-between px-5 text-[11px] uppercase tracking-[0.32em] text-bone/70 md:px-7">
            <span>
              <b className="font-medium text-bone">LUVE</b>
              <span className="max-md:hidden"> · Eau de Parfum</span>
            </span>
            <span className="max-md:hidden">
              Scene {ACTS[act].scene} — {sceneName(act)}
            </span>
            <span className="flex items-center gap-4">
              <span
                ref={timecodeRef}
                className="text-ember tabular-nums"
                style={{ letterSpacing: "0.18em" }}
              >
                00:00:00:00
              </span>
              <button
                type="button"
                onClick={toggleSound}
                aria-pressed={soundOn}
                aria-label={soundOn ? "Mute music" : "Play music"}
                className="flex min-h-[44px] min-w-[44px] items-center justify-center text-bone/80 transition-colors hover:text-bone"
                data-no-linger
              >
                {soundOn ? "♪ On" : "♪ Off"}
              </button>
            </span>
          </header>

          {/* scroll cue */}
          <div
            ref={cueRef}
            className="absolute right-5 bottom-20 z-[6] text-[10px] uppercase tracking-[0.34em] text-bone/70 transition-opacity duration-500 md:right-7 md:bottom-24"
            aria-hidden="true"
          >
            Scroll <span className="text-ember">↓</span> · 00:00
          </div>

          {/* timeline */}
          <nav
            aria-label="Film timeline"
            className="absolute inset-x-0 bottom-0 z-[6] flex h-16 items-end gap-0 px-5 pb-3.5 md:px-7"
          >
            <div
              className="pointer-events-none absolute right-5 bottom-3.5 left-5 h-px bg-bone/20 md:right-7 md:left-7"
              aria-hidden="true"
            />
            <div
              ref={fillRef}
              className="pointer-events-none absolute bottom-3.5 left-5 h-px bg-ember shadow-[0_0_12px_rgba(232,160,32,0.8)] md:left-7"
              style={{ width: "0%" }}
              aria-hidden="true"
            />
            {ACTS.map((a, i) => (
              <button
                key={a.id}
                type="button"
                onClick={() => goToAct(i)}
                aria-current={act === i ? "step" : undefined}
                aria-label={`${a.time} — ${TIMELINE_NAMES[i]}`}
                className={`relative min-h-[44px] flex-1 pt-3.5 text-left ${
                  act === i ? "active" : ""
                } ${act === i ? "" : "max-md:w-4 max-md:flex-none"}`}
                data-no-linger
              >
                <span
                  className={`absolute top-[-4px] left-0 h-[9px] w-[9px] rounded-full ${
                    act === i
                      ? "bg-ember opacity-100 shadow-[0_0_14px_rgba(232,160,32,0.9)]"
                      : "bg-bone opacity-55"
                  }`}
                  aria-hidden="true"
                />
                <span
                  className={`block text-[9px] whitespace-nowrap uppercase tracking-[0.24em] md:text-[9px] ${
                    act === i ? "text-bone" : "text-bone/55 max-md:hidden"
                  }`}
                >
                  <b
                    className={`font-medium ${act === i ? "text-ember" : ""}`}
                  >
                    {a.time}
                  </b>{" "}
                  {TIMELINE_NAMES[i]}
                </span>
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* music */}
      <audio ref={audioRef} src="/luve_music.mp3" loop preload="none" />

      {/* ---------- loader ---------- */}
      {!loaderGone && (
        <div
          className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-ink px-6 text-center transition-opacity duration-700 ${
            phase === "entered" ? "pointer-events-none opacity-0" : "opacity-100"
          }`}
          role="dialog"
          aria-label="Loading the film"
          aria-hidden={phase === "entered"}
        >
          <div
            className="drop-fall mb-6 h-2 w-2 rounded-full bg-ember"
            aria-hidden="true"
          />
          <p className="mist-in font-display text-[clamp(48px,9vw,96px)] leading-none font-light tracking-[0.28em] text-bone [text-indent:0.28em]">
            LUVE
          </p>
          <p className="mt-4 text-[11px] uppercase tracking-[0.42em] text-bone/60">
            Eight hours on your skin
          </p>
          {phase === "loading" ? (
            <p className="mt-10 text-[11px] uppercase tracking-[0.3em] text-ember tabular-nums">
              Loading the film — {loadProgress}%
            </p>
          ) : (
            <div className="mt-10 flex flex-col items-center gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => enter(true)}
                className="inline-flex min-h-[52px] items-center justify-center rounded-full bg-ember px-8 text-[12px] font-medium tracking-[0.22em] text-ink uppercase transition-transform duration-300 hover:scale-[1.04]"
              >
                Enter with sound
              </button>
              <button
                type="button"
                onClick={() => enter(false)}
                className="inline-flex min-h-[52px] items-center justify-center rounded-full border border-bone/30 px-8 text-[12px] font-medium tracking-[0.22em] text-bone uppercase transition-colors duration-300 hover:border-bone"
              >
                Enter silent
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
