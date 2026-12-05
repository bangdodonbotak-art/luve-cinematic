import { describe, expect, it } from "vitest";
import { cond7, videoMayPlay, type VideoGateCtx } from "@/lib/video-gate";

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

describe("videoMayPlay — the 9 conditions (§6.1)", () => {
  it("1. plays when every condition passes", () => {
    expect(videoMayPlay(0, baseCtx())).toBe(true);
  });
  it("2. blocks when motion is reduced", () => {
    expect(videoMayPlay(0, baseCtx({ reduced: true }))).toBe(false);
  });
  it("3. blocks when motion is paused", () => {
    expect(videoMayPlay(0, baseCtx({ paused: true }))).toBe(false);
  });
  it("4. blocks when the act is neither current nor incoming", () => {
    expect(videoMayPlay(3, baseCtx())).toBe(false);
    expect(videoMayPlay(1, baseCtx({ incomingAct: 1 }))).toBe(true);
  });
  it("5. blocks when the stage is barely in view (IO ratio < 0.2)", () => {
    expect(videoMayPlay(0, baseCtx({ ioRatio: 0.19 }))).toBe(false);
    expect(videoMayPlay(0, baseCtx({ ioRatio: 0.2 }))).toBe(true);
  });
  it("6. blocks when the document is hidden", () => {
    expect(videoMayPlay(0, baseCtx({ hidden: true, visibilityState: "hidden" }))).toBe(false);
  });
  it("7. blocks while lingering", () => {
    expect(videoMayPlay(0, baseCtx({ fsmState: "LINGERING" }))).toBe(false);
  });
  it("8. blocks on video error and on a slow connection", () => {
    expect(videoMayPlay(0, baseCtx({ videoError: { code: 4 } as MediaError }))).toBe(false);
    expect(videoMayPlay(0, baseCtx({ connection: { saveData: true } }))).toBe(false);
    expect(videoMayPlay(0, baseCtx({ connection: { effectiveType: "2g" } }))).toBe(false);
  });
  it("9. blocks before the audio choice and before the element is ready", () => {
    expect(videoMayPlay(0, baseCtx({ audioChoice: null }))).toBe(false);
    expect(videoMayPlay(0, baseCtx({ elementReady: false }))).toBe(false);
  });
});

describe("cond7 — slow-connection gate", () => {
  it("passes when the API is absent (Safari/Firefox)", () => {
    expect(cond7(null)).toBe(true);
  });
  it("passes on 4g/3g, blocks on 2g/slow-2g and save-data", () => {
    expect(cond7({ effectiveType: "4g" })).toBe(true);
    expect(cond7({ effectiveType: "3g" })).toBe(true);
    expect(cond7({ effectiveType: "slow-2g" })).toBe(false);
    expect(cond7({ saveData: true, effectiveType: "4g" })).toBe(false);
  });
});
