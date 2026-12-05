// calibrate-sharpness.mjs — measure the Laplacian variance of a source
// image so the sharpness gate in sharpness-threshold.json can be set from
// real data instead of a guess. Usage: node scripts/calibrate-sharpness.mjs <image>
import sharp from "sharp";

const file = process.argv[2];
if (!file) {
  console.error("usage: node scripts/calibrate-sharpness.mjs <image>");
  process.exit(1);
}
const { data, info } = await sharp(file).resize(256).greyscale().raw().toBuffer({ resolveWithObject: true });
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
console.log(`laplacian variance: ${(sumSq / n - mean * mean).toFixed(1)}`);
