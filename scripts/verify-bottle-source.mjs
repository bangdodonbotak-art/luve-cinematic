// verify-bottle-source.mjs — the bottle cutout used by the film must come
// from the archived master (assets-source/bottle-studio.jpg); fail when
// the source is missing or the cutout is absent.
import { existsSync, statSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const master = join(root, "assets-source", "bottle-studio.jpg");
const cutout = join(root, "public", "bottle-cutout.webp");
const detail = join(root, "public", "bottle-detail.webp");

let fail = 0;
if (!existsSync(master)) {
  console.error("[verify-bottle-source] FAIL — assets-source/bottle-studio.jpg (master archive) missing");
  fail++;
} else {
  console.log(`[verify-bottle-source] master ${statSync(master).size.toLocaleString()} B`);
}
if (!existsSync(cutout)) {
  console.error("[verify-bottle-source] FAIL — public/bottle-cutout.webp missing");
  fail++;
}
if (!existsSync(detail)) {
  console.error("[verify-bottle-source] FAIL — public/bottle-detail.webp missing (run scripts/extract-bottle-detail.mjs)");
  fail++;
}
if (fail) process.exit(1);
console.log("[verify-bottle-source] OK");
