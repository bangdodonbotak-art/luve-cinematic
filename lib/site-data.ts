// Single source of truth — LUVE v5 "One Room. Eight Hours of Light."
// Product = SAMPLE. No prices anywhere. "50 ml" only in hero + hour.
// Final CTA is WhatsApp only. Domain luve.my.id stays on the old site.

export const WA_URL = "https://wa.me/6281314565000";
export const WA_TEXT =
  "Hi LUVE — I'd like to ask about the sample.";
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

export type ChapterLayout = "split-left" | "full-left" | "split-right" | "full-right" | "center";

export interface Chapter {
  id: string;
  time: string;
  title: string;
  kicker: string;
  line: string;
  body: string;
  video: string;
  poster: string;
  layout: ChapterLayout;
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
    line: "One spray. The night begins.",
    body: "Satu semprotan, dan malam berubah milikmu. Bergamot and pink pepper menyala dalam gelap — awal yang berani sebelum dunia tidur.",
    video: "/film/luve_video_03.mp4",
    poster: "/posters/luve_video_03.jpg",
    layout: "split-left",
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
    line: "Sweet, low, and unhurried.",
    body: "Pear dan blackcurrant muncul dalam cahaya buah. Manis yang tidak berteriak — hanya tinggal, dan menunggu.",
    video: "/film/luve_video_landscape_004.mp4",
    poster: "/posters/luve_video_landscape_004.jpg",
    layout: "full-left",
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
    line: "White flowers at midnight.",
    body: "Jasmine dan mawar membuka di jam paling dingin. Bunga putih di tengah malam: tenang, intim, tidak terburu-buru.",
    video: "/film/luve_video_02.mp4",
    poster: "/posters/luve_video_02.jpg",
    layout: "split-right",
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
    line: "The city, before dawn.",
    body: "Kota masih basah, lampu jalan belum padam. Sandalwood dan cedarwood — kayu yang menenangkan, tepat sebelum fajar pecah.",
    video: "/film/luve_video_landscape_001.mp4",
    poster: "/posters/luve_video_landscape_001.jpg",
    layout: "full-right",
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
    body: "Delapan jam kemudian — matahari naik, wanginya masih di sini. Amber, vanilla, white musk: yang tersisa di kulit saat pagi datang.",
    video: "/film/luve_video_landscape_002.mp4",
    poster: "/posters/luve_video_landscape_002.jpg",
    layout: "center",
    bg: "#F3EEE3",
    veil:
      "linear-gradient(to top, rgba(243,238,227,0.72), rgba(243,238,227,0.18) 60%, rgba(243,238,227,0.10))",
    tint: "rgba(154,116,20,0.06)",
    glow: "rgba(245,215,145,0.34)",
    glowPos: "50% 16%",
    dark: false,
  },
];

export interface NoteGroup {
  id: "top" | "heart" | "base";
  name: string;
  when: string;
  frame: string;
  frameAlt: string;
  tint: string;
  notes: string[];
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
    notes: ["Bergamot", "Mandarin", "Pear", "Blackcurrant", "Pink Pepper"],
    blurb:
      "The opening — bright, green, a little loud. Gone in fifteen minutes, remembered all day.",
  },
  {
    id: "heart",
    name: "HEART",
    when: "01:00 — the middle of the night",
    frame: "/frames/heart-white-flower.webp",
    frameAlt: "Heart notes — white jasmine in warm light",
    tint: "#F1E3DE",
    notes: ["Jasmine", "Rose", "Orange Blossom", "Ylang-Ylang", "Fig Leaf"],
    blurb:
      "The middle — the part that walks into the room a second before you do. Floral, open, unhurried.",
  },
  {
    id: "base",
    name: "BASE",
    when: "04:00 — until the morning",
    frame: "/frames/base-02.webp",
    frameAlt: "Base notes — a hand dusted in gold",
    tint: "#EADFC8",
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
    blurb:
      "The staying power — wood, amber, musk. This is what is left on the pillow at 08:00.",
  },
];

export interface Hour {
  id: string;
  name: string;
  time: string;
  line: string;
  notes: string;
  /** Section background for this hour. */
  bg: string;
  /** Radial glow behind the (always dark) bottle panel. */
  glow: string;
  dark: boolean;
}

export const HOURS: Hour[] = [
  {
    id: "midnight",
    name: "Midnight",
    time: "00:00",
    line: "Spray before the world sleeps. By morning, it's yours.",
    notes: "Top + heart lead the night — bergamot, jasmine, rose.",
    bg: "#12161D",
    glow: "rgba(80,120,170,0.55)",
    dark: true,
  },
  {
    id: "predawn",
    name: "Pre-dawn",
    time: "04:00",
    line: "Spray while the city is still dark. Dawn will catch up with you.",
    notes: "Heart + base carry the cold hours — rose, sandalwood, cedarwood.",
    bg: "#241A10",
    glow: "rgba(201,138,27,0.55)",
    dark: true,
  },
  {
    id: "morning",
    name: "Morning",
    time: "07:00",
    line: "Spray as the sun comes up. Eight hours start now.",
    notes: "Base + amber hold the morning — amber, vanilla, white musk.",
    bg: "#EFE7D3",
    glow: "rgba(240,220,170,0.55)",
    dark: false,
  },
];
