// generate-manifest.mjs — writes public/film/manifest.json: 7 film entries
// (6 acts + loader variant) with sha384 of each mp4, from ffprobe metadata.
// Run: node --experimental-strip-types scripts/generate-manifest.mjs
// (or via tsx). Requires ffmpeg/ffprobe on PATH.
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { createReadStream, writeFileSync } from "node:fs";
import { join } from "node:path";
import { ACTS } from "../lib/film.ts";

const root = process.cwd();

async function sha384(file) {
  const h = createHash("sha384");
  for await (const chunk of createReadStream(file)) h.update(chunk);
  return `sha384-${h.digest("base64")}`;
}

function probe(file) {
  const raw = execFileSync(
    "ffprobe",
    ["-v", "quiet", "-print_format", "json", "-show_format", "-show_streams", file],
    { encoding: "utf8" },
  );
  const j = JSON.parse(raw);
  const video = j.streams.find((s) => s.codec_type === "video");
  return {
    duration: Number(j.format.duration),
    width: video?.width ?? null,
    height: video?.height ?? null,
    codec: video?.codec_name ?? null,
  };
}

const entries = [];
for (let i = 0; i < ACTS.length; i++) {
  const act = ACTS[i];
  const rel = act.video.replace(/^\//, "");
  const abs = join(root, "public", rel);
  const meta = probe(abs);
  entries.push({
    act: i,
    id: act.id,
    slug: act.slug,
    time: act.time,
    file: act.video,
    poster: act.poster,
    sha384: await sha384(abs),
    ...meta,
  });
}
// Loader variant: Act 5 poster pinned at loader mount (same file, listed
// so the loader's pinned variant is covered by the manifest).
const act5 = entries.find((e) => e.act === 5);
entries.push({ ...act5, "act-variant": "loader", file: act5.file });

writeFileSync(join(root, "public", "film", "manifest.json"), JSON.stringify({ version: 1, entries }, null, 2), "utf8");
console.log(`[generate-manifest] wrote ${entries.length} entries → public/film/manifest.json`);
