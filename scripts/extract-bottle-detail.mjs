// extract-bottle-detail.mjs — extract public/bottle-detail.webp from the
// archived master assets-source/bottle-studio.jpg. Full-frame canvas, same
// dimensions as the cutout (1536×1024), sharpness gate via
// sharpness-threshold.json. Run with sharp (installed devDependency).
import sharp from "sharp";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const src = join(root, "assets-source", "bottle-studio.jpg");
const out = join(root, "public", "bottle-detail.webp");

if (!existsSync(src)) {
  console.error("[extract-bottle-detail] FAIL — assets-source/bottle-studio.jpg missing");
  process.exit(1);
}

const threshold = JSON.parse(readFileSync(join(root, "scripts", "sharpness-threshold.json"), "utf8"));
const img = sharp(src);
const meta = await img.metadata();
console.log(`[extract-bottle-detail] source ${meta.width}×${meta.height}`);

// Sharpness proxy: variance of the Laplacian approximated via a greyscale
// + blur difference on a downscaled copy (cheap, deterministic).
const grey = await sharp(src).resize(256).greyscale().raw().toBuffer({ resolveWithObject: true });
const { data, info } = grey;
const w = info.width;
const h = info.height;
let sum = 0;
let sumSq = 0;
let n = 0;
for (let y = 1; y < h - 1; y++) {
  for (let x = 1; x < w - 1; x++) {
    const i = y * w + x;
    const lap = -4 * data[i] + data[i - 1] + data[i + 1] + data[i - w] + data[i + w];
    sum += lap;
    sumSq += lap * lap;
    n++;
  }
}
const mean = sum / n;
const variance = sumSq / n - mean * mean;
console.log(`[extract-bottle-detail] laplacian variance ${variance.toFixed(1)} (gate ≥ ${threshold.minLaplacianVariance})`);
if (variance < threshold.minLaplacianVariance) {
  console.error("[extract-bottle-detail] FAIL — source below sharpness gate; do not ship a soft detail crop");
  process.exit(1);
}

await img.resize(1536, 1024, { fit: "cover" }).webp({ quality: 88 }).toFile(out);
console.log(`[extract-bottle-detail] wrote ${out}`);
