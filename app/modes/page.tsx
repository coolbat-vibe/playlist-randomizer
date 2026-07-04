import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpen, Compass, Moon, Zap } from "lucide-react";

export const metadata: Metadata = {
  title: "Player Modes",
  description:
    "Explore study, sleep, workout, and discovery listening modes built for different playlist sessions.",
  alternates: { canonical: "https://playlistrandomizer.org/modes" },
};

const modes = [
  {
    href: "/modes/study",
    title: "Study",
    icon: BookOpen,
    description:
      "Quiet, focused playback for deep work sessions, reading, and concentration-heavy tasks.",
  },
  {
    href: "/modes/sleep",
    title: "Sleep",
    icon: Moon,
    description:
      "Gentle playback with room for timers, soft looping, and end-of-night listening routines.",
  },
  {
    href: "/modes/workout",
    title: "Workout",
    icon: Zap,
    description:
      "High-energy controls for faster transitions, motivational queues, and repeat-ready sets.",
  },
  {
    href: "/modes/discovery",
    title: "Discovery",
    icon: Compass,
    description:
      "Explore large playlists quickly, jump between tracks, and surface songs you have not heard in a while.",
  },
];

export default function ModesPage() {
  return (
    <main className="flex-1 text-foreground">
      <div className="container mx-auto px-4 py-16">
        <div className="mx-auto max-w-5xl">
          <div className="text-center">
            <h1 className="text-4xl font-semibold tracking-tight">Player Modes</h1>
            <p className="mx-auto mt-4 max-w-2xl text-lg leading-8 text-muted-foreground">
              Pick a listening mode that matches the moment. Each shell is ready
              with a starter playlist, so you can jump straight into the kind of
              session you want.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
            {modes.map((mode) => (
              <Link
                key={mode.href}
                href={mode.href}
                className="group glass-surface-background rounded-3xl border border-border bg-card p-7 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-primary/30 hover:shadow-lg hover:shadow-foreground/5"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-4">
                    <div className="flex size-11 items-center justify-center rounded-2xl border border-border bg-background text-primary transition-colors group-hover:border-primary/30 group-hover:bg-primary/5">
                      <mode.icon className="size-5" />
                    </div>
                    <div>
                      <h2 className="text-2xl font-semibold tracking-tight">{mode.title}</h2>
                      <p className="mt-3 text-sm leading-7 text-muted-foreground">
                        {mode.description}
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="mt-1 size-5 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-foreground" />
                </div>

                <span className="mt-6 inline-flex text-sm font-medium text-foreground">
                  Open mode
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
