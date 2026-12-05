// check-budget.mjs — First Load JS (gzip) for "/" measured from the actual
// built chunks, not from a bundle analyzer.
//
// Why not the analyzer: @next/bundle-analyzer is incompatible with
// Turbopack (it warns and writes nothing), and this project's Tailwind v4
// setup is Turbopack-only (@tailwindcss/turbopack, no postcss config), so
// switching the chain to `--webpack` would change the shipped builder.
// Instead: read .next/app-build-manifest.json + .next/build-manifest.json,
// gzip every JS file the "/" page loads, and sum. That is exactly what the
// browser downloads on first load.
//
// If ANALYZER_JSON is set and the file exists, the webpack-bundle-analyzer
// JSON total is used instead (kept for compatibility with the old flow).
// Fail-fast when neither source is available.
import { existsSync, readFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { join } from "node:path";

const root = process.cwd();
const spec = JSON.parse(readFileSync(join(root, "scripts", "budget-spec.json"), "utf8"));

function gzipBytes(file) {
  return gzipSync(readFileSync(file)).length;
}

const rows = [];
let totalGzip = 0;

const analyzerPath = process.env.ANALYZER_JSON;
if (analyzerPath && existsSync(analyzerPath)) {
  const analyzer = JSON.parse(readFileSync(analyzerPath, "utf8"));
  const walk = (groups, prefix = "") => {
    for (const g of groups ?? []) {
      rows.push({ label: `${prefix}${g.label}`, gzip: g.gzipSize ?? g.size ?? 0 });
      if (g.groups) walk(g.groups, `${prefix}${g.label} / `);
    }
  };
  if (Array.isArray(analyzer)) for (const e of analyzer) walk(e.groups ?? []);
  else walk(analyzer.groups ?? []);
  totalGzip = rows.reduce((s, r) => s + r.gzip, 0);
} else {
  // Turbopack builds have no app-build-manifest.json. Ground truth for
  // First Load JS is the script tags in the prerendered HTML itself:
  // exactly the chunks the browser downloads on first load.
  const htmlPath = join(root, ".next", "server", "app", "index.html");
  if (!existsSync(htmlPath)) {
    console.error(
      "[check-budget] FAIL — no analyzer JSON (ANALYZER_JSON) and no .next/server/app/index.html. Run the two-pass build first.",
    );
    process.exit(1);
  }
  const html = readFileSync(htmlPath, "utf8");
  const seen = new Set();
  for (const m of html.matchAll(/<script[^>]*\bsrc="\/_next\/([^"]+\.js)"/g)) {
    const rel = m[1];
    if (seen.has(rel)) continue;
    seen.add(rel);
    const abs = join(root, ".next", rel);
    if (!existsSync(abs)) {
      console.error(`[check-budget] FAIL — HTML references missing chunk ${rel}`);
      process.exit(1);
    }
    const gz = gzipBytes(abs);
    rows.push({ label: rel, gzip: gz });
    totalGzip += gz;
  }
  if (!rows.length) {
    console.error("[check-budget] FAIL — no <script src> chunks found in built index.html");
    process.exit(1);
  }
}

console.log("[check-budget] First Load JS (gzip):");
for (const r of rows) {
  console.log(`  ${String(r.gzip).padStart(9)} B  ${r.label}`);
}
console.log(
  `  total ${totalGzip.toLocaleString("en-US")} B / cap ${spec.firstLoadGzipBytes.toLocaleString("en-US")} B ` +
    `(v2.3 baseline 230,588 B; margin ${spec.marginBytes.toLocaleString("en-US")} B)`,
);

// Staged total: everything shipped in public/ + the JS above, ≤ 20 MB.
const { readdirSync, statSync } = await import("node:fs");
let staged = totalGzip;
function stagedWalk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) stagedWalk(p);
    else staged += statSync(p).size;
  }
}
stagedWalk(join(root, "public"));
console.log(`  staged total (public + first-load gzip) ≈ ${(staged / 1048576).toFixed(2)} MB / cap 20 MB`);
if (staged > spec.stagedTotalBytes) {
  console.error(`[check-budget] FAIL — staged total ${staged} B exceeds ${spec.stagedTotalBytes} B`);
  process.exit(1);
}

if (totalGzip > spec.firstLoadGzipBytes) {
  console.error(
    `[check-budget] FAIL — First Load ${totalGzip} B exceeds ${spec.firstLoadGzipBytes} B. Cut order: pointer-reveal → padel (Dony's OK) → particles → ScrambleText CSS-only.`,
  );
  process.exit(1);
}
console.log("[check-budget] OK");
