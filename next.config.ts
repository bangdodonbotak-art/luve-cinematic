import type { NextConfig } from "next";

// LUVE v4 — rebuilt from zero, 6 Des 2026.
// Deliberately NO script-src hash CSP: the v3 hash saga proved a hashed
// CSP can never match Vercel's prerender output (chunk filenames differ
// per build environment even when the bytes are identical). Basic
// hardening headers only; the site is fully static with no user input.
const nextConfig: NextConfig = {
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
