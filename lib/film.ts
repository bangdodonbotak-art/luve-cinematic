export type ParticleMode =
  | "spark"
  | "dust"
  | "petal"
  | "ember"
  | "rain"
  | "gold";

export interface BottleKey {
  /** scale of the bottle photo */
  scale: number;
  /** horizontal drift, vw */
  x: number;
  /** vertical drift, vh */
  y: number;
  /** tilt, degrees */
  rot: number;
}

export interface Act {
  id: string;
  /** "00" .. "05" */
  scene: string;
  /** label shown on the timeline, e.g. "00:00" */
  time: string;
  /** minutes on skin at the act's centre */
  minutes: number;
  title: string;
  /** italic ember accent inside the giant word, e.g. "&" */
  titleEm?: string;
  line: string;
  notesLabel: string;
  notes: string[];
  /** desktop video */
  video: string;
  /** mobile video (portrait) */
  videoMobile: string;
  poster: string;
  /** colour wash shown while the act is active */
  wash: string;
  particles: ParticleMode;
  bottle: BottleKey;
  /** object-position for cover-cropped portrait video on desktop */
  objectPosition: string;
}

export const TOTAL_MINUTES = 480; // 8:00 on skin
export const ACT_COUNT = 6;

export const WA_LINK =
  "https://wa.me/6281314565000?text=" +
  encodeURIComponent("Hi LUVE — I'd like to ask about the sample.");

/**
 * Casting verified from actual video frames (30 Nov 2026):
 * - 03 = woman spraying/applying the bottle, then rooftop at sunset (NOT rain).
 * - 001 = woman on the wet night street (the rain-night material).
 * - 002 = bergamot/lime + woman eyes closed in sun through leaves.
 * - 004 = bottle among jasmine/berries/lime/wood/amber, petals falling.
 * - 02 = hand with gold sparkles under stage light.
 * - landscape = bottle still life. potrait = vertical bottle still life.
 * Blueprint act 4's "03 (rain night)" note was a misidentification — act 4
 * uses 001 alone, rain is sold by canvas rain streaks.
 */
export const ACTS: Act[] = [
  {
    id: "spray",
    scene: "00",
    time: "00:00",
    minutes: 0,
    title: "LUVE",
    line: "Eight hours on your skin. One moment in theirs.",
    notesLabel: "Eau de Parfum",
    notes: ["One spray", "Four worlds"],
    video: "/film/luve_video_03.mp4",
    videoMobile: "/film/luve_video_03.mp4",
    poster: "/posters/luve_video_03.jpg",
    wash: "#e8a020",
    particles: "spark",
    bottle: { scale: 0.62, x: 18, y: 7, rot: 0 },
    objectPosition: "50% 28%",
  },
  {
    id: "fruity",
    scene: "01",
    time: "00:15",
    minutes: 15,
    title: "FRUITY",
    line: "The first fifteen minutes are all light.",
    notesLabel: "Top Notes",
    notes: ["Bergamot", "Mandarin", "Pear", "Blackcurrant", "Pink Pepper"],
    video: "/film/luve_video_landscape_002.mp4",
    videoMobile: "/film/luve_video_landscape_002.mp4",
    poster: "/posters/luve_video_landscape_002.jpg",
    wash: "#b7c25a",
    particles: "dust",
    bottle: { scale: 0.86, x: 27, y: 0, rot: -1.5 },
    objectPosition: "50% 50%",
  },
  {
    id: "floral",
    scene: "02",
    time: "01:00",
    minutes: 60,
    title: "FLORAL",
    line: "Then it blooms — soft, white, unafraid.",
    notesLabel: "Heart Notes",
    notes: ["Jasmine", "Rose", "Orange Blossom", "Ylang-Ylang", "Fig Leaf"],
    video: "/film/luve_video_landscape_004.mp4",
    videoMobile: "/film/luve_video_landscape_004.mp4",
    poster: "/posters/luve_video_landscape_004.jpg",
    wash: "#e8c8c0",
    particles: "petal",
    bottle: { scale: 0.92, x: 29, y: -2, rot: 1.5 },
    objectPosition: "50% 50%",
  },
  {
    id: "woody",
    scene: "03",
    time: "04:00",
    minutes: 240,
    title: "WOODY",
    line: "By hour four, it has weight.",
    notesLabel: "Base Notes",
    notes: ["Sandalwood", "Cedarwood", "Cashmere Wood", "Vetiver"],
    video: "/film/luve_video_02.mp4",
    videoMobile: "/film/luve_video_02.mp4",
    poster: "/posters/luve_video_02.jpg",
    wash: "#8a5a22",
    particles: "ember",
    bottle: { scale: 0.8, x: 25, y: 4, rot: 0 },
    objectPosition: "50% 30%",
  },
  {
    id: "amber-musk",
    scene: "04",
    time: "08:00",
    minutes: 480,
    title: "AMBER & MUSK",
    titleEm: "&",
    line: "At hour eight, it refuses to leave.",
    notesLabel: "Base Notes",
    notes: ["Amber", "Vanilla", "Tonka Bean", "White Musk"],
    video: "/film/luve_video_landscape_001.mp4",
    videoMobile: "/film/luve_video_landscape_001.mp4",
    poster: "/posters/luve_video_landscape_001.jpg",
    wash: "#7fb2e5",
    particles: "rain",
    bottle: { scale: 0.98, x: 28, y: 0, rot: -1 },
    objectPosition: "50% 40%",
  },
  {
    id: "bottle",
    scene: "05",
    time: "08:00+",
    minutes: 480,
    title: "Take it with you.",
    line: "A sample, not a store — ask about it on WhatsApp.",
    notesLabel: "LUVE · Eau de Parfum",
    notes: ["One spray", "Four worlds", "Eight hours"],
    video: "/film/luve_video_landscape.mp4",
    videoMobile: "/film/luve_video_potrait.mp4",
    poster: "/posters/luve_video_landscape.jpg",
    wash: "#e8a020",
    particles: "gold",
    bottle: { scale: 1.18, x: 31, y: 0, rot: 0 },
    objectPosition: "50% 50%",
  },
];

/** HH:MM:SS:FF (24 fps) from scroll progress 0..1. Piecewise-linear through
 *  the act times (0:00, 0:15, 1:00, 4:00, 8:00, 8:00+) — the acts are NOT
 *  evenly spaced in time, so a flat 0→480 mapping would lie (FRUITY would
 *  read 02:00 instead of 00:15). At each act centre the code equals that
 *  act's time exactly. */
export function formatTimecode(progress: number): string {
  const p = Math.max(0, Math.min(1, progress));
  const af = p * ACT_COUNT; // 0..6
  let minutes: number;
  if (af <= 0.5) {
    minutes = ACTS[0].minutes;
  } else if (af >= ACT_COUNT - 0.5) {
    minutes = ACTS[ACT_COUNT - 1].minutes;
  } else {
    const pos = af - 0.5; // 0..5
    const i = Math.floor(pos);
    const t = pos - i;
    minutes =
      ACTS[i].minutes + (ACTS[i + 1].minutes - ACTS[i].minutes) * t;
  }
  const totalSeconds = minutes * 60;
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = Math.floor(totalSeconds % 60);
  const f = Math.floor((totalSeconds % 1) * 24);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(h)}:${pad(m)}:${pad(s)}:${pad(f)}`;
}

/** "00:15" style clock label from minutes on skin. */
export function formatClock(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = Math.floor(minutes % 60);
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}
