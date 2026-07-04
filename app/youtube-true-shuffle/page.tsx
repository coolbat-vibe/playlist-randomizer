import type { Metadata } from "next";
import Link from "next/link";

const faqs = [
  {
    question: "Why does YouTube shuffle feel repetitive?",
    answer:
      "YouTube uses a pseudo-random algorithm, so some playlists can feel repetitive across long sessions or repeated visits.",
  },
  {
    question: "What is true shuffle?",
    answer:
      "True shuffle randomizes the entire playlist into a full playback order before you start listening, so every track gets a fair place in the queue.",
  },
  {
    question: "Can I share my shuffle order?",
    answer:
      "Yes, use the Share button to send the current playlist state and let someone else open the same shuffled session.",
  },
] as const;

const relatedFeatures = [
  { href: "/youtube-playlist-randomizer", label: "Playlist Randomizer" },
  { href: "/youtube-playlist-search", label: "Playlist Search" },
  { href: "/youtube-playlist-loop", label: "Playlist Loop" },
  { href: "/youtube-study-player", label: "Study Player" },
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
  title: "YouTube True Shuffle — Real Random Playback",
  description:
    "Learn why YouTube shuffle can feel repetitive and how true shuffle creates a real randomized playback order across an entire playlist.",
  alternates: { canonical: "https://playlistrandomizer.org/youtube-true-shuffle" },
};

export default function YoutubeTrueShufflePage() {
  return (
    <main className="flex-1 text-foreground">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <div className="container mx-auto px-4 py-16">
        <div className="mx-auto max-w-4xl">
          <h1 className="text-4xl font-semibold tracking-tight md:text-5xl">
            YouTube True Shuffle — Real Random Playback
          </h1>
          <p className="mt-6 text-lg leading-8 text-foreground/80">
            People search for YouTube true shuffle because the default shuffle
            experience often feels suspiciously familiar. A long playlist should
            feel unpredictable, yet many listeners notice the same tracks coming
            back quickly while other songs rarely appear at all.
          </p>
          <p className="mt-4 text-lg leading-8 text-foreground/80">
            True shuffle fixes that by randomizing the whole playlist as a full
            ordered list before playback begins. Instead of choosing the next
            item from a smaller repeating pool, it creates a complete random
            sequence that can be tracked, resumed, and shared with confidence.
          </p>
          <p className="mt-4 text-lg leading-8 text-foreground/80">
            That difference matters when playlists are large. If you use YouTube
            for focus music, mood rotation, or personal archives, predictable
            pseudo-random behavior erodes the point of shuffling in the first
            place. A full randomized queue keeps the experience fairer and more
            varied across long sessions.
          </p>
          <p className="mt-4 text-lg leading-8 text-foreground/80">
            Playlist Randomizer is built around that expectation. The aim is not
            just to add another shuffle button, but to give listeners a player
            that behaves like a trustworthy randomizer instead of a vague hint
            at randomness.
          </p>

          <section className="mt-10 glass-surface-background rounded-2xl border border-border bg-card p-8">
            <h2 className="text-2xl font-semibold">What true shuffle improves</h2>
            <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-7 text-muted-foreground">
              <li>Better variety across large playlists</li>
              <li>Less repetition in back-to-back listening sessions</li>
              <li>A queue you can save, resume, and reason about</li>
              <li>More confidence that forgotten tracks still get surfaced</li>
            </ul>
          </section>

          <section className="mt-10 glass-surface-background rounded-2xl border border-border bg-card p-8">
            <h2 className="text-2xl font-semibold">How to use true shuffle on YouTube playlists</h2>
            <ol className="mt-4 list-decimal space-y-3 pl-5 text-base leading-7 text-foreground/80">
              <li>Open Playlist Randomizer and paste the playlist you want to hear.</li>
              <li>Load the queue so the full track list is available to shuffle.</li>
              <li>Generate a true shuffle order across the entire playlist.</li>
              <li>Resume or share that order when you want to keep the same randomized session.</li>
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
              Try true shuffle on the home page
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
