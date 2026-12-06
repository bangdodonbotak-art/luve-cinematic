import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "LUVE Eau de Parfum",
    short_name: "LUVE",
    description:
      "One spray. Eight hours. Told backwards — from the lingering at 08:00 to the first spray at 00:00.",
    start_url: "/",
    display: "standalone",
    background_color: "#F3EEE3",
    theme_color: "#F3EEE3",
    icons: [{ src: "/favicon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
