// Single source of truth — LUVE v5 "One Room. Eight Hours of Light."
// Full $100k pass (6 Des 2026): one house voice (English throughout),
// locked-shot films, tasting notes, a real quiz, worn timeline, sample,
// House of LUVE. Product = SAMPLE (concept). No prices anywhere.
// "50 ml" only in hero + hour. Final CTA is WhatsApp only.
// Domain luve.my.id stays on the old site.
// Dony made everything here himself: the films, the photos, the notes,
// the name, the logo. The product is a concept — the copy is concept copy.

export const WA_URL = "https://wa.me/6281314565000";
export const WA_TEXT = "Hi LUVE — I'd like to ask about the sample.";
export const WA_NUMBER = "+62 813-1456-5000";

export const HERO = {
  bottle: "/assets-source/bottle-studio.jpg",
  eyebrow: "LUVE Eau de Parfum — 50 ml",
  line1: "One spray",
  line2: "at midnight.",
  sub: "Eight hours later, it's still there.",
  time: "00:00",
  timeLabel: "The Spray",
  scrollCue: "Scroll — the light moves",
};

/** Distinct art direction per chapter (v3.1: no two sections share a frame). */
export type ChapterArt =
  | "macro" // 00:00 — bottle macro, full-bleed, stacked type
  | "vertical" // 00:15 — still life, vertical headline column
  | "ghost" // 01:00 — giant ghost "01:00" as the background
  | "split-line" // 04:00 — face, a line splitting the image
  | "sunrise"; // 08:00 — full-bleed sunrise, the biggest moment

export interface ChapterFilm {
  desktop: string;
  mobile: string;
  desktop480: string;
  mobile480: string;
}

export interface ChapterPoster {
  desktop: string;
  mobile: string;
}

export interface Chapter {
  id: string;
  time: string;
  title: string;
  kicker: string;
  line: string;
  body: string;
  film: ChapterFilm;
  poster: ChapterPoster;
  art: ChapterArt;
  /** Section background — the light ramp: dark → amber → cream. */
  bg: string;
  /** Veil gradient over the film (keeps text ≥4.5:1). */
  veil: string;
  /** Warm/cool tint wash over the film — one light direction, changing temperature. */
  tint: string;
  /** Radial "sun" glow over the film — this chapter's light, low opacity. */
  glow: string;
  /** Position of the sun glow (CSS radial-gradient position). */
  glowPos: string;
  dark: boolean;
}

