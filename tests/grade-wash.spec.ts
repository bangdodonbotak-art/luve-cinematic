import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { GRADE_ALPHA_WASH } from "@/lib/film";
import { washColor } from "@/lib/grade-transition";

/**
 * C2 — the grade layer is a WASH (20% over the footage), not a wall.
 * Regression: TimeFront built its background colour/image WITHOUT the
 * 20% alpha, so acts 1–5 rendered as flat opaque colour fields.
 */
describe("grade wash (C2)", () => {
  it("GRADE_ALPHA_WASH is 20%", () => {
    expect(GRADE_ALPHA_WASH).toBe(0.2);
  });

  it("washColor lays any interpolated colour over footage at 20%", () => {
    expect(washColor("red")).toBe(
      "color-mix(in oklch, red 20%, transparent)",
    );
    expect(
      washColor("color-mix(in oklch, #e8a020, #b7c25a 50%)"),
    ).toBe(
      "color-mix(in oklch, color-mix(in oklch, #e8a020, #b7c25a 50%) 20%, transparent)",
    );
  });

  it("TimeFront builds BOTH layer paints through washColor", () => {
    const src = readFileSync(
      join(process.cwd(), "components", "TimeFront.tsx"),
      "utf8",
    );
    expect(src).toContain("washColor(gradeBg)");
    expect(src).toContain("washColor(gradeGlow)");
    // The old bug: backgroundColor built straight from the interpolation.
    expect(src).not.toMatch(
      /backgroundColor: `color-mix\(in oklch, var\(--grade-from-bg/,
    );
    expect(src).not.toContain("GRADE_ALPHA_WASH}</span>");
  });
});
