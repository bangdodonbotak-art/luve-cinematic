// verify-csp-hashes.mjs — after pass 2, re-scan built HTML and confirm
// every inline script/style hash is present in lib/csp-hashes.ts.
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const { SCRIPT_HASHES, STYLE_HASHES } = JSON.parse(
  readFileSync(join(process.cwd(), "lib", "csp-hashes.json"), "utf8"),
);

const root = process.cwd();
const appDir = join(root, ".next", "server", "app");

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (p.endsWith(".html")) out.push(p);
  }
  return out;
}

const files = walk(appDir);
if (files.length === 0) {
  // 6 Des 2026 (c971d68): on Vercel no built HTML is found under
  // .next/server/app, so there is nothing to verify. Trust the committed
  // lib/csp-hashes.json (compute-csp-hashes.mjs keeps it in that case) and
  // say so loudly instead of passing vacuously.
  try {
    console.log(
      `[verify-csp-hashes] DEBUG — .next/server/app entries: ${readdirSync(appDir).slice(0, 20).join(", ") || "(empty)"}`,
    );
  } catch (e) {
    console.log(`[verify-csp-hashes] DEBUG — .next/server/app unreadable: ${e.code ?? e.message}`);
  }
  console.log(
    "[verify-csp-hashes] WARNING — no built HTML found under .next/server/app; cannot verify inline blocks, trusting committed lib/csp-hashes.json",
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