export const CHAPTERS: Chapter[] = [
  {
    id: "ch-0000",
    time: "00:00",
    title: "The Spray",
    kicker: "Chapter 01 — 00:00",
    line: "One spray, and the room turns.",
    body: "Bergamot cracks open on the skin at midnight — green, cold, a little electric. Pink pepper follows a breath later, and the dark stops feeling empty.",
    film: {
      desktop: "/film/ch-0000-desktop.mp4",
      mobile: "/film/ch-0000-mobile.mp4",
      desktop480: "/film/ch-0000-desktop-480p.mp4",
      mobile480: "/film/ch-0000-mobile-480p.mp4",
    },
    poster: {
      desktop: "/posters/ch-0000-desktop.jpg",
      mobile: "/posters/ch-0000-mobile.jpg",
    },
    art: "macro",
    bg: "#0D0B09",
    veil:
      "linear-gradient(to top, rgba(13,11,9,0.88), rgba(13,11,9,0.30) 55%, rgba(13,11,9,0.18))",
    tint: "rgba(201,138,27,0.05)",
    glow: "rgba(201,138,27,0.30)",
    glowPos: "62% 30%",
    dark: true,
  },
  {
    id: "ch-0015",
    time: "00:15",
    title: "Fruity",
    kicker: "Chapter 02 — 00:15",
    line: "Pear on the skin, blackcurrant in the air.",
    body: "The fruit arrives fifteen minutes in, quiet and low. It does not ask for attention — it stays on the collar and waits for someone to lean closer.",
    film: {
      desktop: "/film/ch-0015-desktop.mp4",
      mobile: "/film/ch-0015-mobile.mp4",
      desktop480: "/film/ch-0015-desktop-480p.mp4",
      mobile480: "/film/ch-0015-mobile-480p.mp4",
    },
    poster: {
      desktop: "/posters/ch-0015-desktop.jpg",
      mobile: "/posters/ch-0015-mobile.jpg",
    },
    art: "vertical",
    bg: "#0F120F",
    veil:
      "linear-gradient(to top, rgba(15,18,15,0.88), rgba(15,18,15,0.30) 55%, rgba(15,18,15,0.20))",
    tint: "rgba(96,128,72,0.06)",
    glow: "rgba(150,175,95,0.26)",
    glowPos: "28% 26%",
    dark: true,
  },
  {
    id: "ch-0100",
    time: "01:00",
    title: "Floral",
    kicker: "Chapter 03 — 01:00",
    line: "Jasmine opens after dark.",
    body: "At one in the morning the white flowers come out — jasmine first, cold and open, then rose underneath it. This is the hour the scent stops sitting on the skin and starts moving through the room.",
    film: {
      desktop: "/film/ch-0100-desktop.mp4",
      mobile: "/film/ch-0100-mobile.mp4",
      desktop480: "/film/ch-0100-desktop-480p.mp4",
      mobile480: "/film/ch-0100-mobile-480p.mp4",
    },
    poster: {
      desktop: "/posters/ch-0100-desktop.jpg",
      mobile: "/posters/ch-0100-mobile.jpg",
    },
    art: "ghost",
    bg: "#0C1220",
    veil:
      "linear-gradient(to top, rgba(12,18,32,0.88), rgba(12,18,32,0.30) 55%, rgba(12,18,32,0.20))",
    tint: "rgba(70,100,160,0.09)",
    glow: "rgba(95,125,195,0.32)",
    glowPos: "68% 28%",
    dark: true,
  },
  {
    id: "ch-0400",
    time: "04:00",
    title: "Woody",
    kicker: "Chapter 04 — 04:00",
    line: "The city is still wet. The wood is warm.",
    body: "Sandalwood arrives before dawn, low and dry, over streets the rain has just left. Cedarwood steadies it. Four in the morning smells like a room you do not want to leave.",
    film: {
      desktop: "/film/ch-0400-desktop.mp4",
      mobile: "/film/ch-0400-mobile.mp4",
      desktop480: "/film/ch-0400-desktop-480p.mp4",
      mobile480: "/film/ch-0400-mobile-480p.mp4",
    },
    poster: {
      desktop: "/posters/ch-0400-desktop.jpg",
      mobile: "/posters/ch-0400-mobile.jpg",
    },
    art: "split-line",
    bg: "#1A130A",
    veil:
      "linear-gradient(to top, rgba(26,19,10,0.88), rgba(26,19,10,0.32) 55%, rgba(26,19,10,0.22))",
    tint: "rgba(201,138,27,0.11)",
    glow: "rgba(225,145,45,0.36)",
    glowPos: "26% 24%",
    dark: true,
  },
  {
    id: "ch-0800",
    time: "08:00",
    title: "Amber & Musk",
    kicker: "Chapter 05 — 08:00",
    line: "Morning comes. It stays.",
    body: "Eight hours later the sun is up and the amber is still there — vanilla soft on the wrist, white musk on the pillow. The night is over. The scent is not.",
    film: {
      desktop: "/film/ch-0800-desktop.mp4",
      mobile: "/film/ch-0800-mobile.mp4",
      desktop480: "/film/ch-0800-desktop-480p.mp4",
      mobile480: "/film/ch-0800-mobile-480p.mp4",
    },
    poster: {
      desktop: "/posters/ch-0800-desktop.jpg",
      mobile: "/posters/ch-0800-mobile.jpg",
    },
    art: "sunrise",
    bg: "#F3EEE3",
    veil:
      "linear-gradient(to top, rgba(243,238,227,0.72), rgba(243,238,227,0.18) 60%, rgba(243,238,227,0.10))",
    tint: "rgba(154,116,20,0.06)",
    glow: "rgba(245,215,145,0.34)",
    glowPos: "50% 16%",
    dark: false,
  },
];

export interface Note {
  name: string;
  /** One line of character: what it smells like, what it does, when it arrives. */
  character: string;
  when: string;
}

