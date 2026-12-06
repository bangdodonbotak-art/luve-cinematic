import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
      },
      // Lapis 1 AEO: AI crawlers are welcome to read the page and llms.txt.
      {
        userAgent: ["GPTBot", "ChatGPT-User", "ClaudeBot", "anthropic-ai", "Google-Extended", "PerplexityBot", "CCBot"],
        allow: "/",
      },
    ],
    sitemap: "https://luve-cinematic.vercel.app/sitemap.xml",
  };
}
