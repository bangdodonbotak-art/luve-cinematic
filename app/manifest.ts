import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "LUVE — One Room. Eight Hours of Light.",
    short_name: "LUVE",
    description:
      "One spray at midnight. Eight hours later, it is still there. LUVE Eau de Parfum, a sample — not a store.",
    start_url: "/",
    display: "standalone",
    background_color: "#14110d",
    theme_color: "#14110d",
    icons: [
      { src: "/favicon.svg", sizes: "any", type: "image/svg+xml" },
      { src: "/favicon.ico", sizes: "48x48", type: "image/x-icon" },
    ],
  };
}