export interface NoteGroup {
  id: "top" | "heart" | "base";
  name: string;
  when: string;
  frame: string;
  frameAlt: string;
  tint: string;
  notes: Note[];
  blurb: string;
}

export const NOTE_GROUPS: NoteGroup[] = [
  {
    id: "top",
    name: "TOP",
    when: "00:00 — the first fifteen minutes",
    frame: "/frames/top-002.webp",
    frameAlt: "Top notes — green bergamot with water drops",
    tint: "#EFE9D8",
    notes: [
      { name: "Bergamot", character: "Green peel, cracked open — the cold spark that starts the night.", when: "00:00" },
      { name: "Mandarin", character: "Sweet rind, softer than bergamot — the first warm note.", when: "00:02" },
      { name: "Pear", character: "Wet fruit on the skin — quiet, low, it waits.", when: "00:05" },
      { name: "Blackcurrant", character: "Dark berries in the air — the sweet the night remembers.", when: "00:08" },
      { name: "Pink Pepper", character: "A dry spark — heat without warmth, gone in minutes.", when: "00:10" },
    ],
    blurb:
      "The opening. Bright, green, a little loud — gone in fifteen minutes, remembered all day.",
  },
  {
    id: "heart",
    name: "HEART",
    when: "01:00 — the middle of the night",
    frame: "/frames/heart-white-flower.webp",
    frameAlt: "Heart notes — white jasmine in warm light",
    tint: "#F1E3DE",
    notes: [
      { name: "Jasmine", character: "The cold white flower that opens after dark — the reason the scent feels close, not loud.", when: "01:00" },
      { name: "Rose", character: "Not a garden rose. A dark one, underneath the jasmine, holding it up.", when: "01:15" },
      { name: "Orange Blossom", character: "White petals with a green edge — the clean line through the middle.", when: "01:30" },
      { name: "Ylang-Ylang", character: "Creamy, almost too much — the flower that makes the night feel expensive.", when: "02:00" },
      { name: "Fig Leaf", character: "Green and a little bitter — the leaf that keeps the flowers from going sweet.", when: "02:30" },
    ],
    blurb:
      "The middle. The part that walks into the room a second before you do.",
  },
  {
    id: "base",
    name: "BASE",
    when: "04:00 — until the morning",
    frame: "/frames/base-02.webp",
    frameAlt: "Base notes — a hand dusted in gold",
    tint: "#EADFC8",
    notes: [
      { name: "Sandalwood", character: "Dry wood, warm from the skin — the floor the morning stands on.", when: "04:00" },
      { name: "Cedarwood", character: "Pencil shavings and cold air — the structure under the amber.", when: "04:30" },
      { name: "Cashmere Wood", character: "Soft, blurred wood — it rounds every edge.", when: "05:00" },
      { name: "Vetiver", character: "Smoked grass, roots — the dark under the gold.", when: "05:30" },
      { name: "Amber", character: "Warm resin, slow as honey — the glow that does not fade.", when: "06:00" },
      { name: "Vanilla", character: "Not sweet. Warm — the skin of the scent.", when: "07:00" },
      { name: "Tonka Bean", character: "Almond and hay — the last sweet note, barely there.", when: "07:30" },
      { name: "White Musk", character: "Clean skin, eight hours later — the ghost that stays on the pillow.", when: "08:00" },
    ],
    blurb:
      "The staying power. Wood, amber, musk — what is left on the pillow at 08:00.",
  },
];

/** The worn timeline — the proof of the eight-hour promise, as concept copy. */
export interface WornBeat {
  time: string;
  title: string;
  body: string;
  object: string;
}

export const WORN_TIMELINE: WornBeat[] = [
  {
    time: "00:00",
    title: "The spray",
    body: "One spray on the collar. Bergamot cracks open, cold and green, and the night starts.",
    object: "Collar",
  },
  {
    time: "01:00",
    title: "The heart opens",
    body: "Jasmine comes out on the wrist. The scent stops sitting on the skin and starts moving through the room.",
    object: "Wrist",
  },
  {
    time: "04:00",
    title: "The base arrives",
    body: "Sandalwood settles on the pillow. The fruit is gone; the wood stays, low and dry.",
    object: "Pillow",
  },
  {
    time: "08:00",
    title: "What's left",
    body: "Amber and white musk on the skin. The sun is up. Eight hours later, it is still there.",
    object: "Skin",
  },
];

