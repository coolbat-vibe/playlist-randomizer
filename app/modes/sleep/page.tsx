import type { Metadata } from "next";
import { Moon } from "lucide-react";

import { ModePlayer } from "@/components/modes/mode-player";

export const metadata: Metadata = {
  title: "Sleep Mode — Night Player",
  description:
    "Sleep Mode is the calm night player shell for ambient playlists, rain sounds, and bedtime listening sessions.",
  alternates: { canonical: "https://playlistrandomizer.org/modes/sleep" },
};

const sleepConfig = {
  id: "sleep",
  title: "Sleep Mode",
  subtitle: "Night player for restful sleep",
  description:
    "A softer way to play long ambient sessions with less visual noise and room for bedtime-friendly controls.",
  features: [
    "Dark, low-distraction listening surface",
    "Sleep timer support for bedtime routines",
    "Single-track or full-playlist looping",
    "Gentle playback for ambient and rain playlists",
  ],
  playlistId: "PLlKSFXFQ4f9FI_GRkKMBk6ZVOm0SUf9YT",
  icon: <Moon className="size-6" />,
};

export default function SleepModePage() {
  return (
    <main className="flex-1">
      <ModePlayer {...sleepConfig} />
    </main>
  );
}
