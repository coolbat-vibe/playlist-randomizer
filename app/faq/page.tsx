import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "FAQ",
  description:
    "Frequently asked questions about true shuffle playback, search, looping, saved sessions, and sharing Playlist Randomizer queues.",
  alternates: { canonical: "https://playlistrandomizer.org/faq" },
};

const faqItems = [
  {
    question: "Does this shuffle my entire playlist?",
    answer: "Yes, true shuffle for all items.",
  },
  {
    question: "Can I resume where I left off?",
    answer: "Yes, auto-saved sessions.",
  },
  {
    question: "Can I search inside a playlist?",
    answer: "Yes, keyword search and jump.",
  },
  {
    question: "Can I loop a single song or the whole playlist?",
    answer: "Yes, both options.",
  },
  {
    question: "Is this free?",
    answer: "Yes, completely free, no signup.",
  },
  {
    question: "How do I share my shuffle order?",
    answer: "Share button generates a link.",
  },
];

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqItems.map((item) => ({
    "@type": "Question",
    name: item.question,
    acceptedAnswer: {
      "@type": "Answer",
      text: item.answer,
    },
  })),
};

export default function FaqPage() {
  return (
    <main className="flex-1 text-foreground">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      <div className="container mx-auto px-4 py-16">
        <div className="mx-auto max-w-4xl">
          <div className="text-center">
            <h1 className="text-4xl font-semibold tracking-tight">FAQ</h1>
            <p className="mx-auto mt-4 max-w-2xl text-lg leading-8 text-muted-foreground">
              Straight answers about how the player is meant to work, what gets
              saved, and why true shuffle matters for long YouTube playlists.
            </p>
          </div>

          <div className="mt-12 space-y-4">
            {faqItems.map((item) => (
              <article
                key={item.question}
                className="glass-surface-background rounded-2xl border border-border bg-card p-6 text-card-foreground"
              >
                <h2 className="text-lg font-semibold">{item.question}</h2>
                <p className="mt-3 text-sm leading-7 text-muted-foreground">{item.answer}</p>
              </article>
            ))}
          </div>

          <div className="mt-10 text-center">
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
