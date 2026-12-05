"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import PadelCursor from "./PadelCursor";
import Particles from "./Particles";
import ActIndex from "./ActIndex";
import TimeFront from "./TimeFront";
import type { TimeFrontHandle } from "./TimeFront";
import Curtain from "./Curtain";
import type { CurtainHandle } from "./Curtain";
import Loader from "./Loader";
import VideoPlayer from "./VideoPlayer";
import {
  ACTS,
  ACT_COUNT,
  GRADE_ALPHA_WASH,
  WA_LINK,
  WA_PHONE_DISPLAY,
  actIndexForProgress,
  formatTimecode,
  progressForScrollY,
  scrollYForAct,
} from "@/lib/film";
import { HERO_LINE } from "@/lib/site-data";
import {
  beginTransition,
  cancelCurrentTransition,
  cancelPendingStep,
  completeTransition,
  getFsm,
  initAct,
  jumpToAct,
  queueStep,
  takePending,
} from "@/lib/act-fsm";
import {
  animAllowed,
  readPausedPreference,
  readUrlKill,
  subscribePaused,
} from "@/lib/anim-gate";
import { audioStore, effectiveVolume } from "@/lib/audio-state";
import { setGradeTransition, snapGrade, supportsColorMix } from "@/lib/grade-transition";
import { announcer, actAnnouncement } from "@/lib/keyboard-nav";

gsap.registerPlugin(ScrollTrigger);

const TIMELINE_NAMES = ["Spray", "Fruity", "Floral", "Woody", "Amber & Musk", "Lingering"];
const sceneName = (i: number) =>
  i === 0 ? "THE SPRAY" : i === 5 ? "THE BOTTLE" : ACTS[i].title;

const clamp01 = (n: number) => Math.max(0, Math.min(1, n));
const smooth = (t: number) => t * t * (3 - 2 * t);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Hand-rolled char split (SplitText equivalent, 0 plugin bytes). */
function chars(text: string, key: string) {
  return text.split("").map((c, i) => (
    <span key={`${key}-${i}`} className="act-char inline-block" aria-hidden="true">
      {c === " " ? "\u00A0" : c}
    </span>
  ));
}

/** True when mask-image radial-gradient is supported (single helper). */
function supportsMaskReveal(): boolean {
  if (typeof CSS === "undefined" || typeof CSS.supports !== "function") return false;
  return (
    CSS.supports("mask-image", "radial-gradient(black, transparent)") ||
    CSS.supports("-webkit-mask-image", "radial-gradient(black, transparent)")
  );
}

