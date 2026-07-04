import type { Metadata } from "next";

import { HeroInput } from "@/components/player/hero-input";
import { PlaylistPresets } from "@/components/player/playlist-presets";
import { PlayerShell } from "@/components/player/player-shell";

export const metadata: Metadata = {
  title: "Playlist Randomizer — True Shuffle for YouTube Playlists",
  description:
    "Shuffle any YouTube playlist in true random order. Search within playlists, resume sessions, loop songs, and enjoy sleep timer controls. Free, no signup required.",
  alternates: { canonical: "https://playlistrandomizer.org" },
};

const applicationSchema = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "Playlist Randomizer",
  applicationCategory: "MultimediaApplication",
  operatingSystem: "Web",
  url: "https://playlistrandomizer.org",
  description:
    "A free web app for true shuffle playback of YouTube playlists, with search, resume, loop, and sleep timer controls.",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
  featureList: [
    "True shuffle for full YouTube playlists",
    "Search within large playlists",
    "Resume playback sessions",
    "Loop single tracks or entire playlists",
    "Sleep timer controls",
  ],
};

const features = [
  {
    title: "True Shuffle",
    description:
      "Randomize your entire playlist, not just the first 200 songs. Every track gets a fair chance.",
  },
  {
    title: "Search Inside",
    description:
      "Find any song in your playlist instantly. Jump to any track in your shuffled queue.",
  },
  {
    title: "Resume & Loop",
    description:
      "Pick up where you left off. Loop a single song or keep the whole playlist running.",
  },
];

export default function HomePage() {
  return (
    <main className="flex-1 text-foreground">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(applicationSchema) }}
      />

      <section>
        <div className="container mx-auto px-4 py-12 md:py-16">
          <div className="mx-auto max-w-4xl text-center">
            <p className="text-sm font-medium uppercase tracking-widest text-muted-foreground">
              Free YouTube playlist tool
            </p>
            <h1 className="mt-4 text-4xl font-bold tracking-tight drop-shadow-sm md:text-5xl">
              Play Any YouTube Playlist in True Shuffle
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-lg text-muted-foreground">
              Paste a playlist link, start a clean session, and get real random
              playback without signing up.
            </p>
          </div>

          <HeroInput />

          <PlaylistPresets />

          <div className="mt-10">
            <PlayerShell />
          </div>
        </div>
      </section>

      <section>
        <div className="container mx-auto px-4 py-16">
          <div className="mx-auto grid max-w-4xl grid-cols-1 gap-6 md:grid-cols-3">
            {features.map((feature) => (
              <article
                key={feature.title}
                className="glass-surface-background rounded-2xl border border-border bg-card p-6 text-card-foreground"
              >
                <h2 className="text-xl font-semibold">{feature.title}</h2>
                <p className="mt-3 text-sm leading-7 text-muted-foreground">
                  {feature.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
