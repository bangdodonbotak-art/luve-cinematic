"use client";

import { forwardRef, useImperativeHandle, useRef } from "react";
import gsap from "gsap";
import { ACTS, GRADE_RING_ALPHA } from "@/lib/film";
import { updateGrade, washColor } from "@/lib/grade-transition";

export interface TimeFrontHandle {
  /** Run the front transition. Resolves when the front finishes. */
  run: (opts: { duration: number; onDone: () => void }) => void;
  kill: () => void;
}

export interface TimeFrontProps {
  stageRef: React.RefObject<HTMLDivElement | null>;
  videoInRef: React.RefObject<HTMLDivElement | null>;
  fromAct: number;
  toAct: number;
  /** false → crossfade fallback (no color-mix): opacity tween, no ring */
  colorMixOk: boolean;
}

/**
 * Time-front transition: the new grade (this layer, z-2) spreads from the
 * centre with a glowing ember ring — ONE gsap.to over {p: 0→1}; onUpdate
 * writes clip-path + ring size + updateGrade(p) + incoming video opacity,
 * atomically. No CSS var --r anywhere (clip-path is written inline).
 * Fallback (no color-mix): the same layer crossfades opacity 0→1, the
 * ring is not rendered, same {p} object drives updateGrade(p).
 */
const TimeFront = forwardRef<TimeFrontHandle, TimeFrontProps>(function TimeFront(
  { stageRef, videoInRef, fromAct, toAct, colorMixOk },
  ref,
) {
  const layerRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const tweenRef = useRef<gsap.core.Tween | null>(null);

  useImperativeHandle(ref, () => ({
    run({ duration, onDone }) {
      const layer = layerRef.current;
      const ring = ringRef.current;
      const stage = stageRef.current;
      if (!layer || !stage) {
        onDone();
        return;
      }
      tweenRef.current?.kill();
      const stageW = stage.clientWidth;
      const stageH = stage.clientHeight;
      const diag = Math.hypot(stageW, stageH) / Math.SQRT2;
      const state = { p: 0 };
      const videoIn = videoInRef.current;
      if (videoIn) videoIn.style.opacity = "0";
      layer.style.opacity = colorMixOk ? "1" : "0";
      layer.style.clipPath = colorMixOk ? "circle(0% at 50% 50%)" : "none";
      tweenRef.current = gsap.to(state, {
        p: 1,
        duration,
        ease: "power3.inOut",
        onUpdate: () => {
          const p = state.p;
          if (colorMixOk) {
            const r = p * 150;
            layer.style.clipPath = `circle(${r}% at 50% 50%)`;
            if (ring) {
              const rPx = (r / 100) * diag;
              ring.style.width = `${2 * rPx}px`;
              ring.style.height = `${2 * rPx}px`;
              ring.style.opacity = String(1 - p * 0.4);
            }
          } else {
            layer.style.opacity = String(p);
          }
          updateGrade(p);
          if (videoIn) videoIn.style.opacity = String(p);
        },
        onComplete: () => {
          updateGrade(1);
          if (colorMixOk) layer.style.clipPath = "circle(150% at 50% 50%)";
          else layer.style.opacity = "1";
          if (videoIn) videoIn.style.opacity = "1";
          onDone();
        },
      });
    },
    kill() {
      tweenRef.current?.kill();
      tweenRef.current = null;
    },
  }));

  const to = ACTS[toAct].grade;
  const from = ACTS[fromAct].grade;
  // The new grade layer is a WASH (20% over the footage), exactly like the
  // old layer — the interpolated colour goes through washColor, otherwise
  // the layer is opaque and hides every frame behind it (audit C2).
  const gradeBg = `color-mix(in oklch, var(--grade-from-bg, ${from.bg}), var(--grade-to-bg, ${to.bg}) calc(var(--time-grade, 1) * 100%))`;
  const gradeGlow = `color-mix(in oklch, var(--grade-from-glow, ${from.glow}), var(--grade-to-glow, ${to.glow}) calc(var(--time-grade, 1) * 100%))`;

  return (
    <>
      <div
        ref={layerRef}
        data-time-front
        data-grade-bg={to.bg}
        data-grade-glow={to.glow}
        className="pointer-events-none absolute inset-0 z-[2]"
        style={{
          clipPath: "circle(0% at 50% 50%)",
          backgroundColor: washColor(gradeBg),
          backgroundImage: `radial-gradient(ellipse at 50% 50%, ${washColor(gradeGlow)} 0%, transparent 70%)`,
          opacity: colorMixOk ? 1 : 0,
        }}
        aria-hidden="true"
      />
      {colorMixOk && (
        <div
          ref={ringRef}
          className="time-front-ring pointer-events-none absolute z-[3] opacity-0"
          style={{
            left: "50%",
            top: "50%",
            transform: "translate(-50%, -50%)",
            borderRadius: "50%",
            border: "2px solid var(--ember)",
            boxShadow: `0 0 40px 4px rgba(232,160,32,${GRADE_RING_ALPHA})`,
            width: "0px",
            height: "0px",
          }}
          aria-hidden="true"
        />
      )}
    </>
  );
});

export default TimeFront;
