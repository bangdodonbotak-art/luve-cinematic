// verify-toolchain.mjs — first step of prebuild. Checks node/npm and the
// presence of the tools the build chain needs. NO ffmpeg check: frame
// crops are manual-only (see generate-frame-crops.mjs).
import { execFileSync } from "node:child_process";

function check(cmd, args, label) {
  try {
    const out = execFileSync(cmd, args, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
    console.log(`[verify-toolchain] ${label}: ${out.split("\n")[0]}`);
  } catch {
    console.error(`[verify-toolchain] FAIL — ${label} not available (${cmd} ${args.join(" ")})`);
    process.exit(1);
  }
}

check("node", ["--version"], "node");
check("npm", ["--version"], "npm");
check("git", ["--version"], "git");
console.log("[verify-toolchain] OK (ffmpeg intentionally not checked — frame crops are manual-only)");
