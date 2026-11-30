import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: "https://luve-cinematic.vercel.app/",
      lastModified: new Date("2026-11-30"),
      changeFrequency: "monthly",
      priority: 1,
    },
  ];
}