export default function Experience() {
  const rootRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const bottleRef = useRef<HTMLDivElement>(null);
  const detailRef = useRef<HTMLDivElement>(null);
  const timecodeRef = useRef<HTMLSpanElement>(null);
  const fillRef = useRef<HTMLDivElement>(null);
  const cueRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const frontRef = useRef<TimeFrontHandle | null>(null);
  const curtainRef = useRef<CurtainHandle | null>(null);
  const wrapARef = useRef<HTMLDivElement | null>(null);
  const wrapBRef = useRef<HTMLDivElement | null>(null);
  const videoARef = useRef<HTMLVideoElement | null>(null);
  const videoBRef = useRef<HTMLVideoElement | null>(null);
  const transitionVideoRef = useRef<HTMLDivElement | null>(null);
  const lingerTimer = useRef<number | null>(null);
  const pointerStart = useRef<{ x: number; y: number } | null>(null);
  const maskPos = useRef({ x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 });

  const [entered, setEntered] = useState(false);
  const [act, setAct] = useState(0);
  // Text act: the act whose copy is shown. It switches at transition
  // START (so the 1.5s text crossfade runs inside the front+curtain lock
  // and is settled when the lock ends — audit H5), while `act` (index,
  // timeline, particles, HUD scene) only switches at transition END.
  const [textAct, setTextAct] = useState(0);
  const [urlKill, setUrlKill] = useState(false);
  const [gradeActs, setGradeActs] = useState({ from: 0, to: 0 });
  const [filmReleased, setFilmReleased] = useState(false);
  const [lingering, setLingering] = useState(false);
  const [hasLingered, setHasLingered] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const [pendingKick, setPendingKick] = useState<number | null>(null);
  const [poolA, setPoolA] = useState<number | null>(0);
  const [poolB, setPoolB] = useState<number | null>(null);
  const [mobile, setMobile] = useState(false);
  // SSR-safe: supportsColorMix() reads CSS.supports, which does not exist
  // on the server (false) but is true in the browser — initialising from
  // it would hydrate-mismatch (opacity 0 vs 1 on the TimeFront layer).
  // Start false, measure once after mount.
  const [colorMixOk, setColorMixOk] = useState(false);
  useEffect(() => {
    // Deferred: the effect measures browser capability, it must not
    // synchronously setState (react-hooks/set-state-in-effect).
    queueMicrotask(() => setColorMixOk(supportsColorMix()));
  }, []);

  const actRef = useRef(0);
  const enteredRef = useRef(false);
  const lingeringRef = useRef(false);
  const activeElRef = useRef<"A" | "B">("A");
  const mobileRef = useRef(false);
  const speedRef = useRef(1);
  const failsafeRef = useRef<number | null>(null);
  const transitionIdleRef = useRef<"A" | "B">("B");
  const frozenTcRef = useRef<string | null>(null);
  const lastTcProgressRef = useRef(-1);
  const pendingHashRef = useRef<number | null>(null);
  const hashHandledRef = useRef(false);
  const enteredEpisodeRef = useRef(false);
  const reducedRef = useRef(false);
  const pausedRef = useRef(false);
  const urlKillRef = useRef(false);
  // Latest applyProgress, callable from finishTransition/snapToAct (which
  // are defined before applyProgress and cannot list it as a dep without
  // a useCallback cycle). Synced in an effect below, never during render.
  const applyProgressRef = useRef<(p: number) => void>(() => {});

  /** Document scroll offset of the centre of act `target` (nominal clock). */
  const scrollYForActTarget = useCallback((target: number) => {
    const container = scrollRef.current;
    if (!container) return 0;
    return scrollYForAct(target, container.offsetTop, container.offsetHeight, window.innerHeight);
  }, []);

  /** Pin progress (0..1) of the current document scroll offset. */
  const progressFromScroll = useCallback(() => {
    const container = scrollRef.current;
    if (!container) return 0;
    return progressForScrollY(window.scrollY, container.offsetTop, container.offsetHeight, window.innerHeight);
  }, []);

  /** Re-derive clock/fill/cue/bottle from the current scroll position —
   *  used after a transition or snap lands, when no scroll event fires. */
  const refreshFilmFromScroll = useCallback(() => {
    applyProgressRef.current(progressFromScroll());
  }, [progressFromScroll]);

  const setPoolAct = useCallback((el: "A" | "B", v: number | null) => {
    if (el === "A") setPoolA(v);
    else setPoolB(v);
  }, []);

  // Render-safe: reads the mobile *state*, never mobileRef, so JSX may
  // call it (react-hooks/refs forbids ref reads during render).
  const videoSrc = useCallback(
    (i: number) => (mobile ? ACTS[i].videoMobile : ACTS[i].video),
    [mobile],
  );
  const videoPoster = useCallback((i: number) => ACTS[i].poster, []);

  /* ---------- Lenis lifecycle ---------- */
  const initLenis = useCallback(() => {
    if (lenisRef.current) return;
    const lenis = new Lenis({ lerp: 0.09 });
    lenisRef.current = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    const onTick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);
    (lenis as unknown as { __tick: (t: number) => void }).__tick = onTick;
  }, []);

  const destroyLenis = useCallback(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;
    const tick = (lenis as unknown as { __tick?: (t: number) => void }).__tick;
    if (tick) gsap.ticker.remove(tick);
    lenis.destroy();
    lenisRef.current = null;
  }, []);

  /* ---------- transition ---------- */
  const finishTransition = useCallback(
    (target: number) => {
      if (getFsm().state !== "TRANSITIONING") return;
      if (failsafeRef.current !== null) {
        window.clearTimeout(failsafeRef.current);
        failsafeRef.current = null;
      }
      const outgoing = activeElRef.current;
      const idle = transitionIdleRef.current;
      activeElRef.current = idle;
      setPoolAct(outgoing, null); // unload outgoing (src removed)
      completeTransition();
      actRef.current = target;
      setAct(target);
      setTextAct(target);
      frozenTcRef.current = null;
      curtainRef.current?.reset();
      lenisRef.current?.start();
      try {
        history.replaceState(null, "", `#${ACTS[target].slug}`);
      } catch {
        /* ignore */
      }
      // The scroll already sits at the target act's centre (moved there
      // when the transition started); no scroll event fires now, so
      // re-derive the clock from scroll — it must read the nominal act
      // time (C3/M1), not the frozen boundary value.
      refreshFilmFromScroll();
      // Park the losing step in state; the kick effect below starts it
      // once this render commits (FSM is IDLE again by then).
      const pending = takePending();
      if (pending !== null && pending !== target) setPendingKick(pending);
    },
    [setPoolAct, refreshFilmFromScroll],
  );

  const startTransition = useCallback(
    (target: number, source: string) => {
      const s = getFsm();
      if (s.state !== "IDLE" || target === s.currentAct) return;
      const from = s.currentAct;
      beginTransition(target);
      const idle = activeElRef.current === "A" ? "B" : "A";
      transitionIdleRef.current = idle;
      const isMobile = window.matchMedia("(max-width: 767px)").matches;
      const frontDur = isMobile ? 3.0 : 3.6;
      setPoolAct(idle, target);
      setGradeActs({ from, to: target });
      setGradeTransition(from, target);
      // The act's copy switches NOW, at transition start — the 1.5s text
      // crossfade runs inside the front+curtain lock (H5).
      setTextAct(target);
      // C3: scroll is the single source of truth, so a keyboard/click
      // act change MUST move the scroll to the target act's centre —
      // otherwise the scroll-driven clock never updates and the next
      // wheel jumps from the old position. Scroll BEFORE Lenis stops.
      lenisRef.current?.scrollTo(scrollYForActTarget(target), { immediate: true });
      if (!lenisRef.current) window.scrollTo(0, scrollYForActTarget(target));
      // Freeze progress + timecode at the segment boundary during the lock.
      const boundary = target > from ? (from + 1) / ACT_COUNT : from / ACT_COUNT;
      frozenTcRef.current = formatTimecode(boundary, actIndexForProgress(boundary));
      transitionVideoRef.current = idle === "A" ? wrapARef.current : wrapBRef.current;
      lenisRef.current?.stop();
      if (source === "keyboard" || source === "click" || source === "hash") {
        announcer.announce(actAnnouncement(target, ACT_COUNT));
      }
      failsafeRef.current = window.setTimeout(() => finishTransition(target), 6000);
      frontRef.current?.run({
        duration: frontDur,
        onDone: () => {
          // Curtain cut, 1s sequential (front + curtain = 4.6s / 4.0s lock).
          curtainRef.current?.close(() => {
            curtainRef.current?.open(() => finishTransition(target));
          });
        },
      });
    },
    [finishTransition, setPoolAct, scrollYForActTarget],
  );

  /* requestAct — stable useCallback (not a ref): startTransition is
   * stable, so effects may safely capture it. */
  const requestAct = useCallback(
    (target: number, source: string) => {
      const t = Math.max(0, Math.min(ACT_COUNT - 1, target));
      const s = getFsm();
      if (s.state === "LINGERING") return; // ignored, not queued
      if (s.state === "TRANSITIONING") {
        queueStep(t); // absolute target, latest wins
        return;
      }
      if (t === s.currentAct) return;
      startTransition(t, source);
    },
    [startTransition],
  );

  /* Kick a parked losing step after the previous transition committed. */
  useEffect(() => {
    if (pendingKick === null) return;
    // Clear deferred: the effect's job is to start the transition, not
    // to synchronously reset state (react-hooks/set-state-in-effect).
    queueMicrotask(() => setPendingKick(null));
    requestAct(pendingKick, "queue");
  }, [pendingKick, requestAct]);

  /* ---------- scroll -> film state ---------- */
  const applyProgress = useCallback((p: number) => {
    const progress = clamp01(p);
    const af = progress * ACT_COUNT;
    const idx = Math.min(ACT_COUNT - 1, Math.floor(af));
    const transitioning = getFsm().state === "TRANSITIONING";

    if (timecodeRef.current && !transitioning) {
      if (lastTcProgressRef.current < 0 || Math.abs(progress - lastTcProgressRef.current) >= 0.0001) {
        lastTcProgressRef.current = progress;
        const nearestCentre = (Math.min(ACT_COUNT - 1, Math.floor(progress * ACT_COUNT)) + 0.5) / ACT_COUNT;
        const displayProgress = Math.abs(progress - nearestCentre) < 0.0005 ? nearestCentre : progress;
        timecodeRef.current.textContent = formatTimecode(displayProgress, actIndexForProgress(displayProgress));
      }
    } else if (timecodeRef.current && frozenTcRef.current) {
      timecodeRef.current.textContent = frozenTcRef.current;
    }
    if (fillRef.current) fillRef.current.style.width = `${(progress * 100).toFixed(2)}%`;
    if (cueRef.current) cueRef.current.style.opacity = progress < 0.02 ? "1" : "0";

    if (idx !== actRef.current && !transitioning && enteredRef.current) {
      requestAct(idx, "scroll");
    }

    // Bottle: interpolate keyframes at act centres + 1 rhythm per act.
    const b = bottleRef.current;
    if (b) {
      const pos = af - 0.5;
      const k0 = Math.max(0, Math.min(ACT_COUNT - 2, Math.floor(pos)));
      const k1 = k0 + 1;
      const t = smooth(clamp01(pos - k0));
      const A = ACTS[k0].bottle;
      const B = ACTS[k1].bottle;
      const local = clamp01(progress * ACT_COUNT - idx); // 0..1 within act
      const rhythm = local < 0.5 ? lerp(-1, 0, local * 2) : lerp(0, 1, (local - 0.5) * 2);
      const mob = mobileRef.current;
      if (mob) {
        // H4: on a 375px stage the keyframed bottle lands on top of the
        // hero copy in every act. Dock it top-right (below the HUD, clear
        // of the wordmark and of the bottom text block), keeping only the
        // per-act rhythm as a small drift — same rendered size as before.
        const dockScale = 0.35 * (1 + 0.04 * rhythm);
        b.style.transform = `translate(${(42 + rhythm).toFixed(2)}vw, ${(-28 + 0.5 * rhythm).toFixed(2)}vh) rotate(0deg) scale(${dockScale.toFixed(3)})`;
      } else {
        const scale = lerp(A.scale, B.scale, t) * (1 + 0.04 * rhythm);
        const x = lerp(A.x, B.x, t) + 1 * rhythm;
        const y = lerp(A.y, B.y, t) + 0.5 * rhythm;
        const rot = lerp(A.rot, B.rot, t);
        b.style.transform = `translate(${x.toFixed(2)}vw, ${y.toFixed(2)}vh) rotate(${rot.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
      }
    }
  }, [requestAct]);

  /* Keep the latest applyProgress reachable from finishTransition. */
  useEffect(() => {
    applyProgressRef.current = applyProgress;
  });

  /* ---------- mount: gate, matchMedia, ScrollTrigger ---------- */
  useEffect(() => {
    const mqReduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    reducedRef.current = mqReduce.matches;
    pausedRef.current = readPausedPreference() || mqReduce.matches;
    urlKillRef.current = readUrlKill(window.location.search);
    // Deferred like colorMixOk above (state set from an effect, not render).
    queueMicrotask(() => setUrlKill(urlKillRef.current));
    const mqAspect = window.matchMedia("(max-aspect-ratio: 1/1)");
    const applyAspect = () => {
      mobileRef.current = mqAspect.matches;
      setMobile(mqAspect.matches);
    };
    applyAspect();
    mqAspect.addEventListener("change", applyAspect);

    const allowed = animAllowed({
      reduced: reducedRef.current,
      paused: pausedRef.current,
      hidden: false,
      urlKill: urlKillRef.current,
    });
    if (allowed) initLenis();
    else lenisRef.current?.stop();

    // Mount hash (cold start): read ONCE, snap after loader dismiss.
    const h = jumpToAct(window.location.hash);
    if (h !== null) pendingHashRef.current = h;

    const container = scrollRef.current;
    if (container && !reducedRef.current) {
      const st = ScrollTrigger.create({
        trigger: container,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.6,
        onUpdate: (self) => applyProgress(self.progress),
      });
      applyProgress(st.progress);
      // Pin release: container bottom reaching viewport bottom.
      ScrollTrigger.create({
        trigger: container,
        start: "bottom bottom",
        end: "bottom top",
        onEnter: () => setFilmReleased(true),
        onLeaveBack: () => setFilmReleased(false),
      });
      // S2 text-rise reveals (GSAP, ScrollTrigger per movement).
      if (allowed) {
        document.querySelectorAll<HTMLElement>("[data-act-text]").forEach((el) => {
          gsap.from(el, {
            y: 72,
            opacity: 0,
            duration: 1.5,
            ease: "power3.out",
            scrollTrigger: { trigger: el, start: "top 80%" },
          });
        });
      }
      return () => {
        st.kill();
        mqAspect.removeEventListener("change", applyAspect);
      };
    }
    return () => {
      mqAspect.removeEventListener("change", applyAspect);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ---------- linger ---------- */
  const startLinger = useCallback(() => {
    if (lingeringRef.current || !enteredRef.current) return;
    lingeringRef.current = true;
    speedRef.current = 0.06;
    setLingering(true);
    setHasLingered(true);
    const a = audioRef.current;
    if (a && !audioStore.muted && a.volume > 0) {
      audioStore.setDucked(true, a.volume);
      a.volume = effectiveVolume();
    }
    lenisRef.current?.stop();
    gsap.globalTimeline.pause();
    announcer.announce("Time frozen — release to resume");
  }, []);

  const endLinger = useCallback(() => {
    if (!lingeringRef.current) return;
    lingeringRef.current = false;
    speedRef.current = 1;
    setLingering(false);
    const a = audioRef.current;
    if (a) {
      audioStore.setDucked(false);
      a.volume = effectiveVolume();
    }
    lenisRef.current?.start();
    gsap.globalTimeline.resume();
    announcer.announce("Time resumed");
  }, []);

  /* ---------- pause subscription: destroy / re-init Lenis ---------- */
  useEffect(() => {
    const unsub = subscribePaused((paused) => {
      pausedRef.current = paused;
      if (paused) {
        endLinger();
        destroyLenis();
      } else if (
        animAllowed({ reduced: reducedRef.current, paused: false, hidden: false, urlKill: urlKillRef.current })
      ) {
        initLenis();
        // Resume at the current scroll position.
        lenisRef.current?.scrollTo(window.scrollY, { immediate: true });
      }
    });
    return unsub;
  }, [destroyLenis, initLenis, endLinger]);

  /* ---------- enter (loader dismiss) ---------- */
  const enter = useCallback(
    (choice: "sound" | "silent") => {
      enteredRef.current = true;
      setEntered(true);
      const target = pendingHashRef.current;
      if (target !== null && !hashHandledRef.current) {
        hashHandledRef.current = true;
        initAct(target, { animate: false });
        snapGrade(target);
        setGradeActs({ from: target, to: target });
        actRef.current = target;
        setAct(target);
        setTextAct(target);
        setPoolAct("A", target);
        setPoolAct("B", null);
        activeElRef.current = "A";
        const y = scrollYForActTarget(target);
        if (lenisRef.current) lenisRef.current.scrollTo(y, { immediate: true });
        else window.scrollTo(0, y);
        refreshFilmFromScroll();
      } else {
        initAct(0, { animate: false });
        snapGrade(0);
        lenisRef.current?.scrollTo(0, { immediate: true });
        refreshFilmFromScroll();
      }
      lenisRef.current?.start();
      if (choice === "sound") {
        const a = audioRef.current;
        if (a) {
          a.volume = 0.6;
          void a.play().catch(() => undefined);
        }
        setSoundOn(true);
      }
    },
    [setPoolAct, scrollYForActTarget, refreshFilmFromScroll],
  );

  /* mask reveal lerp loop while lingering (fine pointer only) */
  useEffect(() => {
    if (!lingering) return;
    const onMove = (e: PointerEvent) => {
      const stage = stageRef.current;
      if (!stage) return;
      const r = stage.getBoundingClientRect();
      maskPos.current.tx = clamp01((e.clientX - r.left) / r.width);
      maskPos.current.ty = clamp01((e.clientY - r.top) / r.height);
    };
    const fine = window.matchMedia("(pointer: fine)").matches;
    if (fine) window.addEventListener("pointermove", onMove);
    const tick = () => {
      const m = maskPos.current;
      m.x += (m.tx - m.x) * 0.1;
      m.y += (m.ty - m.y) * 0.1;
      const d = detailRef.current;
      if (d) {
        d.style.setProperty("--mx", `${(m.x * 100).toFixed(1)}%`);
        d.style.setProperty("--my", `${(m.y * 100).toFixed(1)}%`);
      }
    };
    gsap.ticker.add(tick);
    return () => {
      window.removeEventListener("pointermove", onMove);
      gsap.ticker.remove(tick);
      maskPos.current = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 };
    };
  }, [lingering]);

  /* ---------- jump / release ---------- */
  const releaseToNotes = useCallback(() => {
    setFilmReleased(true);
    announcer.announce("Film selesai — Notes");
    const el = document.getElementById("notes");
    if (el) {
      if (lenisRef.current) lenisRef.current.scrollTo(el, { duration: 1.2 });
      else el.scrollIntoView({ behavior: "smooth" });
    }
  }, []);

  const snapToAct = useCallback(
    (target: number) => {
      // Abort any running transition, snap grade + scroll instantly.
      frontRef.current?.kill();
      curtainRef.current?.reset();
      if (failsafeRef.current !== null) {
        window.clearTimeout(failsafeRef.current);
        failsafeRef.current = null;
      }
      cancelCurrentTransition(target);
      snapGrade(target);
      setGradeActs({ from: target, to: target });
      actRef.current = target;
      setAct(target);
      setTextAct(target);
      setPoolAct("A", target);
      setPoolAct("B", null);
      activeElRef.current = "A";
      frozenTcRef.current = null;
      lenisRef.current?.start();
      const y = scrollYForActTarget(target);
      if (lenisRef.current) lenisRef.current.scrollTo(y, { immediate: true });
      else window.scrollTo(0, y);
      refreshFilmFromScroll();
      announcer.announce(actAnnouncement(target, ACT_COUNT));
    },
    [setPoolAct, scrollYForActTarget, refreshFilmFromScroll],
  );

  /* ---------- hash routing ---------- */
  useEffect(() => {
    const onHash = () => {
      const target = jumpToAct(window.location.hash);
      if (target === null) return;
      if (!enteredRef.current) {
        pendingHashRef.current = target; // consumed at loader exit
        return;
      }
      if (lingeringRef.current) endLinger();
      snapToAct(target);
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, [snapToAct, endLinger]);

  /* ---------- keyboard ---------- */
  useEffect(() => {
    const isInteractive = (el: EventTarget | null) => {
      const t = el as HTMLElement | null;
      return !!t?.closest?.("button, a, input, textarea, select");
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (!enteredRef.current) return;
      const t = e.target as HTMLElement | null;
      if (t?.closest?.("[data-finder-panel]")) return; // finder owns its keys
      const onStage = !!t?.closest?.("[data-act-stage]");
      const onHold = !!t?.closest?.("[data-hold-button]");
      const onIndex = !!t?.closest?.("[data-act-index]");

      if (e.key === "Escape") {
        if (lingeringRef.current) {
          e.preventDefault();
          endLinger();
          return;
        }
        const s = getFsm();
        if (s.state === "TRANSITIONING") {
          // Cancels only the pending step; the transition finishes.
          cancelPendingStep();
          return;
        }
        if (!onIndex) {
          e.preventDefault();
          const idx = document.querySelector<HTMLElement>("[data-act-index] button");
          idx?.focus();
        }
        return;
      }
      if (e.code === "Space" && (onStage || onHold)) {
        e.preventDefault();
        if (!e.repeat) startLinger();
        return;
      }
      if (e.key === "ArrowDown" || e.key === "ArrowRight") {
        if (isInteractive(e.target) && !onStage && !onIndex) return;
        e.preventDefault();
        const cur = actRef.current;
        if ((e.key === "ArrowDown" || e.key === "ArrowRight") && cur === ACT_COUNT - 1) {
          releaseToNotes(); // Act 5: down releases the pin to S2
          return;
        }
        requestAct(cur + 1, "keyboard");
        return;
      }
      if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
        if (isInteractive(e.target) && !onStage && !onIndex) return;
        e.preventDefault();
        const cur = actRef.current;
        requestAct(cur === 0 ? ACT_COUNT - 1 : cur - 1, "keyboard");
        return;
      }
      if (e.key === "Enter" && onStage) {
        e.preventDefault();
        const s = getFsm();
        if (s.state === "TRANSITIONING") {
          if (!enteredEpisodeRef.current) {
            enteredEpisodeRef.current = true;
            announcer.announce("tunggu sebentar");
          }
          return;
        }
        enteredEpisodeRef.current = false;
        if (actRef.current === ACT_COUNT - 1) releaseToNotes();
        else requestAct(actRef.current + 1, "keyboard");
        return;
      }
      if (e.key === "Home") {
        e.preventDefault();
        requestAct(0, "keyboard");
        return;
      }
      if (e.key === "End") {
        e.preventDefault();
        requestAct(ACT_COUNT - 1, "keyboard");
        return;
      }
      if (e.key === "PageDown" && actRef.current === ACT_COUNT - 1) {
        e.preventDefault();
        releaseToNotes();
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
  }, [startLinger, releaseToNotes, endLinger, requestAct]);

  /* ---------- pointer linger (fine pointer on stage; touch = HOLD button) ---------- */
  const onPointerDown = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest("button, a, input, [data-no-linger]")) return;
    if (e.pointerType === "touch") {
      pointerStart.current = { x: e.clientX, y: e.clientY };
      lingerTimer.current = window.setTimeout(() => undefined, 350);
    } else {
      startLinger();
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
      a.volume = effectiveVolume();
      void a.play().catch(() => undefined);
      setSoundOn(true);
    } else {
      a.pause();
      setSoundOn(false);
    }
  };

  const incomingAct = getFsm().incomingAct;
  const shouldPlayA =
    entered && !lingering && (poolA === act || (incomingAct !== null && poolA === incomingAct));
  const shouldPlayB =
    entered && !lingering && (poolB === act || (incomingAct !== null && poolB === incomingAct));
  // SSR-safe like colorMixOk above: supportsMaskReveal() reads CSS.supports,
  // false on the server, true in the browser — measuring during render
  // would hydrate-mismatch the linger-mask style.
  const [maskSupported, setMaskSupported] = useState(false);
  useEffect(() => {
    // Deferred, same reason as colorMixOk above.
    queueMicrotask(() => setMaskSupported(supportsMaskReveal()));
  }, []);

  return (
    <div ref={rootRef} className="film-root" data-anim-root>
      {/* M5: ?anim=0 kills the padel cursor and the particles outright —
          they are not mounted at all, not merely frozen in place. */}
      {!urlKill && <PadelCursor />}
      <div ref={scrollRef} className="relative" style={{ height: "600vh" }}>
        <div
          ref={stageRef}
          data-act-stage
          tabIndex={0}
          className="act-stage sticky top-0 h-[100svh] w-full overflow-hidden bg-ink"
          style={{ isolation: "isolate", ["--focus-ring" as string]: ACTS[act].grade.focus } as React.CSSProperties}
          onPointerDown={onPointerDown}
          onPointerUp={() => {
            clearLingerTimer();
            endLinger();
          }}
          onPointerCancel={() => {
            clearLingerTimer();
            endLinger();
          }}
          onPointerLeave={() => clearLingerTimer()}
          onContextMenu={(e) => e.preventDefault()}
        >
          {/* video pool: exactly 2 <video> elements (A/B), z-0 */}
          <div ref={wrapARef} className="absolute inset-0 z-0" style={{ pointerEvents: "none" }}>
            <VideoPlayer
              src={poolA !== null ? videoSrc(poolA) : null}
              poster={poolA !== null ? videoPoster(poolA) : ACTS[0].poster}
              alt={poolA !== null ? `Film still — ${ACTS[poolA].title}, ${ACTS[poolA].time}` : "LUVE film"}
              shouldPlay={shouldPlayA}
              mounted
              ref={videoARef}
              className="absolute inset-0"
            />
          </div>
          <div ref={wrapBRef} className="absolute inset-0 z-0" style={{ pointerEvents: "none" }}>
            <VideoPlayer
              src={poolB !== null ? videoSrc(poolB) : null}
              poster={poolB !== null ? videoPoster(poolB) : ACTS[0].poster}
              alt={poolB !== null ? `Film still — ${ACTS[poolB].title}, ${ACTS[poolB].time}` : "LUVE film"}
              shouldPlay={shouldPlayB}
              mounted
              ref={videoBRef}
              className="absolute inset-0"
            />
          </div>

          {/* grade layers: old z-1, new z-2 (clip-path via TimeFront) */}
          <div
            className="grade-layer-old pointer-events-none absolute inset-0 z-[1]"
            data-grade-bg={ACTS[gradeActs.from].grade.bg}
            data-grade-glow={ACTS[gradeActs.from].grade.glow}
            style={{
              backgroundColor: `color-mix(in oklch, ${ACTS[gradeActs.from].grade.bg} ${GRADE_ALPHA_WASH * 100}%, transparent)`,
              backgroundImage: `radial-gradient(ellipse at 50% 50%, color-mix(in oklch, ${ACTS[gradeActs.from].grade.glow} ${GRADE_ALPHA_WASH * 100}%, transparent) 0%, transparent 70%)`,
            }}
            aria-hidden="true"
          />
          <TimeFront
            ref={frontRef}
            stageRef={stageRef}
            videoInRef={transitionVideoRef}
            fromAct={gradeActs.from}
            toAct={gradeActs.to}
            colorMixOk={colorMixOk}
          />
          <Curtain ref={curtainRef} mode="act" />

          {/* scrim + grain */}
          <div
            className="pointer-events-none absolute inset-0 z-[3]"
            style={{
              background:
                "linear-gradient(180deg, rgba(10,10,11,.82) 0%, rgba(10,10,11,.16) 26%, rgba(10,10,11,.08) 55%, rgba(10,10,11,.88) 100%)",
            }}
            aria-hidden="true"
          />
          <div className="grain pointer-events-none absolute inset-0 z-[3]" aria-hidden="true" />

          {/* persistent bottle photo + detail reveal layer */}
          <div
            ref={bottleRef}
            data-bottle
            className="pointer-events-none absolute inset-0 z-[2] flex items-center justify-center"
            style={{ transform: "translate(18vw, 7vh) rotate(0deg) scale(0.62)" }}
            aria-hidden="true"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/bottle-cutout.webp"
              alt=""
              className="h-[15svh] w-auto max-w-none object-contain md:h-[30svh]"
              draggable={false}
            />
            <div
              ref={detailRef}
              data-linger-mask
              className="absolute inset-0 flex items-center justify-center"
              style={{
                opacity: lingering ? 1 : 0,
                // Longhand, not `transition:` shorthand: React's server
                // renderer expands the shorthand into longhands, which
                // then mismatches the client's shorthand on hydration.
                transitionProperty: "opacity",
                transitionDuration: "300ms",
                transitionTimingFunction: "ease-out",
                maskImage: maskSupported
                  ? "radial-gradient(circle var(--mask-r, 120px) at var(--mx, 50%) var(--my, 50%), black 0%, transparent 70%)"
                  : undefined,
                WebkitMaskImage: maskSupported
                  ? "radial-gradient(circle var(--mask-r, 120px) at var(--mx, 50%) var(--my, 50%), black 0%, transparent 70%)"
                  : undefined,
              }}
              aria-hidden="true"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/bottle-detail.webp"
                alt=""
                className="h-[15svh] w-auto max-w-none object-contain md:h-[30svh]"
                draggable={false}
              />
            </div>
          </div>

          {/* particles */}
          {!urlKill && (
            <div className="pointer-events-none absolute inset-0 z-[3]">
              <Particles mode={ACTS[act].particles} speedRef={speedRef} active={entered && !lingering} />
            </div>
          )}

          {/* act texts */}
          <div className="pointer-events-none absolute inset-0 z-[4]">
            {ACTS.map((a, i) => (
              <div
                key={a.id}
                data-act-word
                className={`act-text absolute inset-0 flex flex-col px-6 pb-32 md:px-10 md:pb-36 ${
                  i === 0
                    ? "items-center justify-center text-center"
                    : i === 5
                      ? "items-center justify-center text-center md:items-start md:text-left md:pl-[300px]"
                      : "justify-end"
                } ${textAct === i ? "active" : ""}`}
                aria-hidden={textAct !== i}
              >
                {i === 0 ? (
                  <>
                    <h1 className="font-display text-[clamp(72px,19vw,238px)] leading-[0.86] font-light tracking-[0.14em] whitespace-nowrap text-bone [text-indent:0.14em] [text-shadow:0_2px_60px_rgba(0,0,0,0.55)]">
                      {chars("LUVE", "hero")}
                    </h1>
                    <p className="mt-6 max-w-[820px] font-display text-[clamp(21px,2.6vw,34px)] leading-[1.25] font-light italic text-bone [text-shadow:0_2px_24px_rgba(0,0,0,0.9),0_0_60px_rgba(0,0,0,0.7)]">
                      {HERO_LINE.split(". ")[0]}.
                      <br />
                      One moment in theirs.
                    </p>
                    <p className="mt-5 text-[11px] uppercase tracking-[0.42em] text-bone/70">
                      One spray <span className="text-ember">·</span> Four worlds
                    </p>
                  </>
                ) : i === 5 ? (
                  <div className="relative">
                    <div
                      className="pointer-events-none absolute -inset-x-12 -inset-y-10 z-0"
                      style={{
                        background:
                          "radial-gradient(ellipse 65% 60% at 50% 50%, rgba(10,10,11,0.66) 0%, rgba(10,10,11,0.32) 55%, transparent 78%)",
                      }}
                      aria-hidden="true"
                    />
                    <div className="relative z-[1]">
                      <h2 className="max-w-[640px] font-display text-[clamp(44px,8vw,110px)] leading-[0.95] font-light italic text-bone [text-shadow:0_2px_24px_rgba(0,0,0,0.9),0_0_80px_rgba(0,0,0,0.7)]">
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
                        {WA_PHONE_DISPLAY}
                        <span className="max-sm:hidden"> · A sample, not a store</span>
                      </p>
                    </div>
                  </div>
                ) : (
                  <>
                    <p className="mb-4 text-[11px] uppercase tracking-[0.32em] text-bone/70">
                      <span className="font-medium text-ember">Scene {a.scene}</span>
                      {"  "}·{"  "}
                      {a.time} · {a.notesLabel}
                    </p>
                    <h2 className="font-display text-[clamp(48px,8.5vw,120px)] leading-[0.9] font-light text-bone [text-shadow:0_2px_24px_rgba(0,0,0,0.9),0_0_80px_rgba(0,0,0,0.7)]">
                      {a.titleEm ? (
                        <>
                          AMBER{" "}
                          <em className="text-ember font-display not-italic">{a.titleEm}</em> MUSK
                        </>
                      ) : (
                        chars(a.title, a.id)
                      )}
                    </h2>
                    <p className="mt-5 font-display text-[clamp(19px,2.2vw,28px)] font-light italic text-bone [text-shadow:0_2px_24px_rgba(0,0,0,0.65)]">
                      {a.sceneCopy}
                    </p>
                    <p className="mt-4 text-[11px] uppercase tracking-[0.3em] text-bone/70">
                      {a.notes.map((n, j) => (
                        <span key={n}>
                          {j < 2 ? <b className="font-medium text-bone">{n}</b> : n}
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
              <span className="text-[11px] uppercase tracking-[0.5em] text-ember">Lingering…</span>
            </div>
          )}
          {act === 0 && entered && !hasLingered && (
            <div className="pointer-events-none absolute right-24 bottom-24 left-5 z-[6] text-center md:right-0 md:bottom-28 md:left-0">
              <span className="text-[10px] uppercase tracking-[0.34em] text-bone/55">
                Hold anywhere to linger
              </span>
            </div>
          )}

          {/* HOLD button (touch) */}
          {entered && !lingering && (
            <button
              type="button"
              data-hold-button
              role="button"
              aria-pressed={lingering}
              aria-label="Hold to linger — freeze time"
              className="absolute right-4 bottom-20 z-[6] flex h-16 w-16 touch-manipulation items-center justify-center rounded-full border border-ember/70 bg-ink/60 text-[10px] uppercase tracking-[0.18em] text-ember select-none md:hidden"
              style={{ WebkitTouchCallout: "none" }}
              onPointerDown={(e) => {
                e.preventDefault();
                startLinger();
              }}
              onPointerUp={() => endLinger()}
              onPointerCancel={() => endLinger()}
              onContextMenu={(e) => e.preventDefault()}
            >
              Hold
            </button>
          )}

          {/* act index (left) */}
          <ActIndex act={act} filmReleased={filmReleased} onJump={(i) => requestAct(i, "click")} onNotes={releaseToNotes} />

          {/* letterbox bars */}
          <div className="absolute inset-x-0 top-0 z-[5] h-14 bg-ink md:h-14" aria-hidden="true" />
          <div className="absolute inset-x-0 bottom-0 z-[5] h-16 bg-ink md:h-16" aria-hidden="true" />

          {/* HUD — sits BELOW the fixed 56px header (top-14), never under it. */}
          <div className="absolute inset-x-0 top-14 z-[6] flex h-14 items-center justify-between px-5 text-[11px] uppercase tracking-[0.32em] text-bone/70 md:px-7">
            <span className="max-md:hidden">
              Scene {ACTS[act].scene} — {sceneName(act)}
            </span>
            <span className="flex items-center gap-4">
              <span ref={timecodeRef} data-timecode className="text-ember tabular-nums" style={{ letterSpacing: "0.18em" }}>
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
          </div>

          {/* scroll cue — left on mobile so the HOLD button never covers it */}
          <div
            ref={cueRef}
            className="absolute right-5 bottom-20 z-[6] text-[10px] uppercase tracking-[0.34em] text-bone/70 transition-opacity duration-500 max-md:right-auto max-md:left-5 md:right-7 md:bottom-24"
            aria-hidden="true"
          >
            Scroll <span className="text-ember">↓</span> · 00:00
          </div>

          {/* timeline */}
          <nav aria-label="Film timeline" className="absolute inset-x-0 bottom-0 z-[6] flex h-16 items-end gap-0 px-5 pb-3.5 md:px-7">
            <div className="pointer-events-none absolute right-5 bottom-3.5 left-5 h-px bg-bone/20 md:right-7 md:left-7" aria-hidden="true" />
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
                onClick={() => requestAct(i, "click")}
                aria-current={act === i ? "step" : undefined}
                aria-label={`${a.time} — ${TIMELINE_NAMES[i]}`}
                className={`relative min-h-[44px] flex-1 pt-3.5 text-left ${act === i ? "active" : ""} ${act === i ? "" : "max-md:w-4 max-md:flex-none"}`}
                data-no-linger
              >
                <span
                  className={`absolute top-[-4px] left-0 h-[9px] w-[9px] rounded-full ${
                    act === i ? "bg-ember opacity-100 shadow-[0_0_14px_rgba(232,160,32,0.9)]" : "bg-bone opacity-55"
                  }`}
                  aria-hidden="true"
                />
                <span className={`block text-[9px] whitespace-nowrap uppercase tracking-[0.24em] md:text-[9px] ${act === i ? "text-bone" : "text-bone/55 max-md:hidden"}`}>
                  <b className={`font-medium ${act === i ? "text-ember" : ""}`}>{a.time}</b> {TIMELINE_NAMES[i]}
                </span>
              </button>
            ))}
          </nav>

          {/* keyboard hint */}
          <p className="absolute bottom-24 left-5 z-[6] hidden text-[10px] uppercase tracking-[0.24em] text-bone/40 md:block">
            ← → act · Enter open · Esc back · Space hold · M motion
          </p>
        </div>
      </div>

      {/* music */}
      <audio ref={audioRef} data-luve-music src="/luve_music.mp3" loop preload="none" />

      {/* loader */}
      {!entered && <Loader onDismiss={enter} />}
    </div>
  );
}