/** Find your hour — a real 3-question quiz. Each option votes for one hour;
 *  the result is the hour with the most votes (ties break toward Q1). */
export type HourId = "midnight" | "predawn" | "morning";

export interface QuizOption {
  label: string;
  hour: HourId;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: QuizOption[];
}

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: "when",
    question: "When do you wear it?",
    options: [
      { label: "Before midnight", hour: "midnight" },
      { label: "While the city sleeps", hour: "predawn" },
      { label: "At sunrise", hour: "morning" },
    ],
  },
  {
    id: "where",
    question: "Skin or clothes?",
    options: [
      { label: "On the skin — I want it close", hour: "midnight" },
      { label: "On the collar — I want it to travel", hour: "predawn" },
      { label: "On both — I want it everywhere", hour: "morning" },
    ],
  },
  {
    id: "remembered",
    question: "What do you want to be remembered for?",
    options: [
      { label: "The first five minutes", hour: "midnight" },
      { label: "The middle of the night", hour: "predawn" },
      { label: "The morning after", hour: "morning" },
    ],
  },
];

export interface HourResult {
  id: HourId;
  name: string;
  time: string;
  verdict: string;
  line: string;
  leads: string;
  /** Section background for this hour. */
  bg: string;
  /** Radial glow behind the (always dark) bottle panel. */
  glow: string;
  dark: boolean;
  waText: string;
}

export const QUIZ_RESULTS: Record<HourId, HourResult> = {
  midnight: {
    id: "midnight",
    name: "Midnight",
    time: "00:00",
    verdict: "You're a Midnight sprayer.",
    line: "Spray before the world sleeps. By morning, it's yours.",
    leads: "Bergamot, jasmine, rose lead your night.",
    bg: "#12161D",
    glow: "rgba(80,120,170,0.55)",
    dark: true,
    waText: "Hi LUVE — I'm a Midnight sprayer. I'd like to ask about the sample.",
  },
  predawn: {
    id: "predawn",
    name: "Pre-dawn",
    time: "04:00",
    verdict: "You're a Pre-dawn sprayer.",
    line: "Spray while the city is still dark. Dawn will catch up with you.",
    leads: "Rose, sandalwood, cedarwood carry your cold hours.",
    bg: "#241A10",
    glow: "rgba(201,138,27,0.55)",
    dark: true,
    waText: "Hi LUVE — I'm a Pre-dawn sprayer. I'd like to ask about the sample.",
  },
  morning: {
    id: "morning",
    name: "Morning",
    time: "08:00",
    verdict: "You're a Morning sprayer.",
    line: "Spray as the sun comes up. Eight hours start now.",
    leads: "Amber, vanilla, white musk hold your morning.",
    bg: "#EFE7D3",
    glow: "rgba(240,220,170,0.55)",
    dark: false,
    waText: "Hi LUVE — I'm a Morning sprayer. I'd like to ask about the sample.",
  },
};

/** The sample — concept copy. What it is, and what happens after you message. */
export const SAMPLE = {
  eyebrow: "The sample — before the bottle",
  title: "Wear it first. Decide later.",
  body: "A 2 ml glass spray — enough for three nights. One at midnight, one at dawn, one in the morning. Message us your hour on WhatsApp and the sample comes with a card that tells you when to spray it.",
  steps: [
    { n: "01", title: "Message your hour", body: "Tap WhatsApp and tell us when you spray — midnight, pre-dawn, or morning." },
    { n: "02", title: "The sample arrives", body: "A 2 ml spray in a small box, with a card for your hour." },
    { n: "03", title: "Wear it midnight to morning", body: "One spray, eight hours. Then decide if it is yours." },
  ],
};

/** House of LUVE — one paragraph, concept-honest. No fake heritage. */
export const HOUSE = {
  eyebrow: "House of LUVE",
  title: "Made by one person, in one room.",
  body: "There is no factory behind this bottle. One person made everything you see here — the films, the photographs, the notes, the name, the logo — in one room, over eight hours of light. LUVE is a concept: a perfume that does not exist yet, made the way a real one should be made. Slowly, by hand, and only once the scent earns it. This page is the first room it lives in.",
};
