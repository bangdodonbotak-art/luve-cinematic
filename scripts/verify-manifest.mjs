// verify-manifest.mjs — checks public/film/manifest.json: 7 entries,
// sha384 of each file matches disk, act-variant present iff act === 5,
// and the 3 S2 frame crops exist in public/frames/.
import { createHash } from "node:crypto";
import { createReadStream, existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const manifestPath = join(root, "public", "film", "manifest.json");
let fail = 0;
const bad = (msg) => {
  console.error(`[verify-manifest] FAIL — ${msg}`);
  fail++;
};

if (!existsSync(manifestPath)) {
  bad("public/film/manifest.json missing — run scripts/generate-manifest.mjs");
  process.exit(1);
}
const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
if (!Array.isArray(manifest.entries) || manifest.entries.length !== 7) {
  bad(`expected 7 entries, got ${manifest.entries?.length ?? 0}`);
}
async function sha384(file) {
  const h = createHash("sha384");
  for await (const chunk of createReadStream(file)) h.update(chunk);
  return `sha384-${h.digest("base64")}`;
}
let loaderVariants = 0;
for (const e of manifest.entries ?? []) {
  const abs = join(root, "public", e.file.replace(/^\//, ""));
  if (!existsSync(abs)) {
    bad(`file missing on disk: ${e.file}`);
    continue;
  }
  const actual = await sha384(abs);
  if (actual !== e.sha384) bad(`sha384 mismatch for ${e.file}`);
  const hasVariant = "act-variant" in e;
  if (hasVariant) {
    if (e.act !== 5 || e["act-variant"] !== "loader") bad(`unexpected act-variant on act ${e.act}`);
    loaderVariants++;
  }
}
if (loaderVariants !== 1) bad(`expected exactly 1 loader act-variant (act 5), got ${loaderVariants}`);
for (const f of ["top-002.webp", "heart-004.webp", "base-02.webp"]) {
  if (!existsSync(join(root, "public", "frames", f))) bad(`missing frame crop public/frames/${f}`);
}
if (fail) process.exit(1);
console.log("[verify-manifest] OK — 7 entries, sha384 match, frame crops present");
