// generate-frame-crops.mjs — MANUAL-ONLY. Extracts the three S2 frame
// crops from the source footage with ffmpeg. Not run by the build chain;
// run it by hand when the crops need regenerating, then eyeball each one.
//   top-002.webp   ← luve_video_landscape_002.mp4 (TOP movement frame —
//                    limes in soft light, 5s: bright green close-up)
//   heart-004.webp ← luve_video_landscape_004.mp4 (HEART movement frame)
//   base-02.webp   ← luve_video_02.mp4 (BASE movement frame — hand with
//                    gold sparkles under stage light, 5s)
// "02" ≠ "002": 02 is the WOODY stage clip (portrait), 002 is the FRUITY
// leaves/limes clip (landscape). Do not mix them up again.
// Usage: node scripts/generate-frame-crops.mjs
import { execFileSync } from "node:child_process";
import { join } from "node:path";

const root = process.cwd();
const crops = [
  { src: "public/film/luve_video_landscape_002.mp4", seek: "00:00:05", out: "public/frames/top-002.webp" },
  { src: "public/film/luve_video_landscape_004.mp4", seek: "00:00:03", out: "public/frames/heart-004.webp" },
  { src: "public/film/luve_video_02.mp4", seek: "00:00:05", out: "public/frames/base-02.webp" },
];
for (const c of crops) {
  execFileSync(
    "ffmpeg",
    ["-y", "-ss", c.seek, "-i", join(root, c.src), "-frames:v", "1", "-vf", "scale=1280:-1", join(root, c.out)],
    { stdio: "inherit" },
  );
  console.log(`[generate-frame-crops] wrote ${c.out}`);
}
console.log("[generate-frame-crops] done — verify each crop visually before shipping");
