// set-build-id.mjs — read the git commit SHA once and make it available
// to the whole build chain. A child process cannot export an env var to
// its siblings, so the SHA is written to `.build-id` (gitignored) and
// next.config.ts reads that file (env LUVE_BUILD_ID wins when set, e.g.
// Vercel). Fails loudly when not in a git repo and no
// VERCEL_GIT_COMMIT_SHA is set. Never falls back to a constant.
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { join } from "node:path";

function fail(msg) {
  console.error(`[set-build-id] ERROR: ${msg}`);
  process.exit(1);
}

let sha = process.env.VERCEL_GIT_COMMIT_SHA?.trim();
if (!sha) {
  try {
    sha = execFileSync("git", ["rev-parse", "HEAD"], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
    }).trim();
  } catch {
    fail(
      "not a git repo and VERCEL_GIT_COMMIT_SHA is unset — cannot determine LUVE_BUILD_ID. " +
        "Run inside the luve-cinematic repo or set VERCEL_GIT_COMMIT_SHA.",
    );
  }
}
if (!/^[0-9a-f]{40}$/.test(sha)) {
  fail(`invalid commit SHA: ${JSON.stringify(sha)}`);
}
process.env.LUVE_BUILD_ID = sha;
writeFileSync(join(process.cwd(), ".build-id"), `${sha}\n`, "utf8");
console.log(`[set-build-id] LUVE_BUILD_ID=${sha.slice(0, 12)}… (written to .build-id)`);
