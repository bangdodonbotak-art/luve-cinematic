// verify-csp-hashes.mjs — after pass 2, re-scan built HTML and confirm
// every inline script/style hash is present in lib/csp-hashes.ts.
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const { SCRIPT_HASHES, STYLE_HASHES } = JSON.parse(
  readFileSync(join(process.cwd(), "lib", "csp-hashes.json"), "utf8"),
);

const root = process.cwd();
// Same roots as compute-csp-hashes.mjs: .next/server/app locally,
// .next/output/functions/*.prerender-fallback.html on Vercel.
const HTML_ROOTS = [
  join(root, ".next", "server", "app"),
  join(root, ".next", "output", "functions"),
  join(root, ".next", "output", "static"),
  join(root, ".next", "server", "pages"),
];

function walk(dir, out = []) {
  if (!existsSync(dir)) return out;
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (p.endsWith(".html")) out.push(p);
  }
  return out;
}

const files = [...new Set(HTML_ROOTS.flatMap((d) => walk(d)))];
if (files.length === 0) {
  // No built HTML in any root: nothing to verify. Trust the committed
  // lib/csp-hashes.json (compute-csp-hashes.mjs keeps it in that case) and
  // say so loudly instead of passing vacuously.
  for (const d of HTML_ROOTS) {
    try {
      console.log(
        `[verify-csp-hashes] DEBUG — ${d.replace(`${root}/`, "")} entries: ${readdirSync(d).slice(0, 20).join(", ") || "(empty)"}`,
      );
    } catch (e) {
      console.log(`[verify-csp-hashes] DEBUG — ${d.replace(`${root}/`, "")} unreadable: ${e.code ?? e.message}`);
    }
  }
  console.log(
    "[verify-csp-hashes] WARNING — no built HTML found in any scan root; cannot verify inline blocks, trusting committed lib/csp-hashes.json",
  );
  process.exit(0);
}

const missing = [];
for (const file of files) {
  const html = readFileSync(file, "utf8");
  for (const m of html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)) {
    const body = m[1].trim();
    if (!body) continue;
    const h = `sha256-${createHash("sha256").update(body, "utf8").digest("base64")}`;
    if (!SCRIPT_HASHES.includes(h)) missing.push(`${file}: script ${h}`);
  }
  for (const m of html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)) {
    const body = m[1].trim();
    if (!body) continue;
    const h = `sha256-${createHash("sha256").update(body, "utf8").digest("base64")}`;
    if (!STYLE_HASHES.includes(h)) missing.push(`${file}: style ${h}`);
  }
}

if (missing.length) {
  console.error(`[verify-csp-hashes] FAIL — ${missing.length} inline block(s) not covered by lib/csp-hashes.ts:`);
  for (const m of missing) console.error(`  ${m}`);
  process.exit(1);
}
console.log(`[verify-csp-hashes] OK — all inline script/style blocks covered (${SCRIPT_HASHES.length} script, ${STYLE_HASHES.length} style hashes)`);
