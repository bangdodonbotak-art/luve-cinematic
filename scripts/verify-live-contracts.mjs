// verify-live-contracts.mjs — live contract checks against a running
// server (dev or prod). Usage: BASE_URL=http://localhost:3000 node scripts/verify-live-contracts.mjs
// Checks: 200 on /, /sitemap.xml, /robots.txt, /llms.txt, /favicon.ico;
// robots.txt AI-aware rules; llms.txt present; no "499" in the homepage
// HTML; single <h1>.
const base = process.env.BASE_URL || "http://localhost:3000";
let fail = 0;
const bad = (msg) => {
  console.error(`[verify-live-contracts] FAIL — ${msg}`);
  fail++;
};

async function get(path) {
  const res = await fetch(`${base}${path}`);
  const text = await res.text();
  return { status: res.status, text };
}

for (const p of ["/", "/sitemap.xml", "/robots.txt", "/llms.txt", "/favicon.ico"]) {
  const { status } = await get(p);
  if (status !== 200) bad(`${p} → HTTP ${status}`);
  else console.log(`[verify-live-contracts] ${p} → 200`);
}

const robots = await get("/robots.txt");
for (const bot of ["OAI-SearchBot", "PerplexityBot", "ChatGPT-User"]) {
  if (!robots.text.includes(bot)) bad(`robots.txt missing Allow for ${bot}`);
}
for (const bot of ["GPTBot", "ClaudeBot", "Google-Extended", "CCBot", "Bytespider"]) {
  if (!robots.text.includes(bot)) bad(`robots.txt missing Disallow for ${bot}`);
}

const home = await get("/");
if (home.text.includes("499")) bad('homepage HTML contains "499"');
const h1s = (home.text.match(/<h1[\s>]/g) ?? []).length;
if (h1s !== 1) bad(`expected exactly 1 <h1> in homepage HTML, found ${h1s}`);
if (!home.text.includes("application/ld+json")) bad("homepage missing JSON-LD");
if (!home.text.includes("llms.txt")) bad("homepage missing llms.txt link");

if (fail) process.exit(1);
console.log("[verify-live-contracts] OK");
