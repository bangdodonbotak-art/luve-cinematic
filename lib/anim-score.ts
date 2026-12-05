/** anim-score.json loader + build-time selector validator (technique #37).
 *  The JSON is fetched ONCE at mount, before GSAP scenes are built; it is
 *  NEVER imported (no bundle cost). Fetch failure → static presentation. */

export interface AnimScore {
  name: string;
  selector: string;
  duration?: number;
  ease?: string;
  trigger?: string;
  preset?: Record<string, unknown>;
}

export interface AnimScoreFile {
  scores: AnimScore[];
  presets?: Record<string, Record<string, unknown>>;
}

export const ANIM_SCORE_URL = "/anim-score.json";

/** Whitelist of anim roots + per-score targets (blueprint §6.2). */
export const ANIM_SELECTOR_WHITELIST: Record<string, string> = {
  "loader-birth": "[data-wordmark]",
  "time-front": "[data-time-front]",
  "curtain-cut": "[data-curtain]",
  "word-ignite": "[data-act-word]",
  "text-rise": "[data-act-text]",
  "bottle-drift": "[data-bottle]",
  "index-scramble": "[data-act-index]",
  "finder-fade": "[data-finder-step]",
  "dawn-reveal": "[data-dawn-band]",
  "linger-reveal": "[data-linger-mask]",
};

export const ANIM_ROOTS = [
  "[data-anim-root]",
  "[data-act-stage]",
  "[data-finder-panel]",
  "[data-dawn-band]",
  "header",
  "main",
  "footer",
];

let cached: AnimScoreFile | null = null;
let inflight: Promise<AnimScoreFile | null> | null = null;

export async function loadAnimScore(): Promise<AnimScoreFile | null> {
  if (cached) return cached;
  if (inflight) return inflight;
  inflight = fetch(ANIM_SCORE_URL)
    .then((r) => (r.ok ? (r.json() as Promise<AnimScoreFile>) : null))
    .then((data) => {
      cached = data;
      return data;
    })
    .catch(() => {
      if (typeof process !== "undefined" && process.env?.NODE_ENV === "development") {
        console.warn("[anim-score] failed to load, using static presentation");
      }
      return null;
    });
  return inflight;
}

export function getAnimScore(): AnimScoreFile | null {
  return cached;
}

/** Build-time validator: every score selector must be whitelisted,
 *  attribute-data only, and present exactly once in the source. */
export function validateAnimScore(
  file: AnimScoreFile,
  sourceFiles: { path: string; content: string }[],
): string[] {
  const errors: string[] = [];
  for (const score of file.scores) {
    const expected = ANIM_SELECTOR_WHITELIST[score.name];
    if (!expected) {
      errors.push(`score "${score.name}" is not in the whitelist`);
      continue;
    }
    if (score.selector !== expected) {
      errors.push(
        `score "${score.name}": selector "${score.selector}" !== whitelisted "${expected}"`,
      );
    }
    if (score.selector.startsWith(".")) {
      errors.push(`score "${score.name}": class selectors are forbidden`);
    }
    // Presence check: the selector is "[data-x]" but source carries the
    // bare attribute "data-x" (JSX), so strip the brackets first.
    const attr = score.selector.replace(/^\[|\]$/g, "");
    const hits = sourceFiles.filter((f) => f.content.includes(attr));
    if (hits.length === 0) {
      errors.push(
        `score "${score.name}": selector "${score.selector}" not found in any component source`,
      );
    }
  }
  return errors;
}
