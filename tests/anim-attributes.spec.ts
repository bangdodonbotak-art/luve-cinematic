import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { ANIM_SELECTOR_WHITELIST, validateAnimScore } from "@/lib/anim-score";

const root = process.cwd();

function walk(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    if (name === "node_modules" || name === ".next") continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (/\.(tsx?|css)$/.test(p)) out.push(p);
  }
  return out;
}

describe("anim-score.json — selector whitelist (§6.2)", () => {
  it("has exactly the 10 whitelisted scores + the signatureTextRise preset", () => {
    const file = JSON.parse(readFileSync(join(root, "public", "anim-score.json"), "utf8"));
    expect(file.scores).toHaveLength(10);
    expect(Object.keys(ANIM_SELECTOR_WHITELIST).sort()).toEqual(
      file.scores.map((s: { name: string }) => s.name).sort(),
    );
    expect(file.presets?.signatureTextRise).toBeDefined();
    expect(file.presets.signatureTextRise.duration).toBe(1.5);
  });
  it("every score selector is whitelisted and present in component source", () => {
    const file = JSON.parse(readFileSync(join(root, "public", "anim-score.json"), "utf8"));
    const sources = walk(join(root, "components"))
      .concat(walk(join(root, "app")))
      .map((p) => ({ path: p, content: readFileSync(p, "utf8") }));
    const errors = validateAnimScore(file, sources);
    expect(errors).toEqual([]);
  });
  it("no class selectors anywhere in the score file", () => {
    const file = JSON.parse(readFileSync(join(root, "public", "anim-score.json"), "utf8"));
    for (const s of file.scores) {
      expect(s.selector.startsWith(".")).toBe(false);
      expect(s.selector.startsWith("[data-")).toBe(true);
    }
  });
});
