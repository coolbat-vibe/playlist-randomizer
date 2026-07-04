import type { Metadata } from "next";
import Link from "next/link";

const faqs = [
  {
    question: "How do I search inside a playlist?",
    answer:
      "Load any playlist, then use the Search tab to filter by track title, artist name, topic, or remembered keyword.",
  },
  {
    question: "Can I search while shuffled?",
    answer:
      "Yes, search works independently of shuffle, so you can narrow the list without giving up your current listening mode.",
  },
  {
    question: "Does search help with long playlists?",
    answer:
      "Yes, search is especially useful in long playlists where manually scrolling through hundreds of videos is too slow.",
  },
] as const;

const relatedFeatures = [
  { href: "/youtube-playlist-randomizer", label: "Playlist Randomizer" },
  { href: "/youtube-true-shuffle", label: "True Shuffle" },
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
  title: "YouTube Playlist Search — Find Songs in Playlists",
  description:
    "Search inside YouTube playlists to jump to songs, artists, keywords, and moods without manually scanning hundreds of videos.",
  alternates: { canonical: "https://playlistrandomizer.org/youtube-playlist-search" },
};

export default function YoutubePlaylistSearchPage() {
  return (
    <main className="flex-1 text-foreground">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <div className="container mx-auto px-4 py-16">
        <div className="mx-auto max-w-4xl">
          <h1 className="text-4xl font-semibold tracking-tight md:text-5xl">
            YouTube Playlist Search — Find Songs in Playlists
          </h1>
          <p className="mt-6 text-lg leading-8 text-foreground/80">
            Large YouTube playlists are great until you need one specific song.
            Searching inside a playlist saves you from endless scrolling through
            thumbnails, repeated titles, and huge queues that are hard to scan
            quickly on desktop or mobile.
          </p>
          <p className="mt-4 text-lg leading-8 text-foreground/80">
            The best playlist search tools do more than filter by title. They
            help you jump by artist, mood, topic, keyword, or remembered phrase
            so you can move from discovery to playback in a few seconds. That is
            especially useful in study, sleep, and workout collections where the
            playlists tend to get very long over time.
          </p>
          <p className="mt-4 text-lg leading-8 text-foreground/80">
            Search also works well with shuffle. You can start with a broad
            randomized queue, then narrow down when you want something more
            specific. That balance keeps the session flexible instead of forcing
            you to choose between random playback and direct control.
          </p>
          <p className="mt-4 text-lg leading-8 text-foreground/80">
            Playlist Randomizer treats search as part of navigation, not just a
            secondary filter. The goal is to make long playlists feel usable
            instead of bloated.
          </p>

          <section className="mt-10 glass-surface-background rounded-2xl border border-border bg-card p-8">
            <h2 className="text-2xl font-semibold">Why playlist search matters</h2>
            <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-7 text-muted-foreground">
              <li>Jump directly to a track in a long queue</li>
              <li>Find a song without losing your saved session</li>
              <li>Surface old favorites hidden in giant playlists</li>
              <li>Combine precise selection with true shuffle playback</li>
            </ul>
          </section>

          <section className="mt-10 glass-surface-background rounded-2xl border border-border bg-card p-8">
            <h2 className="text-2xl font-semibold">How to search inside a YouTube playlist</h2>
            <ol className="mt-4 list-decimal space-y-3 pl-5 text-base leading-7 text-foreground/80">
              <li>Paste your playlist into Playlist Randomizer and load the queue.</li>
              <li>Open the playlist search controls to filter by title, artist, or keyword.</li>
              <li>Click the matching result you want to hear or queue next.</li>
              <li>Keep shuffle or loop active if you want search to work alongside playback controls.</li>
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
              Explore the player shell
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
