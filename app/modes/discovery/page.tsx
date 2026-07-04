import type { Metadata } from "next";
import { Compass } from "lucide-react";

import { ModePlayer } from "@/components/modes/mode-player";

export const metadata: Metadata = {
  title: "Discovery Mode — Explorer",
  description:
    "Discovery Mode is the explorer view for scanning large playlists, surfacing forgotten tracks, and moving quickly through long queues.",
  alternates: { canonical: "https://playlistrandomizer.org/modes/discovery" },
};

const discoveryConfig = {
  id: "discovery",
  title: "Discovery Mode",
  subtitle: "Explore deep cuts",
  description:
    "Built for long playlists and rediscovery sessions, so you can start exploring without hunting for the right queue first.",
  features: [
    "Exploration-friendly sampling from long playlists",
    "Support for bigger, deeper queue browsing",
    "Easy jumping between genres and moods",
    "Quick way to surface songs you have not heard in a while",
  ],
  playlistId: "PLlKSFXFQ4f9FI_GRkKMBk6ZVOm0SUf9YT",
  icon: <Compass className="size-6" />,
};

export default function DiscoveryModePage() {
  return (
    <main className="flex-1">
      <ModePlayer {...discoveryConfig} />
    </main>
  );
}
