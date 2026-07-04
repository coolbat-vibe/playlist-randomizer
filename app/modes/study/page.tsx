import type { Metadata } from "next";
import { BookOpen } from "lucide-react";

import { ModePlayer } from "@/components/modes/mode-player";

export const metadata: Metadata = {
  title: "Study Mode — Focus Player",
  description:
    "Study Mode gives Playlist Randomizer a focus-first player shell for concentration music, ambient playlists, and productive listening.",
  alternates: { canonical: "https://playlistrandomizer.org/modes/study" },
};

const studyConfig = {
  id: "study",
  title: "Study Mode",
  subtitle: "Focus player for deep work",
  description:
    "Minimal UI, fewer distractions, and room for focus-friendly timers. Perfect for lofi, ambient, and instrumental playlists.",
  features: [
    "Clean, distraction-free player interface",
    "Resume sessions automatically",
    "Loop playlists for extended study sessions",
    "Search within long study playlists",
  ],
  playlistId: "PLlKSFXFQ4f9FI_GRkKMBk6ZVOm0SUf9YT",
  icon: <BookOpen className="size-6" />,
};

export default function StudyModePage() {
  return (
    <main className="flex-1">
      <ModePlayer {...studyConfig} />
    </main>
  );
}
