// LUVE v4 — single source of truth. Product = SAMPLE (no price, no size
// in copy except the 50 ml in the hero spec line). Final CTA = WhatsApp only.
export const WA_NUMBER = "6281314565000";
export const WA_URL = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(
  "Hi LUVE — I'd like to ask about the sample.",
)}`;

export type Chapter = {
  id: string;
  time: string; // the hour on skin, counting DOWN as you scroll
  title: string;
  kicker: string;
  line: string; // one big serif line
  body: string;
  video: string;
  poster: string;
  portrait: boolean;
  tint: string; // page tint while this chapter is in view
};

// Display order = REVERSE time: the site opens at 08:00 and scrolls back
// to the first spray at 00:00.
export const CHAPTERS: Chapter[] = [
  {
    id: "amber-musk",
    time: "08:00",
    title: "Amber & Musk",
    kicker: "Chapter 01 — The lingering",
    line: "Eight hours later, it's still there.",
    body: "The day is over. The room is empty. The scent stayed anyway — warm skin, dry amber, white musk. This is the part nobody photographs and everybody remembers.",
    video: "/film/luve_video_landscape_001.mp4",
    poster: "/posters/luve_video_landscape_001.jpg",
    portrait: false,
    tint: "#E9D9B8",
  },
  {
    id: "woody",
    time: "04:00",
    title: "Woody",
    kicker: "Chapter 02 — The afternoon",
    line: "Four hours in, it stops performing.",
    body: "Sandalwood, cedarwood, cashmere wood, vetiver. The loud fruit is gone; what is left is the structure — quiet, dry, certain. Like a room after the guests leave.",
    video: "/film/luve_video_02.mp4",
    poster: "/posters/luve_video_02.jpg",
    portrait: true,
    tint: "#E3D3B3",
  },
  {
    id: "floral",
    time: "01:00",
    title: "Floral",
    kicker: "Chapter 03 — The first hour",
    line: "An hour in, it opens like a window.",
    body: "Jasmine, rose, orange blossom, ylang-ylang, fig leaf. The heart of the day — the part that walks into the room a second before you do.",
    video: "/film/luve_video_landscape_004.mp4",
    poster: "/posters/luve_video_landscape_004.jpg",
    portrait: false,
    tint: "#EFDCC3",
  },
  {
    id: "fruity",
    time: "00:15",
    title: "Fruity",
    kicker: "Chapter 04 — Fifteen minutes",
    line: "Golden. Bright. A little too much.",
    body: "Bergamot, mandarin, pear, blackcurrant, pink pepper. The first fifteen minutes are all light — sun through leaves, eyes closed, too much of a good thing on purpose.",
    video: "/film/luve_video_landscape_002.mp4",
    poster: "/posters/luve_video_landscape_002.jpg",
    portrait: false,
    tint: "#F2E3C0",
  },
  {
    id: "spray",
    time: "00:00",
    title: "The Spray",
    kicker: "Chapter 05 — The beginning",
    line: "It starts with one spray.",
    body: "One spray. Fifty millilitres. Eight hours ahead of you. Everything after this is just the day catching up with the scent.",
    video: "/film/luve_video_03.mp4",
    poster: "/posters/luve_video_03.jpg",
    portrait: true,
    tint: "#F3EEE3",
  },
];

export type NoteGroup = {
  id: string;
  name: string;
  when: string;
  notes: string[];
  frame: string;
  tint: string;
};

export const NOTE_GROUPS: NoteGroup[] = [
  {
    id: "top",
    name: "Top",
    when: "00:00 — 00:15",
    notes: ["Bergamot", "Mandarin", "Pear", "Blackcurrant", "Pink Pepper"],
    frame: "/frames/top-002.webp",
    tint: "#F2E3C0",
  },
  {
    id: "heart",
    name: "Heart",
    when: "00:15 — 04:00",
    notes: ["Jasmine", "Rose", "Orange Blossom", "Ylang-Ylang", "Fig Leaf"],
    frame: "/frames/heart-004.webp",
    tint: "#EFDCC3",
  },
  {
    id: "base",
    name: "Base",
    when: "04:00 — 08:00",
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
    frame: "/frames/base-02.webp",
    tint: "#E9D9B8",
  },
];

export type Hour = {
  id: string;
  name: string;
  time: string;
  line: string;
  notes: string;
};

export const HOURS: Hour[] = [
  {
    id: "morning",
    name: "Morning",
    time: "07:00",
    line: "Spray before the day starts. By lunch, it's yours.",
    notes: "Top + Heart carry the morning.",
  },
  {
    id: "afternoon",
    name: "Afternoon",
    time: "13:00",
    line: "One spray at noon. It meets the evening halfway.",
    notes: "Heart fades into Base around 16:00.",
  },
  {
    id: "night",
    name: "Night",
    time: "19:00",
    line: "Spray at dusk. At midnight, the amber is still talking.",
    notes: "Base does the whole night shift.",
  },
];

export const HERO = {
  bottle: "/assets-source/bottle-studio.jpg",
  bottleCutout: "/bottle-cutout.webp",
  music: "/luve_music.mp3",
};
