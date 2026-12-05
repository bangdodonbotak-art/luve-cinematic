// set-build-id.mjs — write ONE constant build id for the whole build chain.
// A child process cannot export an env var to its siblings, so the id is
// written to `.build-id` (gitignored) and next.config.ts reads that file
// (env LUVE_BUILD_ID wins when set).
//
// 6 Des 2026 (2942c01 follow-up): the id used to be the git commit SHA.
// That broke the CSP-hash design twice over:
//  1. The build id is embedded INSIDE the inline flight script
//     (`"b":"<build-id>"`), so 3 of the 6 script hashes change on EVERY
//     commit. Hashes computed locally for commit N are wrong for the
//     Vercel build of commit N+1 — the fallback in compute-csp-hashes.mjs
//     can only carry a deploy whose build id matches the hashed one.
//  2. Vercel (Node 26) serializes the RSC flight payload as 26 small inline
//     scripts; local Node 24 emits ONE 38 KB flight script. Hashes only
//     match when the Node version matches too (pinned to 24.x in
//     package.json `engines`).
// A constant id + pinned Node make the local build byte-identical to the
// Vercel build for the same source, so the committed hashes stay valid
// across deploys. Trade-off (accepted, recorded in BLUEPRINT §14): the
// `/_next/data/<buildId>/` namespace no longer changes per deploy — safe
// here because the site is fully static with no client-side data fetching,
// Vercel purges its CDN on every deploy, and Cache-Control is
// `max-age=0, must-revalidate`. Next.js itself documents a consistent
// build id as the supported pattern for rebuilding per environment
// (docs: generateBuildId). If the page content or JS changes, the flight
// script changes with it — recompute the hashes locally and commit them
// (the established coordinator flow), as before.
import { writeFileSync } from "node:fs";
import { join } from "node:path";

const BUILD_ID = "luve-cine-v3";

process.env.LUVE_BUILD_ID = BUILD_ID;
writeFileSync(join(process.cwd(), ".build-id"), `${BUILD_ID}\n`, "utf8");
console.log(`[set-build-id] LUVE_BUILD_ID=${BUILD_ID} (constant, written to .build-id)`);
