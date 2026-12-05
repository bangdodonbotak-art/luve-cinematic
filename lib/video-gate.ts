import { ACTS } from "./film";
import { animAllowed } from "./anim-gate";

export type FsmState = "IDLE" | "TRANSITIONING" | "LINGERING" | "REDUCED-STATIC";
export type PoolElementState = "idle" | "preloading" | "swapping" | "unloading";
export type PlayerState =
  | "poster"
  | "loading"
  | "playing"
  | "stalled"
  | "error"
  | "fallback";

export interface VideoGateCtx {
  currentAct: number;
  incomingAct: number | null;
  fsmState: FsmState;
  reduced: boolean;
  paused: boolean;
  hidden: boolean;
  ioRatio: number;
  visibilityState: DocumentVisibilityState;
  videoError: MediaError | null;
  connection: { saveData?: boolean; effectiveType?: string } | null;
  audioChoice: "sound" | "silent" | null;
  elementReady: boolean;
  urlKill: boolean;
}

/** Condition (7): slow connection gate. True = video MAY autoplay.
 *  Feature-detected: when navigator.connection is absent (Safari/Firefox)
 *  the condition passes — it only adds a tap-to-play gate where the API
 *  exists. Reads ctx.connection, never the navigator global. */
export function cond7(connection: VideoGateCtx["connection"]): boolean {
  if (!connection) return true;
  if (connection.saveData === true) return false;
  const et = connection.effectiveType;
  if (et === "slow-2g" || et === "2g") return false;
  return true;
}

/**
 * videoMayPlay — the 9 conditions in one predicate (blueprint §6.1):
 * (1) animAllowed (2) act is active or incoming (3) IO ratio ≥ 0.2
 * (4) document visible (5) not lingering (6) no video error
 * (7) not slow-connection (8) audio choice decided (9) element ready.
 */
export function videoMayPlay(actIndex: number, ctx: VideoGateCtx): boolean {
  if (
    !animAllowed({
      reduced: ctx.reduced,
      paused: ctx.paused,
      hidden: ctx.hidden,
      urlKill: ctx.urlKill,
    })
  )
    return false;
  if (actIndex !== ctx.currentAct && actIndex !== ctx.incomingAct)
    return false;
  if (ctx.ioRatio < 0.2) return false;
  if (ctx.visibilityState !== "visible") return false;
  if (ctx.fsmState === "LINGERING") return false;
  if (ctx.videoError != null) return false;
  if (!cond7(ctx.connection)) return false;
  if (ctx.audioChoice == null) return false;
  if (!ctx.elementReady) return false;
  return true;
}

export type PoolAction =
  | "assign"
  | "snap"
  | "swap-variant"
  | "freeze"
  | "queue"
  | "abort"
  | "defer"
  | "pause"
  | "exit-reduced"
  | "play"
  | "delegate-player"
  | "ignore"
  | "end-linger-snap"
  | "resume"
  | "end-linger-silent"
  | "preload"
  | "unload-execute"
  | "fallback";

export interface PoolState {
  active: "A" | "B";
  A: PoolElementState;
  B: PoolElementState;
}

export interface PoolActionResult {
  action: PoolAction;
  poolState: PoolState;
  fsmState: FsmState;
}

export type PoolTrigger =
  | "step"
  | "hash"
  | "matchMedia"
  | "linger-start"
  | "linger-end"
  | "canplay"
  | "error"
  | "visibilitychange"
  | "reduce-toggle"
  | "transition-complete";

/**
 * resolvePoolAction — the 21-row truth table (blueprint §3.1) as a pure
 * reducer: (poolState, playerState, fsmState, trigger) → one action plus
 * the NEXT pool + FSM state. Side effects (load/unload/play) happen in
 * the handler, never in this reducer.
 *
 * Row mapping (row → action): 1 assign, 2 snap, 3 swap-variant, 4 freeze,
 * 5 queue, 6 abort, 7 defer, 8 pause, 9 pause, 10 exit-reduced, 11 play,
 * 12 delegate-player, 13 ignore, 14 end-linger-snap, 15 resume,
 * 16 end-linger-silent, 17 exit-reduced, 18 defer, 19 preload,
 * 20 unload-execute, 21 fallback.
 */
