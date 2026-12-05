import type { MetadataRoute } from "next";

/** AI-aware robots: search/answer crawlers allowed, training-only
 *  crawlers disallowed. Content-Signal is a hint, not a replacement
 *  for the Allow lines. llms.txt is linked from robots.txt. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "OAI-SearchBot", allow: "/" },
      { userAgent: "PerplexityBot", allow: "/" },
      { userAgent: "ChatGPT-User", allow: "/" },
      { userAgent: "GPTBot", disallow: "/" },
      { userAgent: "ClaudeBot", disallow: "/" },
      { userAgent: "Google-Extended", disallow: "/" },
      { userAgent: "CCBot", disallow: "/" },
      { userAgent: "Bytespider", disallow: "/" },
      { userAgent: "*", allow: "/" },
    ],
    sitemap: "https://luve-cinematic.vercel.app/sitemap.xml",
  };
}
