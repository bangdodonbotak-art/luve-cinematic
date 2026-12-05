import { describe, expect, it } from "vitest";
import {
  ACT_COUNT,
  formatTimecode,
  progressForScrollY,
  scrollYForAct,
} from "@/lib/film";

/**
 * C3 — scroll is the single source of truth: a keyboard / click / hash
 * act change MUST land the scroll on the target act's centre, where the
 * clock reads the act's nominal time exactly (blueprint §1). These are
 * the pure-function pins for that contract; the Playwright spot-check
 * proves it end-to-end in the browser.
 */
const TOP = 0;
const HEIGHT = 6000; // 600vh pin container
const VH = 900;
const NOMINAL = [
  "00:00:00:00",
  "00:15:00:00",
  "01:00:00:00",
  "04:00:00:00",
  "08:00:00:00",
  "08:00:00:00+",
];

describe("scroll → act centre → nominal clock (C3)", () => {
  it("every act centre sits at progress (i+0.5)/6", () => {
    for (let i = 0; i < ACT_COUNT; i++) {
      const y = scrollYForAct(i, TOP, HEIGHT, VH);
      expect(progressForScrollY(y, TOP, HEIGHT, VH)).toBeCloseTo(
        (i + 0.5) / ACT_COUNT,
        9,
      );
    }
  });

  it("the clock reads the nominal act time at each centre", () => {
    for (let i = 0; i < ACT_COUNT; i++) {
      expect(formatTimecode((i + 0.5) / ACT_COUNT, i)).toBe(NOMINAL[i]);
    }
  });

  it("scrollYForAct clamps out-of-range targets", () => {
    expect(scrollYForAct(-1, TOP, HEIGHT, VH)).toBe(
      scrollYForAct(0, TOP, HEIGHT, VH),
    );
    expect(scrollYForAct(99, TOP, HEIGHT, VH)).toBe(
      scrollYForAct(5, TOP, HEIGHT, VH),
    );
  });

  it("progressForScrollY clamps outside the pin range", () => {
    expect(progressForScrollY(-50, TOP, HEIGHT, VH)).toBe(0);
    expect(progressForScrollY(99999, TOP, HEIGHT, VH)).toBe(1);
    expect(progressForScrollY(0, TOP, HEIGHT, 900)).toBe(0);
  });
});
