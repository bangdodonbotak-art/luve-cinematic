import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://luve-cinematic.vercel.app"),
  title: "LUVE — Eight Hours on Your Skin",
  description:
    "One spray. Four worlds. A cinematic film about eight hours of LUVE Eau de Parfum on skin — from the first fifteen minutes of light to amber and musk at hour eight.",
  keywords: ["LUVE", "Eau de Parfum", "perfume", "cinematic", "fragrance film"],
  authors: [{ name: "LUVE" }],
  openGraph: {
    type: "website",
    title: "LUVE — Eight Hours on Your Skin",
    description:
      "One spray. Four worlds. Eight hours on your skin. One moment in theirs.",
    images: [{ url: "/og-image.jpg", width: 1200, height: 630, alt: "LUVE Eau de Parfum" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "LUVE — Eight Hours on Your Skin",
    description:
      "One spray. Four worlds. Eight hours on your skin. One moment in theirs.",
    images: ["/og-image.jpg"],
  },
  icons: { icon: "/favicon.svg" },
};

export const viewport: Viewport = {
  themeColor: "#0A0A0B",
  width: "device-width",
  initialScale: 1,
};

const JSON_LD = {
  "@context": "https://schema.org",
  "@type": "Product",
  name: "LUVE Eau de Parfum",
  description:
    "LUVE Eau de Parfum, unisex. Top notes of bergamot, mandarin, pear, blackcurrant and pink pepper; heart of jasmine, rose, orange blossom, ylang-ylang and fig leaf; base of sandalwood, cedarwood, cashmere wood, vetiver, amber, vanilla, tonka bean and white musk.",
  brand: { "@type": "Brand", name: "LUVE" },
  category: "Eau de Parfum",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <head>
        {/* Fonts via runtime <link> — never next/font/google in this VM */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300..700;1,9..144,300..700&family=Space+Grotesk:wght@300..700&display=swap"
          rel="stylesheet"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }}
        />
        <noscript>
          <style>{`.film-root{display:none !important}.static-root{display:block !important}`}</style>
        </noscript>
      </head>
      <body className="min-h-full bg-ink text-bone">{children}</body>
    </html>
  );
}
