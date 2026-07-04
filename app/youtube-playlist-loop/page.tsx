import type { Metadata } from "next";
import Link from "next/link";

const faqs = [
  {
    question: "Can I loop a single song?",
    answer:
      "Yes, use the repeat-one control to keep a single track running when you want one song, lesson, or soundscape to stay active.",
  },
  {
    question: "Does loop work with shuffle?",
    answer:
      "Yes, you can shuffle then loop the playlist, or keep repeat active for a single track during longer sessions.",
  },
  {
    question: "Is playlist loop useful for sleep or focus sessions?",
    answer:
      "Yes, looping is useful for bedtime playlists, ambient focus audio, memorization drills, and any session that needs continuous playback.",
  },
] as const;

const relatedFeatures = [
  { href: "/youtube-sleep-timer", label: "Sleep Timer" },
  { href: "/youtube-playlist-randomizer", label: "Playlist Randomizer" },
  { href: "/youtube-true-shuffle", label: "True Shuffle" },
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
  title: "YouTube Playlist Loop — Repeat Playlists Endlessly",
  description:
    "Loop full YouTube playlists or repeat a single song when you need uninterrupted playback for focus, sleep, workouts, or background listening.",
  alternates: { canonical: "https://playlistrandomizer.org/youtube-playlist-loop" },
};

export default function YoutubePlaylistLoopPage() {
  return (
    <main className="flex-1 text-foreground">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <div className="container mx-auto px-4 py-16">
        <div className="mx-auto max-w-4xl">
          <h1 className="text-4xl font-semibold tracking-tight md:text-5xl">
            YouTube Playlist Loop — Repeat Playlists Endlessly
          </h1>
          <p className="mt-6 text-lg leading-8 text-foreground/80">
            Playlist loop controls matter when the goal is not discovery but
            continuity. Sometimes you want a whole queue to restart from the top
            after it ends, and sometimes you want one track to stay locked in
            place until your work block, workout, or rest routine is over.
          </p>
          <p className="mt-4 text-lg leading-8 text-foreground/80">
            A useful loop experience needs more than a basic repeat toggle. It
            should work naturally alongside shuffle, saved sessions, and quick
            search. That way you can find the right starting point, keep the
            session moving, and still repeat what matters without rebuilding the
            queue every time.
          </p>
          <p className="mt-4 text-lg leading-8 text-foreground/80">
            This is especially helpful for productivity and recovery routines.
            Long ambient playlists can loop all night, language learners can
            repeat a single pronunciation track, and workout users can keep a
            high-energy song running through multiple sets.
          </p>
          <p className="mt-4 text-lg leading-8 text-foreground/80">
            Playlist Randomizer treats looping as a first-class playback tool,
            not an afterthought. The idea is to let each session run as long as
            you need without forcing awkward manual restarts.
          </p>

          <section className="mt-10 glass-surface-background rounded-2xl border border-border bg-card p-8">
            <h2 className="text-2xl font-semibold">Common loop use cases</h2>
            <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-7 text-muted-foreground">
              <li>All-night sleep and rain playlists</li>
              <li>Pomodoro or focus sessions with familiar background music</li>
              <li>Single-song repeat for training or memorization</li>
              <li>Workout sets that need one reliable energy track</li>
            </ul>
          </section>

          <section className="mt-10 glass-surface-background rounded-2xl border border-border bg-card p-8">
            <h2 className="text-2xl font-semibold">How to loop a YouTube playlist</h2>
            <ol className="mt-4 list-decimal space-y-3 pl-5 text-base leading-7 text-foreground/80">
              <li>Open your playlist in Playlist Randomizer and start playback.</li>
              <li>Choose whether to repeat the whole queue or just one track.</li>
              <li>Combine loop with shuffle or search if you want a custom starting point.</li>
              <li>Let the player continue without manually restarting the session.</li>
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
              Open the player shell
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
