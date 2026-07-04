import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About",
  description:
    "Learn what Playlist Randomizer is, how the project approaches privacy, and how to get in touch.",
  alternates: { canonical: "https://playlistrandomizer.org/about" },
};

export default function AboutPage() {
  return (
    <main className="flex-1 text-foreground">
      <div className="container mx-auto px-4 py-16">
        <div className="mx-auto max-w-4xl space-y-8">
          <header className="text-center">
            <h1 className="text-4xl font-semibold tracking-tight">About</h1>
            <p className="mx-auto mt-4 max-w-2xl text-lg leading-8 text-muted-foreground">
              Playlist Randomizer is a focused web app for people who want more
              control over YouTube playlist playback without extra accounts,
              subscriptions, or clutter.
            </p>
          </header>

          <section className="glass-surface-background rounded-2xl border border-border bg-card p-8 text-card-foreground">
            <h2 className="text-2xl font-semibold">About this project</h2>
            <p className="mt-4 text-sm leading-7 text-muted-foreground">
              The goal is simple: make long YouTube playlists easier to use.
              That means real shuffle behavior, better search, session memory,
              and mode-based listening experiences for study, sleep, workouts,
              and discovery.
            </p>
          </section>

          <section className="glass-surface-background rounded-2xl border border-border bg-card p-8 text-card-foreground">
            <h2 className="text-2xl font-semibold">Privacy</h2>
            <p className="mt-4 text-sm leading-7 text-muted-foreground">
              This product is being designed to keep friction low. Core playback
              flows should work without a login, and saved convenience features
              are intended to be lightweight rather than invasive.
            </p>
          </section>

          <section className="glass-surface-background rounded-2xl border border-border bg-card p-8 text-card-foreground">
            <h2 className="text-2xl font-semibold">Contact</h2>
            <p className="mt-4 text-sm leading-7 text-muted-foreground">
              Questions, feedback, or partnership ideas can be sent to{" "}
              <a className="text-foreground underline underline-offset-4" href="mailto:hello@playlistrandomizer.org">
                hello@playlistrandomizer.org
              </a>
              .
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}
