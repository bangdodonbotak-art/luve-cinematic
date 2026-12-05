import type { Metadata, Viewport } from "next";
import "./globals.css";
import Header from "@/components/Header";
import A11yAnnouncer from "@/components/A11yAnnouncer";
import { JSON_LD_DESCRIPTION, SITE_DESCRIPTION, SITE_TITLE } from "@/lib/site-data";

export const metadata: Metadata = {
  metadataBase: new URL("https://luve-cinematic.vercel.app"),
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  keywords: ["LUVE", "Eau de Parfum", "perfume", "cinematic", "fragrance film"],
  authors: [{ name: "LUVE" }],
  openGraph: {
    type: "website",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: [{ url: "/og-image.jpg", width: 1200, height: 630, alt: "LUVE Eau de Parfum" }],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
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
  description: JSON_LD_DESCRIPTION,
  brand: { "@type": "Brand", name: "LUVE" },
  category: "Eau de Parfum",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <head>
        {/* Fonts via runtime <link> — never next/font/google in this VM.
            App Router: the link lives in the root layout head (the
            no-page-custom-font rule targets pages/_document). */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300..700;1,9..144,300..700&family=Space+Grotesk:wght@300..700&display=swap" rel="stylesheet" />
        <link rel="preload" as="image" href="/posters/luve_video_03.jpg" fetchPriority="high" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }}
        />
        <noscript>
          <style>{`.film-root{display:none !important}.static-root{display:block !important}`}</style>
        </noscript>
      </head>
      <body className="min-h-full bg-ink text-bone">
        <Header />
        <A11yAnnouncer />
        {children}
      </body>
    </html>
  );
}
