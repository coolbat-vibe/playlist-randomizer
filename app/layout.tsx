import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Geist, Geist_Mono } from "next/font/google";

import { Providers } from "@/app/providers";
import { PageThemeBackground } from "@/components/effects/page-theme-background";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { PageThemeProvider } from "@/lib/theme/page-theme-context";

import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://playlistrandomizer.org"),
  title: {
    default: "Playlist Randomizer — True Shuffle for YouTube Playlists",
    template: "%s | Playlist Randomizer",
  },
  description:
    "Shuffle any YouTube playlist in true random order. Search within playlists, resume sessions, loop songs, and enjoy sleep timer controls. Free, no signup required.",
  openGraph: {
    title: "Playlist Randomizer — True Shuffle for YouTube Playlists",
    description:
      "Shuffle any YouTube playlist in true random order. Free, no signup required.",
    type: "website",
    siteName: "Playlist Randomizer",
    url: "https://playlistrandomizer.org",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "Playlist Randomizer — True Shuffle for YouTube Playlists",
    description:
      "Shuffle any YouTube playlist in true random order. Free, no signup required.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      name: "Playlist Randomizer",
      url: "https://playlistrandomizer.org",
      description:
        "Shuffle YouTube playlists instantly with true random playback.",
    },
    {
      "@type": "Organization",
      name: "Playlist Randomizer",
      url: "https://playlistrandomizer.org",
    },
    {
      "@type": "SoftwareApplication",
      name: "Playlist Randomizer",
      applicationCategory: "MultimediaApplication",
      operatingSystem: "Web",
      url: "https://playlistrandomizer.org",
      description:
        "A web app for randomizing YouTube playlists with history, favorites, and playback modes.",
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
      },
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
      >
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <script
          defer
          data-domain="playlistrandomizer.org"
          src="https://plausible.io/js/script.js"
        />
        <Providers>
          <PageThemeProvider>
            <PageThemeBackground />
            <div className="relative z-10 flex min-h-full flex-1 flex-col">
              <SiteHeader />
              <main id="main-content" className="flex-1">
                {children}
              </main>
              <SiteFooter />
            </div>
          </PageThemeProvider>
        </Providers>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
      </body>
    </html>
  );
}
