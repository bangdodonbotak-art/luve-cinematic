import type { Metadata, Viewport } from "next";
import "./globals.css";

const TITLE = "LUVE Eau de Parfum — One Room. Eight Hours of Light.";
const DESCRIPTION =
  "One spray at midnight. Eight hours later, it is still there. LUVE Eau de Parfum, a sample — not a store. Follow the light from 00:00 to 08:00.";
const SITE_URL = "https://luve-cinematic.vercel.app";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  metadataBase: new URL(SITE_URL),
  alternates: { canonical: SITE_URL },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: SITE_URL,
    siteName: "LUVE",
    type: "website",
    images: [{ url: "/og-image.jpg", width: 1200, height: 630, alt: "LUVE Eau de Parfum — the bottle" }],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: ["/og-image.jpg"],
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#14110d",
  width: "device-width",
  initialScale: 1,
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Product",
      name: "LUVE Eau de Parfum",
      description:
        "A sample fragrance. One spray at midnight, eight hours of light from 00:00 to 08:00. Top: bergamot, mandarin, pear. Heart: jasmine, rose. Base: sandalwood, amber, white musk.",
      brand: { "@type": "Brand", name: "LUVE", url: SITE_URL },
      category: "Fragrance",
      image: `${SITE_URL}/og-image.jpg`,
    },
    {
      "@type": "WebPage",
      "@id": `${SITE_URL}/`,
      url: SITE_URL,
      name: TITLE,
      description: DESCRIPTION,
      inLanguage: "en",
      isPartOf: { "@type": "WebSite", name: "LUVE", url: SITE_URL },
    },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="grain">
      <head>
        {/* Self-hosted fonts (no render-blocking Google Fonts stylesheet):
            Instrument Serif 400 + italic, Space Grotesk variable. */}
        <link
          rel="preload"
          href="/fonts/instrument-serif-400.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        <link
          rel="preload"
          href="/fonts/instrument-serif-400-italic.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        <link
          rel="preload"
          href="/fonts/space-grotesk.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        {/* Hero image is the LCP element — preload it. */}
        <link
          rel="preload"
          as="image"
          href="/assets-source/bottle-studio.jpg"
          fetchPriority="high"
        />
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-[#f3eee3] focus:px-5 focus:py-3 focus:text-sm focus:font-medium focus:text-[#14110d]"
        >
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
