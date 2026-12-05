import { describe, expect, it } from "vitest";
import {
  beginTransition,
  cancelCurrentTransition,
  cancelPendingStep,
  completeTransition,
  getFsm,
  initAct,
  queueStep,
  takePending,
} from "@/lib/act-fsm";
import { videoMayPlay, type VideoGateCtx } from "@/lib/video-gate";

function baseCtx(overrides: Partial<VideoGateCtx> = {}): VideoGateCtx {
  return {
    currentAct: 0,
    incomingAct: null,
    fsmState: "IDLE",
    reduced: false,
    paused: false,
    hidden: false,
    ioRatio: 1,
    visibilityState: "visible",
    videoError: null,
    connection: null,
    audioChoice: "sound",
    elementReady: true,
    urlKill: false,
    ...overrides,
  };
}

describe("T5 — video-gate 9-path integration matrix", () => {
  it("each of the 9 paths flips exactly one gate", () => {
    const paths: [string, Partial<VideoGateCtx>][] = [
      ["reduced", { reduced: true }],
      ["paused", { paused: true }],
      ["hidden", { hidden: true, visibilityState: "hidden" }],
      ["wrong act", { currentAct: 2 }],
      ["low IO", { ioRatio: 0.1 }],
      ["lingering", { fsmState: "LINGERING" }],
      ["error", { videoError: { code: 4 } as MediaError }],
      ["slow conn", { connection: { effectiveType: "slow-2g" } }],
      ["no audio choice", { audioChoice: null }],
    ];
    for (const [name, over] of paths) {
      expect(videoMayPlay(0, baseCtx(over)), `path: ${name}`).toBe(false);
    }
    expect(videoMayPlay(0, baseCtx())).toBe(true);
  });

  it("losing step: the LATEST queued absolute target wins", () => {
    initAct(0, { animate: false });
    expect(beginTransition(1)).not.toBeNull();
    queueStep(3);
    queueStep(5); // latest wins
    completeTransition();
    expect(takePending()).toBe(5);
    expect(getFsm().currentAct).toBe(1);
    expect(getFsm().pendingTarget).toBeNull();
  });

  it("Escape during TRANSITIONING cancels only the pending step", () => {
    initAct(0, { animate: false });
    beginTransition(2);
    queueStep(4);
    cancelPendingStep();
    expect(getFsm().pendingTarget).toBeNull();
    expect(getFsm().state).toBe("TRANSITIONING");
    completeTransition();
    expect(getFsm().currentAct).toBe(2);
  });

  it("hash abort (row 6) snaps to the hash act and clears the queue", () => {
    initAct(0, { animate: false });
    beginTransition(1);
    queueStep(4);
    cancelCurrentTransition(3);
    expect(getFsm()).toMatchObject({
      state: "IDLE",
      currentAct: 3,
      incomingAct: null,
      pendingTarget: null,
    });
  });
});
