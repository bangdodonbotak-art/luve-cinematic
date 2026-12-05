import { ACTS } from "./film";

/**
 * Single source of truth for SITE data (copy, WA, finder mapping, llms
 * source). Film data lives in lib/film.ts; this file imports film.ts
 * one-way — never the reverse. Price = DOES NOT EXIST (sample product).
 */

// ── Gate flag: NEEDS-CONFIRMATION #1 (8-hour claim data) ──────────────
// Default false → the FALLBACK copy ("Eight hours in ninety seconds")
// ships everywhere. Set true only when 8-hour wear data exists.
export const HAS_EIGHT_HOUR_DATA = false;

export const WA_NUMBER = "6281314565000";
export const WA_LINK_BASE = "https://wa.me/6281314565000";
export const WA_DEFAULT_TEXT = "Hi LUVE — I'd like to ask about the sample.";

export const HERO_LINE = HAS_EIGHT_HOUR_DATA
  ? "Eight hours on your skin. One moment in theirs."
  : "Eight hours in ninety seconds. One moment in theirs.";
export const HERO_EPITAPH_ACT0 = HAS_EIGHT_HOUR_DATA
  ? "Eight hours."
  : "Ninety seconds.";

export const SITE_TITLE = HAS_EIGHT_HOUR_DATA
  ? "LUVE Eau de Parfum — Eight Hours on Your Skin, One Spray"
  : "LUVE Eau de Parfum — Eight Hours in 90 Seconds, One Spray";
export const SITE_DESCRIPTION = HAS_EIGHT_HOUR_DATA
  ? "LUVE Eau de Parfum: one spray, eight hours on your skin. Six acts — fruity, floral, woody, amber and musk — in real footage. Ask about the sample on WhatsApp."
  : "LUVE Eau de Parfum: one spray, eight hours in ninety seconds. Six acts — fruity, floral, woody, amber and musk — in footage. Ask about the sample on WhatsApp.";
export const JSON_LD_DESCRIPTION = HAS_EIGHT_HOUR_DATA
  ? "One spray, eight hours on your skin. A six-act cinematic film — fruity, floral, woody, amber and musk — in real footage."
  : "One spray, eight hours in ninety seconds. A six-act cinematic film — fruity, floral, woody, amber and musk — in footage.";

export const FOOTER_LINE = HAS_EIGHT_HOUR_DATA
  ? "LUVE — Eight hours on your skin. One moment in theirs."
  : "LUVE — Eight hours in ninety seconds. One moment in theirs.";

// NEEDS-CONFIRMATION #2 / #3 — unanswered: keep null/false, render nothing.
export const advisorHours: string | null = null;
export const labelPersonalisation: boolean = false;

// ── S2 Notes, in Three Movements ───────────────────────────────────────
export interface NotesMovement {
  id: "top" | "heart" | "base";
  number: string;
  name: string;
  frame: string;
  frameAlt: string;
  prose: string;
  chips: [string, string, string];
  notes: string[];
}

export const NOTES_MOVEMENTS: NotesMovement[] = [
  {
    id: "top",
    number: "01",
    name: "TOP",
    frame: "/frames/top-002.webp",
    frameAlt: "Green leaves in soft light — the Fruity act",
    prose:
      "It opens with light — bergamot, mandarin, pear, blackcurrant, pink pepper. The first fifteen minutes are all light.",
    chips: ["Top", "Bright", "00:15"],
    notes: ["Bergamot", "Mandarin", "Pear", "Blackcurrant", "Pink Pepper"],
  },
  {
    id: "heart",
    number: "02",
    name: "HEART",
    frame: "/frames/heart-004.webp",
    frameAlt: "Lime slice close-up with water drops — the Floral act",
    prose:
      "The heart reveals itself slowly — jasmine, rose, orange blossom, ylang-ylang, fig leaf. Then it blooms.",
    chips: ["Heart", "Full", "01:00"],
    notes: ["Jasmine", "Rose", "Orange Blossom", "Ylang-Ylang", "Fig Leaf"],
  },
  {
    id: "base",
    number: "03",
    name: "BASE",
    frame: "/frames/base-02.webp",
    frameAlt: "Hand with gold sparkles under stage light — the Woody act",
    prose:
      "The base grounds it — sandalwood, cedarwood, cashmere wood, vetiver, amber, vanilla, tonka bean, white musk. At hour eight, it refuses to leave.",
    chips: ["Base", "Deep", "08:00"],
    notes: [
      "Sandalwood",
      "Cedarwood",
      "Cashmere Wood",
      "Vetiver",
      "Amber",
      "Vanilla",
      "Tonka Bean",
      "White Musk",
    ],
  },
];

