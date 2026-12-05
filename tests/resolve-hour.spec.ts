import { describe, expect, it } from "vitest";
import {
  FINDER_ACTS,
  FINDER_QUESTIONS,
  FINDER_SCORES,
  pickWinner,
  resolveHour,
} from "@/lib/site-data";

const Q1 = FINDER_QUESTIONS[0].options;
const Q2 = FINDER_QUESTIONS[1].options;
const Q3 = FINDER_QUESTIONS[2].options;

describe("resolveHour — all 27 answer combinations", () => {
  it("every combination resolves to a valid act + hour", () => {
    for (const a1 of Q1) {
      for (const a2 of Q2) {
        for (const a3 of Q3) {
          const { act, hour } = resolveHour([a1, a2, a3]);
          expect(FINDER_ACTS).toContain(act);
          expect(["00:15", "01:00", "04:00", "08:00"]).toContain(hour);
        }
      }
    }
  });
  it("unanimous answers land on their own hour", () => {
    expect(resolveHour(["Morning", "Wake me up", "A few hours"])).toEqual({
      act: "FRUITY",
      hour: "00:15",
    });
    expect(resolveHour(["Night", "Leave a trace", "Into tomorrow"])).toEqual({
      act: "AMBER",
      hour: "08:00",
    });
    expect(resolveHour(["Afternoon", "Stay close", "All day"])).toEqual({
      act: "WOODY",
      hour: "04:00",
    });
  });
  it("mixed answers follow the 3/2/1/0 scores", () => {
    // Morning [3,2,1,0] + Wake [3,2,1,0] + Tomorrow [0,1,2,3] = [6,5,4,3]
    expect(resolveHour(["Morning", "Wake me up", "Into tomorrow"]).act).toBe("FRUITY");
    // Night [0,1,2,3] + Stay [0,3,2,1] + Few [3,2,1,0] = [3,6,5,4]
    expect(resolveHour(["Night", "Stay close", "A few hours"]).act).toBe("FLORAL");
  });
  it("real ties resolve to the highest act index", () => {
    const ties: [string, string, string][] = [];
    for (const a1 of Q1) {
      for (const a2 of Q2) {
        for (const a3 of Q3) {
          const total: [number, number, number, number] = [0, 0, 0, 0];
          for (const a of [a1, a2, a3]) {
            const s = FINDER_SCORES[a];
            for (let i = 0; i < 4; i++) total[i] += s[i];
          }
          const top = Math.max(...total);
          if (total.filter((v) => v === top).length > 1) ties.push([a1, a2, a3]);
        }
      }
    }
    expect(ties.length).toBeGreaterThanOrEqual(4);
    for (const combo of ties) {
      const { act } = resolveHour(combo);
      // highest-index act among the tied ones
      const total: [number, number, number, number] = [0, 0, 0, 0];
      for (const a of combo) {
        const s = FINDER_SCORES[a];
        for (let i = 0; i < 4; i++) total[i] += s[i];
      }
      const top = Math.max(...total);
      const highestTied = Math.max(...total.map((v, i) => (v === top ? i : -1)));
      expect(FINDER_ACTS.indexOf(act)).toBe(highestTied);
    }
  });
  it("unknown answers throw instead of silently scoring", () => {
    expect(() => resolveHour(["Morning", "Wake me up", "Forever"])).toThrow(/Unknown finder answer/);
  });
});

describe("pickWinner — synthetic ties", () => {
  it("all-equal scores pick the highest index (AMBER)", () => {
    expect(pickWinner([5, 5, 5, 5])).toBe("AMBER");
  });
  it("a two-way tie at the top picks the higher index", () => {
    expect(pickWinner([3, 3, 1, 0])).toBe("FLORAL");
    expect(pickWinner([0, 2, 2, 1])).toBe("WOODY");
  });
  it("lowest-index tie-break is honoured when configured", () => {
    expect(pickWinner([3, 3, 1, 0], "lowest-index")).toBe("FRUITY");
  });
});
