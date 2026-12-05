import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { ACTS } from "@/lib/film";
import { FOOTER_LINE } from "@/lib/site-data";

const src = readFileSync(
  join(process.cwd(), "components", "StaticFallback.tsx"),
  "utf8",
);

describe("StaticFallback — reduced-motion editorial stack", () => {
  it("renders all six acts as sections act-0 … act-5", () => {
    // The acts render through ACTS.map — the ids come from lib/film.ts,
    // so assert the mapping + section id pattern, and that every act id
    // exists in the data the component maps over.
    expect(src).toContain("ACTS.map");
    expect(src).toContain("id={`act-${i}`}");
    expect(src).toContain("data-grade={a.id}");
    for (const a of ACTS) {
      expect(a.id.length).toBeGreaterThan(0);
    }
    expect(ACTS).toHaveLength(6);
  });
  it("wears the static grade wash and keeps full content", () => {
    expect(src).toContain("grade-static");
    expect(src).toContain("HERO_LINE");
    expect(src).toContain("a.sceneCopy");
    expect(src).toContain("a.epitaph");
  });
  it("has exactly one heading level for the wordmark — no second <h1>", () => {
    expect(src).not.toMatch(/<h1[\s>]/);
    expect(src).toMatch(/<h2[\s>]/);
  });
  it("links to the finder and carries the footer line + WhatsApp CTA", () => {
    expect(src).toContain('href="#find-your-hour"');
    expect(src).toContain("FOOTER_LINE");
    expect(src).toContain("WA_LINK");
    expect(FOOTER_LINE.length).toBeGreaterThan(0);
  });
  it("shows a poster + bottle cutout per act, no video", () => {
    expect(src).toContain("a.poster");
    expect(src).toContain("/bottle-cutout.webp");
    expect(src).not.toContain("<video");
  });
});
