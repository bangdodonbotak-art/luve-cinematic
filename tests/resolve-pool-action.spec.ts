import { describe, expect, it } from "vitest";
import {
  resolvePoolAction,
  type FsmState,
  type PoolAction,
  type PoolState,
  type PoolTrigger,
} from "@/lib/video-gate";

const IDLE_POOL: PoolState = { active: "A", A: "idle", B: "idle" };

function run(fsmState: FsmState, trigger: PoolTrigger, extra: Record<string, unknown> = {}) {
  return resolvePoolAction({
    poolState: IDLE_POOL,
    playerState: "playing",
    fsmState,
    trigger,
    ...extra,
  });
}

function expectRow(
  row: number,
  fsmState: FsmState,
  trigger: PoolTrigger,
  action: PoolAction,
  extra: Record<string, unknown> = {},
) {
  const r = run(fsmState, trigger, extra);
  expect(r.action, `row ${row} (${fsmState} + ${trigger})`).toBe(action);
  return r;
}

describe("resolvePoolAction — the 21-row truth table (§3.1)", () => {
  it("IDLE rows", () => {
    expectRow(1, "IDLE", "step", "assign");
    const snap = expectRow(2, "IDLE", "hash", "snap");
    expect(snap.fsmState).toBe("IDLE");
    expectRow(3, "IDLE", "matchMedia", "swap-variant", { act5Variant: true });
    expectRow(4, "IDLE", "linger-start", "freeze");
    const freeze = run("IDLE", "linger-start");
    expect(freeze.fsmState).toBe("LINGERING");
    expectRow(19, "IDLE", "canplay", "preload");
    expectRow(21, "IDLE", "error", "fallback");
  });
  it("TRANSITIONING rows", () => {
    expectRow(5, "TRANSITIONING", "step", "queue");
    const abort = expectRow(6, "TRANSITIONING", "hash", "abort");
    expect(abort.fsmState).toBe("IDLE");
    expectRow(7, "TRANSITIONING", "matchMedia", "defer");
    expectRow(8, "TRANSITIONING", "linger-start", "pause");
    expectRow(9, "TRANSITIONING", "visibilitychange", "pause", { hidden: true });
    const exit = expectRow(10, "TRANSITIONING", "reduce-toggle", "exit-reduced");
    expect(exit.fsmState).toBe("REDUCED-STATIC");
    expectRow(11, "TRANSITIONING", "canplay", "play");
    expectRow(12, "TRANSITIONING", "error", "delegate-player");
    const unload = expectRow(20, "TRANSITIONING", "transition-complete", "unload-execute");
    expect(unload.fsmState).toBe("IDLE");
    expect(unload.poolState.B).toBe("unloading");
  });
  it("LINGERING rows", () => {
    expectRow(13, "LINGERING", "step", "ignore");
    const snap = expectRow(14, "LINGERING", "hash", "end-linger-snap");
    expect(snap.fsmState).toBe("IDLE");
    const resume = expectRow(15, "LINGERING", "linger-end", "resume");
    expect(resume.fsmState).toBe("IDLE");
    const silent = expectRow(16, "LINGERING", "visibilitychange", "end-linger-silent", { hidden: true });
    expect(silent.fsmState).toBe("IDLE");
    expectRow(17, "LINGERING", "reduce-toggle", "exit-reduced");
    expectRow(18, "LINGERING", "matchMedia", "defer");
    expectRow(21, "LINGERING", "error", "fallback");
  });
  it("REDUCED-STATIC ignores everything", () => {
    expectRow(0, "REDUCED-STATIC", "step", "ignore");
    expectRow(0, "REDUCED-STATIC", "hash", "ignore");
  });
  it("unknown triggers are ignored, never crash", () => {
    expectRow(0, "IDLE", "transition-complete", "ignore");
    expectRow(0, "TRANSITIONING", "linger-end", "ignore");
  });
});
