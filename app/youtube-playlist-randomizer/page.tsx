import type { Metadata } from "next";
import Link from "next/link";

const faqs = [
  {
    question: "Is this free to use?",
    answer:
      "Yes, Playlist Randomizer is completely free to use. Paste a YouTube playlist URL, shuffle it, and keep listening without creating an account.",
  },
  {
    question: "Does it work on mobile?",
    answer:
      "Yes, the player works in any modern browser on desktop, tablet, and mobile devices, so you can randomize playlists wherever you listen.",
  },
  {
    question: "Do I need a YouTube account?",
    answer:
      "No account needed. Just paste a playlist URL and start using the player right away.",
  },
] as const;

const relatedFeatures = [
  { href: "/youtube-true-shuffle", label: "True Shuffle" },
  { href: "/youtube-playlist-search", label: "Playlist Search" },
  { href: "/youtube-study-player", label: "Study Player" },
  { href: "/youtube-playlist-loop", label: "Playlist Loop" },
] as const;

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((faq) => ({
    "@type": "Question",
    name: faq.question,
    acceptedAnswer: {
      "@type": "Answer",
      text: faq.answer,
    },
  })),
};

export const metadata: Metadata = {
  title: "YouTube Playlist Randomizer — Shuffle Any Playlist",
  description:
    "Use a YouTube playlist randomizer to shuffle any playlist in a real random order, revisit old tracks, and keep long mixes feeling fresh.",
  alternates: {
    canonical: "https://playlistrandomizer.org/youtube-playlist-randomizer",
  },
};

export default function YoutubePlaylistRandomizerPage() {
  return (
    <main className="flex-1 text-foreground">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <div className="container mx-auto px-4 py-16">
        <div className="mx-auto max-w-4xl">
          <h1 className="text-4xl font-semibold tracking-tight md:text-5xl">
            YouTube Playlist Randomizer — Shuffle Any Playlist
          </h1>
          <p className="mt-6 text-lg leading-8 text-foreground/80">
            A YouTube playlist randomizer gives you a cleaner way to listen when
            the normal player starts feeling repetitive. Instead of nudging a
            playlist forward in a loose order, it treats the full list like a
            real queue and reshuffles the entire set so older songs surface
            again.
          </p>
          <p className="mt-4 text-lg leading-8 text-foreground/80">
            That matters most with large playlists. Study collections, archive
            playlists, genre dumps, and personal favorites often contain dozens
            or hundreds of tracks. Without a better shuffle system, the same few
            songs dominate every session and the rest of the list stays buried.
          </p>
          <p className="mt-4 text-lg leading-8 text-foreground/80">
            Playlist Randomizer is built around that gap. It is meant to make
            random playback feel trustworthy, fast, and easy to return to. When
            you pair true shuffle with search, saved sessions, and loop options,
            a playlist becomes much more useful than a static list of videos.
          </p>
          <p className="mt-4 text-lg leading-8 text-foreground/80">
            If you use YouTube as a music library, a study soundtrack, or a
            background radio station for long work blocks, this kind of player
            helps you spend less time skipping manually and more time actually
            listening.
          </p>

          <section className="mt-10 glass-surface-background rounded-2xl border border-border bg-card p-8">
            <h2 className="text-2xl font-semibold">Why people look for a playlist randomizer</h2>
            <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-7 text-muted-foreground">
              <li>Large playlists feel fresh again.</li>
              <li>Hidden songs get another chance to play.</li>
              <li>Long sessions need less manual skipping.</li>
              <li>Saved sessions make repeat listening easier.</li>
            </ul>
          </section>

          <section className="mt-10 glass-surface-background rounded-2xl border border-border bg-card p-8">
            <h2 className="text-2xl font-semibold">How to randomize a YouTube playlist</h2>
            <ol className="mt-4 list-decimal space-y-3 pl-5 text-base leading-7 text-foreground/80">
              <li>Paste your YouTube playlist URL into Playlist Randomizer.</li>
              <li>Load the playlist and let the player build the full queue.</li>
              <li>Start shuffle to generate a fresh randomized order.</li>
              <li>Save or resume the session whenever you want to keep that listening flow.</li>
            </ol>
          </section>

          <section className="mt-10 glass-surface-background rounded-2xl border border-border bg-card p-8">
            <h2 className="text-2xl font-semibold">FAQ</h2>
            <div className="mt-6 space-y-6">
              {faqs.map((faq) => (
                <div key={faq.question}>
                  <h3 className="text-lg font-semibold">{faq.question}</h3>
                  <p className="mt-2 text-base leading-7 text-muted-foreground">{faq.answer}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="mt-10 glass-surface-background rounded-2xl border border-border bg-card p-8">
            <h2 className="text-2xl font-semibold">Related Features</h2>
            <ul className="mt-4 space-y-3 text-base leading-7 text-foreground/80">
              {relatedFeatures.map((feature) => (
                <li key={feature.href}>
                  <Link className="font-medium text-primary hover:underline" href={feature.href}>
                    {feature.label}
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          <div className="mt-10">
            <Link
              href="/"
              className="inline-flex items-center justify-center rounded-xl bg-primary px-5 py-3 text-sm font-medium text-primary-foreground"
            >
              Open the home player
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
