import { ACTS, GRADE_ALPHA_WASH } from "./film";
import { gradeState } from "./grade-state";

export interface GradePair {
  bg: string;
  glow: string;
}

type GradeListener = (v: number) => void;
const listeners = new Set<GradeListener>();

/** Subscribe to grade value changes (e.g. the particle canvas). */
export function subscribeGrade(cb: GradeListener): () => void {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

let fromAct = 0;
let toAct = 0;
let stageEl: HTMLElement | null = null;

export function bindGradeStage(el: HTMLElement | null): void {
  stageEl = el;
  if (el) updateGrade(gradeState.value);
}

/**
 * Set the from/to acts for a grade transition. Writes ONLY the from/to
 * vars and resets gradeState.value to 0 — never writes --time-grade
 * directly. The GSAP tween then calls updateGrade(v) on each tick.
 */
export function setGradeTransition(from: number, to: number): void {
  fromAct = from;
  toAct = to;
  if (stageEl) {
    const f = ACTS[from].grade;
    const t = ACTS[to].grade;
    stageEl.style.setProperty("--grade-from-bg", f.bg);
    stageEl.style.setProperty("--grade-to-bg", t.bg);
    stageEl.style.setProperty("--grade-from-glow", f.glow);
    stageEl.style.setProperty("--grade-to-glow", t.glow);
  }
  updateGrade(0);
}

/** The ONLY writer of gradeState.value / --time-grade. */
export function updateGrade(v: number): void {
  const clamped = Math.max(0, Math.min(1, v));
  gradeState.value = clamped;
  if (stageEl) {
    stageEl.style.setProperty("--time-grade", String(clamped));
  }
  listeners.forEach((cb) => cb(clamped));
}

/** The grade is a WASH, not a wall (blueprint §3.1): any grade colour —
 *  including the colour-mix interpolation between two acts — is laid over
 *  the footage at GRADE_ALPHA_WASH (20%), the rest transparent. Both the
 *  old grade layer and the new TimeFront layer MUST go through this. */
export function washColor(interpolated: string): string {
  return `color-mix(in oklch, ${interpolated} ${GRADE_ALPHA_WASH * 100}%, transparent)`;
}

/** Snap grade to one act instantly (cold start / hash snap / reduced). */
export function snapGrade(act: number): void {
  fromAct = act;
  toAct = act;
  if (stageEl) {
    const g = ACTS[act].grade;
    stageEl.style.setProperty("--grade-from-bg", g.bg);
    stageEl.style.setProperty("--grade-to-bg", g.bg);
    stageEl.style.setProperty("--grade-from-glow", g.glow);
    stageEl.style.setProperty("--grade-to-glow", g.glow);
  }
  updateGrade(1);
}

export function gradePair(act: number): GradePair {
  return ACTS[act].grade;
}

export function currentGradeActs(): { from: number; to: number } {
  return { from: fromAct, to: toAct };
}

/** True when the browser can interpolate colours with color-mix. */
export function supportsColorMix(): boolean {
  if (typeof CSS === "undefined" || typeof CSS.supports !== "function")
    return false;
  return CSS.supports(
    "background",
    "color-mix(in oklch, red, blue)",
  );
}
