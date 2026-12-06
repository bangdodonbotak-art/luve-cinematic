import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "LUVE — Eight Hours, Told Backwards",
  description:
    "One spray. Eight hours. Told backwards — from the lingering at 08:00 to the first spray at 00:00. Eau de Parfum, 50 ml. A sample, not a store.",
  openGraph: {
    title: "LUVE — Eight Hours, Told Backwards",
    description:
      "One spray. Eight hours. Told backwards. A sample, not a store.",
    type: "website",
    images: [{ url: "/og-image.jpg", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "LUVE — Eight Hours, Told Backwards",
    description: "One spray. Eight hours. Told backwards.",
    images: ["/og-image.jpg"],
  },
  icons: { icon: "/favicon.svg" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#F3EEE3",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Space+Grotesk:wght@400;500;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
