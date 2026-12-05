import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { NextConfig } from "next";
import withBundleAnalyzer from "@next/bundle-analyzer";

const withAnalyzer = withBundleAnalyzer({
  enabled: process.env.ANALYZE === "1",
  analyzerMode: "json",
});

const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  generateBuildId: async () => {
    // Env wins (Vercel sets VERCEL_GIT_COMMIT_SHA; set-build-id.mjs also
    // exports LUVE_BUILD_ID for its own process). Otherwise read the
    // .build-id file written by scripts/set-build-id.mjs — a child process
    // cannot export env vars to its sibling `next build` invocation.
    const fromEnv = process.env.LUVE_BUILD_ID?.trim();
    if (fromEnv) return fromEnv;
    try {
      const fromFile = readFileSync(join(process.cwd(), ".build-id"), "utf8").trim();
      if (fromFile) return fromFile;
    } catch {
      /* fall through to the error below */
    }
    throw new Error(
      "LUVE_BUILD_ID is empty — run `node scripts/set-build-id.mjs` before building (see package.json build chain).",
    );
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=(), payment=()",
          },
          { key: "X-Frame-Options", value: "DENY" },
        ],
      },
    ];
  },
};

export default withAnalyzer(nextConfig);
