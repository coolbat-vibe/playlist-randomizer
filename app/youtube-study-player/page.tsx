import type { Metadata } from "next";
import Link from "next/link";

const faqs = [
  {
    question: "What makes this good for studying?",
    answer:
      "A study player works best with a minimal interface, stable playback, and saved sessions that help you return to focus quickly.",
  },
  {
    question: "Can I save my study playlist?",
    answer:
      "Yes, sessions are saved automatically so you can come back to the same study playlist and listening setup later.",
  },
  {
    question: "Can I search inside my study playlist?",
    answer:
      "Yes, you can search long study playlists to jump directly to the artist, track, or background sound you want.",
  },
] as const;

const relatedFeatures = [
  { href: "/youtube-playlist-search", label: "Playlist Search" },
  { href: "/youtube-sleep-timer", label: "Sleep Timer" },
  { href: "/youtube-playlist-randomizer", label: "Playlist Randomizer" },
  { href: "/youtube-true-shuffle", label: "True Shuffle" },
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
  title: "YouTube Study Player — Focus Music Player",
  description:
    "Use a YouTube study player for focus music, lofi playlists, calm ambient tracks, and study sessions with better queue control.",
  alternates: { canonical: "https://playlistrandomizer.org/youtube-study-player" },
};

export default function YoutubeStudyPlayerPage() {
  return (
    <main className="flex-1 text-foreground">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <div className="container mx-auto px-4 py-16">
        <div className="mx-auto max-w-4xl">
          <h1 className="text-4xl font-semibold tracking-tight md:text-5xl">
            YouTube Study Player — Focus Music Player
          </h1>
          <p className="mt-6 text-lg leading-8 text-foreground/80">
            A YouTube study player should feel quieter and more intentional than
            a general-purpose video app. When the goal is concentration, the
            right experience reduces friction, keeps queue management simple, and
            makes it easy to return to reliable focus playlists.
          </p>
          <p className="mt-4 text-lg leading-8 text-foreground/80">
            Study listeners often rely on long lofi mixes, ambient piano,
            instrumental jazz, rain sounds, or language-learning playlists. The
            challenge is not finding audio. It is keeping playback stable,
            avoiding unnecessary interruptions, and quickly resuming the same
            productive environment the next time you sit down.
          </p>
          <p className="mt-4 text-lg leading-8 text-foreground/80">
            Search, saved sessions, and focus-aware queue behavior make that far
            easier. You can jump to the exact track you want, keep favorite
            playlists close, and preserve the overall mood without wasting time
            reconfiguring the player during every work block.
          </p>
          <p className="mt-4 text-lg leading-8 text-foreground/80">
            Playlist Randomizer approaches the study player as a mode, not just
            a playlist page. That creates room for focus timers, calmer controls,
            and playback patterns that support sustained attention.
          </p>

          <section className="mt-10 glass-surface-background rounded-2xl border border-border bg-card p-8">
            <h2 className="text-2xl font-semibold">What makes a good study player</h2>
            <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-7 text-muted-foreground">
              <li>Fast access to dependable focus playlists</li>
              <li>Minimal interruption during long sessions</li>
              <li>Search for exact tracks when you need them</li>
              <li>Session memory so your workflow feels continuous</li>
            </ul>
          </section>

          <section className="mt-10 glass-surface-background rounded-2xl border border-border bg-card p-8">
            <h2 className="text-2xl font-semibold">How to use a YouTube study player</h2>
            <ol className="mt-4 list-decimal space-y-3 pl-5 text-base leading-7 text-foreground/80">
              <li>Open study mode or load your favorite focus playlist.</li>
              <li>Search or shuffle the queue until the session matches your mood.</li>
              <li>Keep playback running with minimal interruptions while you work.</li>
              <li>Return later and resume the same playlist setup without rebuilding it.</li>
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
              href="/modes/study"
              className="inline-flex items-center justify-center rounded-xl bg-primary px-5 py-3 text-sm font-medium text-primary-foreground"
            >
              Open study mode
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
