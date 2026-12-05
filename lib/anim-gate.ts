import { ANIM_STORAGE_KEY, ANIM_URL_PARAM } from "./anim-flags";

export interface AnimGateInput {
  reduced: boolean;
  paused: boolean;
  hidden: boolean;
  urlKill: boolean;
}

/** The ONLY decider whether any motion runs (technique #74). */
export function animAllowed({
  reduced,
  paused,
  hidden,
  urlKill,
}: AnimGateInput): boolean {
  return !reduced && !paused && !hidden && !urlKill;
}

export function readUrlKill(search: string): boolean {
  try {
    return new URLSearchParams(search).get(ANIM_URL_PARAM) === "0";
  } catch {
    return false;
  }
}

export function readPausedPreference(): boolean {
  try {
    return window.localStorage.getItem(ANIM_STORAGE_KEY) === "paused";
  } catch {
    return false;
  }
}

export function writePausedPreference(paused: boolean): void {
  try {
    window.localStorage.setItem(ANIM_STORAGE_KEY, paused ? "paused" : "on");
  } catch {
    /* storage unavailable — preference simply does not persist */
  }
}

type PausedListener = (paused: boolean) => void;
const pausedListeners = new Set<PausedListener>();
let pausedState = false;

/** Subscribe to pause-state changes. Single consumer: Experience.tsx. */
export function subscribePaused(cb: PausedListener): () => void {
  pausedListeners.add(cb);
  return () => {
    pausedListeners.delete(cb);
  };
}

export function setPausedState(paused: boolean): void {
  pausedState = paused;
  writePausedPreference(paused);
  pausedListeners.forEach((cb) => cb(paused));
}

export function getPausedState(): boolean {
  return pausedState;
}