// ── S3 Find Your Hour ──────────────────────────────────────────────────
export type FinderAct = "FRUITY" | "FLORAL" | "WOODY" | "AMBER";
export const FINDER_ACTS: FinderAct[] = ["FRUITY", "FLORAL", "WOODY", "AMBER"];
export const FINDER_ACT_INDEX: Record<FinderAct, number> = {
  FRUITY: 0,
  FLORAL: 1,
  WOODY: 2,
  AMBER: 3,
};
export const FINDER_ACT_HOUR: Record<FinderAct, string> = {
  FRUITY: "00:15",
  FLORAL: "01:00",
  WOODY: "04:00",
  AMBER: "08:00",
};
export const FINDER_ACT_NAME: Record<FinderAct, string> = {
  FRUITY: "Fruity",
  FLORAL: "Floral",
  WOODY: "Woody",
  AMBER: "Amber & Musk",
};

export interface FinderQuestion {
  q: string;
  options: string[];
}

/** scores[option] = [F, L, W, A] points (3/2/1/0). */
export const FINDER_QUESTIONS: FinderQuestion[] = [
  {
    q: "When do you wear it?",
    options: ["Morning", "Afternoon", "Night"],
  },
  {
    q: "What do you want it to do?",
    options: ["Wake me up", "Stay close", "Leave a trace"],
  },
  {
    q: "How long should it stay?",
    options: ["A few hours", "All day", "Into tomorrow"],
  },
];

export const FINDER_SCORES: Record<string, [number, number, number, number]> = {
  Morning: [3, 2, 1, 0],
  Afternoon: [0, 2, 3, 1],
  Night: [0, 1, 2, 3],
  "Wake me up": [3, 2, 1, 0],
  "Stay close": [0, 3, 2, 1],
  "Leave a trace": [0, 1, 2, 3],
  "A few hours": [3, 2, 1, 0],
  "All day": [0, 2, 3, 1],
  "Into tomorrow": [0, 1, 2, 3],
};

export const FINDER_TIE_BREAK = "highest-index" as const;
export type TieBreak = "highest-index" | "lowest-index";

/** Highest score wins; ties → highest act index (config-driven). */
export function pickWinner(
  scores: [number, number, number, number],
  tieBreak: TieBreak = FINDER_TIE_BREAK,
): FinderAct {
  let best = 0;
  for (let i = 1; i < 4; i++) {
    if (tieBreak === "highest-index") {
      if (scores[i] >= scores[best]) best = i;
    } else {
      if (scores[i] > scores[best]) best = i;
    }
  }
  return FINDER_ACTS[best];
}

/** Pure: answers [Q1, Q2, Q3] → { act, hour }. 27 combinations tested. */
export function resolveHour(answers: [string, string, string]): {
  act: FinderAct;
  hour: string;
} {
  const total: [number, number, number, number] = [0, 0, 0, 0];
  for (const a of answers) {
    const s = FINDER_SCORES[a];
    if (!s) throw new Error(`Unknown finder answer: ${a}`);
    for (let i = 0; i < 4; i++) total[i] += s[i];
  }
  const act = pickWinner(total);
  return { act, hour: FINDER_ACT_HOUR[act] };
}

export function finderWhatsAppLink(act: FinderAct, hour: string): string {
  const text = `Hi LUVE — my hour is ${hour} (${FINDER_ACT_NAME[act]}). I'd like to ask about the sample.`;
  return `${WA_LINK_BASE}?text=${encodeURIComponent(text)}`;
}

// ── Front-waktu degrade config (§13) ───────────────────────────────────
export const FRONT_FPS_DESKTOP = 60;
export const FRONT_FPS_MOBILE = 30;
export const FRONT_DEGRADE = {
  durationDesktop: 3.6,
  durationMobile: 3.0,
  glowMobile: false,
};

// ── llms.txt source (generated by scripts/generate-llms.mjs) ──────────
export function llmsSource(): string {
  const acts = ACTS.map(
    (a) => `- ${a.time} — ${a.title}: ${a.notes.join(", ")}.`,
  ).join("\n");
  return [
    "# LUVE Eau de Parfum",
    "",
    "> LUVE Eau de Parfum is a sample fragrance. One spray, eight hours in ninety seconds. Ask about the sample on WhatsApp.",
    "",
    "Base URL: https://luve-cinematic.vercel.app/",
    "",
    "## The film",
    "",
    "A six-act cinematic film in real footage. One spray on skin, followed from 00:00 to 08:00.",
    "",
    acts,
    "",
    "## Notes",
    "",
    "Top: Bergamot, Mandarin, Pear, Blackcurrant, Pink Pepper. Heart: Jasmine, Rose, Orange Blossom, Ylang-Ylang, Fig Leaf. Base: Sandalwood, Cedarwood, Cashmere Wood, Vetiver, Amber, Vanilla, Tonka Bean, White Musk.",
    "",
    "## Ask about the sample",
    "",
    `WhatsApp: ${WA_LINK_BASE} (number ${WA_NUMBER}). Message: "${WA_DEFAULT_TEXT}". The product is a sample, not a store. No prices are listed.`,
    "",
  ].join("\n");
}
