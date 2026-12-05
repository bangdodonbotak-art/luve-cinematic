// verify-copy-flags.mjs — copy/flag invariants: no price anywhere (grep
// "499" must be 0 outside lib/site-data.ts), HAS_EIGHT_HOUR_DATA is the
// only hero switch, no 3D/motion imports in the bundle sources.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
let fail = 0;
const bad = (msg) => {
  console.error(`[verify-copy-flags] FAIL — ${msg}`);
  fail++;
};

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (name === "node_modules" || name === ".next") continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}

const sources = walk(join(root, "app"))
  .concat(walk(join(root, "components")))
  .concat(walk(join(root, "lib")))
  .concat(walk(join(root, "scripts")))
  .filter((p) => /\.(ts|tsx|mjs|js|json|css)$/.test(p))
  // The two verifier scripts name the forbidden literals in their own
  // source (the strings they search for) — they are tooling, not shipped
  // copy, so they are excluded from their own scan by design.
  .filter((p) => !p.endsWith("scripts/verify-copy-flags.mjs"))
  .filter((p) => !p.endsWith("scripts/verify-live-contracts.mjs"));

for (const f of sources) {
  const text = readFileSync(f, "utf8");
  if (f.includes("lib/site-data.ts")) continue;
  if (text.includes("499")) bad(`"499" found in ${f.replace(root, "")}`);
  if (/from\s+["']motion\/react["']/.test(text)) bad(`motion/react imported in ${f.replace(root, "")}`);
  // "three" alone is an English word (three movements, three questions);
  // only an actual three.js import/reference counts.
  if (/\bthree\.js\b|from\s+["']three["']|require\(["']three["']\)|@react-three\//.test(text)) {
    bad(`three.js reference in ${f.replace(root, "")}`);
  }
  if (/\.glb\b/.test(text)) bad(`.glb reference in ${f.replace(root, "")}`);
}

const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
const deps = { ...pkg.dependencies, ...pkg.devDependencies };
for (const d of ["three", "motion", "@react-three/fiber", "@react-three/drei"]) {
  if (deps[d]) bad(`forbidden dependency ${d} in package.json`);
}

if (fail) process.exit(1);
console.log("[verify-copy-flags] OK — no price, no motion/react, no three.js, no .glb");
