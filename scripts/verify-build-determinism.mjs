// verify-build-determinism.mjs — compare pass 1 vs pass 2 outputs.
// Scope is deliberately narrow: CSP <head> hashes + inline script/style
// content + ordered element list of the built HTML. Pass 1 snapshot lives
// in .csp-verify/pass1/ (created on the first run of this script when the
// snapshot dir is absent — i.e. pass 1 writes the snapshot, pass 2 compares).
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// Usage:
//   node scripts/verify-build-determinism.mjs --snapshot   (right after pass 1)
//   node scripts/verify-build-determinism.mjs              (after pass 2 — compares)
const SNAPSHOT = process.argv.includes("--snapshot");

const root = process.cwd();
// Same roots as compute-csp-hashes.mjs: .next/server/app locally,
// .next/output/functions/*.prerender-fallback.html on Vercel.
const HTML_ROOTS = [
  join(root, ".next", "server", "app"),
  join(root, ".next", "output", "functions"),
  join(root, ".next", "output", "static"),
  join(root, ".next", "server", "pages"),
];
const snapDir = join(root, ".csp-verify", "pass1");

function walk(dir, out = []) {
  if (!existsSync(dir)) return out;
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (p.endsWith(".html")) out.push(p);
  }
  return out;
}

function fingerprint(file) {
  const html = readFileSync(file, "utf8");
  const head = (html.match(/<head[^>]*>([\s\S]*?)<\/head>/i)?.[1] ?? "").replace(
    /nonce="[^"]*"/g,
    "",
  );
  const inline = [
    ...html.matchAll(/<(script|style)(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/(?:script|style)>/g),
  ]
    .map((m) => `${m[1]}:${m[2].trim()}`)
    .sort();
  const elements = [...html.matchAll(/<([a-zA-Z][a-zA-Z0-9-]*)(?:\s[^>]*)?>/g)].map((m) => m[1]);
  return JSON.stringify({ head, inline, elements });
}

const current = new Map();
// Key by path relative to .next so files from different roots never collide.
const nextDir = join(root, ".next");
for (const f of [...new Set(HTML_ROOTS.flatMap((d) => walk(d)))])
  current.set(f.replace(nextDir, ""), fingerprint(f));

if (SNAPSHOT || !existsSync(snapDir)) {
  mkdirSync(snapDir, { recursive: true });
  for (const [rel, fp] of current) {
    const target = join(snapDir, rel.replace(/^\//, "").replace(/\.html$/, ".json"));
    mkdirSync(join(target, ".."), { recursive: true });
    writeFileSync(target, fp, "utf8");
  }
  if (current.size === 0) {
    // No built HTML in any scan root — the determinism check is vacuous.
    // Loud warning, not a failure: the CSP-hash fallback carries the deploy.
    console.log(
      "[verify-build-determinism] WARNING — snapshot has 0 pages (no built HTML found); determinism check is vacuous",
    );
  }
  console.log(`[verify-build-determinism] snapshot written (${current.size} pages)`);
  process.exit(0);
}

let diffs = 0;
for (const [rel, fp] of current) {
  const snap = join(snapDir, rel.replace(/^\//, "").replace(/\.html$/, ".json"));
  if (!existsSync(snap)) {
    console.error(`[verify-build-determinism] new page in pass 2: ${rel}`);
    diffs++;
    continue;
  }
  if (readFileSync(snap, "utf8") !== fp) {
    console.error(`[verify-build-determinism] DIFF in ${rel} (head/inline/element order)`);
    diffs++;
  }
}
if (diffs) {
  console.error(`[verify-build-determinism] FAIL — ${diffs} difference(s) between passes`);
  process.exit(1);
}
if (current.size === 0) {
  console.log(
    "[verify-build-determinism] WARNING — pass 2 has 0 pages (no built HTML found); determinism check is vacuous",
  );
}
console.log(`[verify-build-determinism] OK — pass 1 and pass 2 agree (${current.size} pages)`);
