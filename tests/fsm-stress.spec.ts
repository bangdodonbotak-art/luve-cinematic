import { describe, expect, it, beforeEach } from "vitest";
import {
  beginTransition,
  cancelCurrentTransition,
  completeTransition,
  getFsm,
  initAct,
  queueStep,
  takePending,
} from "@/lib/act-fsm";

beforeEach(() => initAct(0, { animate: false }));

describe("act FSM — stress invariants", () => {
  it("beginTransition refuses while TRANSITIONING", () => {
    beginTransition(1);
    expect(beginTransition(2)).toBeNull();
    expect(getFsm().incomingAct).toBe(1);
  });
  it("rapid queueing keeps at most one pending step (latest wins)", () => {
    beginTransition(1);
    for (let i = 2; i <= 5; i++) queueStep(i);
    expect(getFsm().pendingTarget).toBe(5);
    completeTransition();
    expect(takePending()).toBe(5);
    expect(takePending()).toBeNull();
  });
  it("completeTransition without a pending step leaves a clean IDLE", () => {
    beginTransition(3);
    completeTransition();
    expect(getFsm()).toEqual({
      state: "IDLE",
      currentAct: 3,
      incomingAct: null,
      pendingTarget: null,
    });
  });
  it("100 alternating steps end in a consistent snapshot", () => {
    for (let i = 0; i < 100; i++) {
      const target = i % 6;
      if (getFsm().state === "IDLE") beginTransition(target);
      else queueStep(target);
      if (i % 3 === 0) {
        completeTransition();
        const p = takePending();
        if (p !== null) {
          beginTransition(p);
          completeTransition();
        }
      }
    }
    const s = getFsm();
    expect(["IDLE", "TRANSITIONING"]).toContain(s.state);
    expect(s.currentAct).toBeGreaterThanOrEqual(0);
    expect(s.currentAct).toBeLessThan(6);
    expect(s.pendingTarget === null || (s.pendingTarget >= 0 && s.pendingTarget < 6)).toBe(true);
  });
  it("cancelCurrentTransition always lands IDLE on the hash target", () => {
    beginTransition(1);
    queueStep(5);
    cancelCurrentTransition(4);
    expect(getFsm()).toMatchObject({ state: "IDLE", currentAct: 4, pendingTarget: null });
  });
  it("initAct clamps out-of-range targets", () => {
    initAct(99, { animate: false });
    expect(getFsm().currentAct).toBe(5);
    initAct(-3, { animate: false });
    expect(getFsm().currentAct).toBe(0);
  });
});
