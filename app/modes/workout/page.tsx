import type { Metadata } from "next";
import { Zap } from "lucide-react";

import { ModePlayer } from "@/components/modes/mode-player";

export const metadata: Metadata = {
  title: "Workout Mode — Energy Player",
  description:
    "Workout Mode is the high-energy player shell for gym playlists, running mixes, and repeat-ready momentum sessions.",
  alternates: { canonical: "https://playlistrandomizer.org/modes/workout" },
};

const workoutConfig = {
  id: "workout",
  title: "Workout Mode",
  subtitle: "Energy player for training",
  description:
    "A more direct way to kick off energetic playlists when you want quick starts, bigger controls, and fewer taps between sets.",
  features: [
    "Faster skip-and-keep-moving playback flow",
    "Larger controls for on-the-go sessions",
    "Preset energetic playlist to start immediately",
    "Loop-friendly setup for repeat-ready sets",
  ],
  playlistId: "PLlKSFXFQ4f9FI_GRkKMBk6ZVOm0SUf9YT",
  icon: <Zap className="size-6" />,
};

export default function WorkoutModePage() {
  return (
    <main className="flex-1">
      <ModePlayer {...workoutConfig} />
    </main>
  );
}
