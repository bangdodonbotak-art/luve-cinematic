import { ACTS, ACT_COUNT } from "./film";
import type { FsmState } from "./video-gate";

/** Act FSM (blueprint §6.3). One writer: applyFsmState. */

export interface FsmSnapshot {
  state: FsmState;
  currentAct: number;
  incomingAct: number | null;
  /** queued ABSOLUTE target act index (max 1 pending step) */
  pendingTarget: number | null;
}

let fsm: FsmSnapshot = {
  state: "IDLE",
  currentAct: 0,
  incomingAct: null,
  pendingTarget: null,
};

/** The single writer of FSM state. Returns the new snapshot. */
export function applyFsmState(next: Partial<FsmSnapshot>): FsmSnapshot {
  fsm = { ...fsm, ...next };
  return fsm;
}

export function getFsm(): FsmSnapshot {
  return fsm;
}

/** Begin a transition to `target`. Returns the snapshot, or null if the
 *  FSM cannot start a transition right now. */
export function beginTransition(target: number): FsmSnapshot | null {
  if (fsm.state !== "IDLE") return null;
  return applyFsmState({
    state: "TRANSITIONING",
    incomingAct: target,
    pendingTarget: null,
  });
}

/** Queue at most one pending step — the LATEST absolute target wins. */
export function queueStep(target: number): FsmSnapshot {
  return applyFsmState({ pendingTarget: target });
}

/** Finish a transition: currentAct moves to the target (row 20).
 *  The pending step is PRESERVED here — the caller consumes it with
 *  takePending() right after (Experience.finishTransition). Clearing it
 *  here would silently drop the losing step. */
export function completeTransition(): FsmSnapshot {
  const target = fsm.incomingAct ?? fsm.currentAct;
  return applyFsmState({
    state: "IDLE",
    currentAct: target,
    incomingAct: null,
  });
}

/** Take the pending target (if any) after a transition completes. */
export function takePending(): number | null {
  const p = fsm.pendingTarget;
  if (p != null) applyFsmState({ pendingTarget: null });
  return p;
}

/** Escape during TRANSITIONING cancels only the pending step. */
export function cancelPendingStep(): FsmSnapshot {
  return applyFsmState({ pendingTarget: null });
}

/**
 * cancelCurrentTransition — abort the running transition (hash wins):
 * (a) kill the single progress tween (caller kills via the tween ref),
 * (b) reset grade to the target act, (c) reassign the pool element
 * (row 6 — the outgoing element is reused for the hash target),
 * (d) clear the pending step — then apply the hash act.
 */
export function cancelCurrentTransition(target: number): FsmSnapshot {
  return applyFsmState({
    state: "IDLE",
    currentAct: target,
    incomingAct: null,
    pendingTarget: null,
  });
}

/** One init path for cold start (animate:false) and transitions. */
export function initAct(
  target: number,
  opts: { animate: boolean },
): FsmSnapshot {
  const t = Math.max(0, Math.min(ACT_COUNT - 1, target));
  if (!opts.animate) {
    return applyFsmState({
      state: "IDLE",
      currentAct: t,
      incomingAct: null,
      pendingTarget: null,
    });
  }
  return applyFsmState({ state: "TRANSITIONING", incomingAct: t });
}

export function actSlug(index: number): string {
  return ACTS[Math.max(0, Math.min(ACT_COUNT - 1, index))].slug;
}

/** Parse "#00-15-fruity" → act index, or null when not a valid act hash. */
export function jumpToAct(hash: string): number | null {
  const clean = hash.replace(/^#/, "");
  const idx = ACTS.findIndex((a) => a.slug === clean);
  return idx >= 0 ? idx : null;
}