export function resolvePoolAction(args: {
  poolState: PoolState;
  playerState: PlayerState;
  fsmState: FsmState;
  trigger: PoolTrigger;
  /** true when the trigger concerns the Act 5 variant swap */
  act5Variant?: boolean;
  /** true when the trigger is a visibilitychange to hidden */
  hidden?: boolean;
}): PoolActionResult {
  const { poolState, fsmState, trigger } = args;
  const next = (action: PoolAction, ps?: PoolState, fs?: FsmState) => ({
    action,
    poolState: ps ?? poolState,
    fsmState: fs ?? fsmState,
  });
  const idleEl = poolState.A === "idle" ? "A" : poolState.B === "idle" ? "B" : null;

  switch (fsmState) {
    case "IDLE": {
      if (trigger === "step" && idleEl)
        return next("assign", { ...poolState, [idleEl]: "preloading" }, "TRANSITIONING");
      if (trigger === "hash")
        return next("snap", poolState, "IDLE");
      if (trigger === "matchMedia" && args.act5Variant)
        return next("swap-variant", poolState, "IDLE");
      if (trigger === "linger-start")
        return next("freeze", poolState, "LINGERING");
      if (trigger === "canplay")
        return next("preload", poolState, "IDLE");
      if (trigger === "error") return next("fallback", poolState, "IDLE");
      return next("ignore", poolState, "IDLE");
    }
    case "TRANSITIONING": {
      if (trigger === "step") return next("queue", poolState, "TRANSITIONING");
      if (trigger === "hash") return next("abort", poolState, "IDLE");
      if (trigger === "matchMedia") return next("defer", poolState, "TRANSITIONING");
      if (trigger === "linger-start") return next("pause", poolState, "TRANSITIONING");
      if (trigger === "visibilitychange" && args.hidden)
        return next("pause", poolState, "TRANSITIONING");
      if (trigger === "reduce-toggle")
        return next("exit-reduced", poolState, "REDUCED-STATIC");
      if (trigger === "canplay")
        return next("play", poolState, "TRANSITIONING");
      if (trigger === "error") return next("delegate-player", poolState, "TRANSITIONING");
      if (trigger === "transition-complete") {
        const ps: PoolState = { ...poolState };
        const outgoing = poolState.active === "A" ? "B" : "A";
        ps[outgoing] = "unloading";
        return next("unload-execute", ps, "IDLE");
      }
      return next("ignore", poolState, "TRANSITIONING");
    }
    case "LINGERING": {
      if (trigger === "step") return next("ignore", poolState, "LINGERING");
      if (trigger === "hash") return next("end-linger-snap", poolState, "IDLE");
      if (trigger === "linger-end") return next("resume", poolState, "IDLE");
      if (trigger === "visibilitychange" && args.hidden)
        return next("end-linger-silent", poolState, "IDLE");
      if (trigger === "reduce-toggle")
        return next("exit-reduced", poolState, "REDUCED-STATIC");
      if (trigger === "matchMedia") return next("defer", poolState, "LINGERING");
      if (trigger === "error") return next("fallback", poolState, "LINGERING");
      return next("ignore", poolState, "LINGERING");
    }
    case "REDUCED-STATIC":
    default:
      return next("ignore", poolState, "REDUCED-STATIC");
  }
}

/** Parse a deep-link hash ("#00-15-fruity") into an act index, or null. */
export function actIndexFromHash(hash: string): number | null {
  const clean = hash.replace(/^#/, "");
  const idx = ACTS.findIndex((a) => a.slug === clean);
  return idx >= 0 ? idx : null;
}
