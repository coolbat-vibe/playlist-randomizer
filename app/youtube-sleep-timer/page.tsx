import type { Metadata } from "next";
import Link from "next/link";

const faqs = [
  {
    question: "How does the sleep timer work?",
    answer:
      "Set a duration and the player stops automatically when the timer ends, so playback does not keep running after you are done listening.",
  },
  {
    question: "Can I use it with any playlist?",
    answer:
      "Yes, you can use the sleep timer with any playlist you load into Playlist Randomizer.",
  },
  {
    question: "Is the sleep timer useful outside bedtime?",
    answer:
      "Yes, it also helps with meditation, reading, short breaks, and any listening session where you want audio to stop on its own.",
  },
] as const;

const relatedFeatures = [
  { href: "/youtube-playlist-loop", label: "Playlist Loop" },
  { href: "/youtube-study-player", label: "Study Player" },
  { href: "/youtube-playlist-randomizer", label: "Playlist Randomizer" },
  { href: "/youtube-playlist-search", label: "Playlist Search" },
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
  title: "YouTube Sleep Timer — Auto-Stop Playlist Playback",
  description:
    "Use a YouTube sleep timer to stop playlist playback automatically after a chosen period for bedtime, meditation, or quiet background listening.",
  alternates: { canonical: "https://playlistrandomizer.org/youtube-sleep-timer" },
};

export default function YoutubeSleepTimerPage() {
  return (
    <main className="flex-1 text-foreground">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <div className="container mx-auto px-4 py-16">
        <div className="mx-auto max-w-4xl">
          <h1 className="text-4xl font-semibold tracking-tight md:text-5xl">
            YouTube Sleep Timer — Auto-Stop Playlist Playback
          </h1>
          <p className="mt-6 text-lg leading-8 text-foreground/80">
            A YouTube sleep timer solves a small problem that matters every
            night: you want a playlist to help you wind down, but you do not
            want it running until morning. Automatic stop controls let you keep
            the comfort of background playback without the all-night drain.
          </p>
          <p className="mt-4 text-lg leading-8 text-foreground/80">
            This is useful well beyond sleep. Meditation playlists, bedtime
            stories, white noise, brown noise, and calming study sessions all
            benefit from a stop point. Instead of setting alarms or trusting
            yourself to remember, the player can end playback at the right time.
          </p>
          <p className="mt-4 text-lg leading-8 text-foreground/80">
            The feature becomes even better when paired with looping and saved
            sessions. You can restart the same calming queue the next night,
            decide how long it should run, and keep the experience consistent
            without manually rebuilding anything.
          </p>
          <p className="mt-4 text-lg leading-8 text-foreground/80">
            Playlist Randomizer treats the sleep timer as part of a more helpful
            playback workflow, especially for users who rely on YouTube as a
            background audio source rather than an active screen-based app.
          </p>

          <section className="mt-10 glass-surface-background rounded-2xl border border-border bg-card p-8">
            <h2 className="text-2xl font-semibold">When a sleep timer helps most</h2>
            <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-7 text-muted-foreground">
              <li>Bedtime playlists and night routines</li>
              <li>Meditation or breathing sessions</li>
              <li>Late-night reading with background audio</li>
              <li>Relaxation mixes that should not run until morning</li>
            </ul>
          </section>

          <section className="mt-10 glass-surface-background rounded-2xl border border-border bg-card p-8">
            <h2 className="text-2xl font-semibold">How to use a YouTube sleep timer</h2>
            <ol className="mt-4 list-decimal space-y-3 pl-5 text-base leading-7 text-foreground/80">
              <li>Open the playlist or calming mix you want to play.</li>
              <li>Choose how long you want playback to run before stopping.</li>
              <li>Start the timer and let the session continue in the background.</li>
              <li>Come back later and resume the same playlist if you want the same routine tomorrow.</li>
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
              Go to the home player
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
