import type { Metadata } from "next";

import { HistoryList } from "@/components/history/history-list";

export const metadata: Metadata = {
  title: "Playlist History",
  description:
    "Review recently played YouTube playlists and jump back into saved shuffle sessions with Playlist Randomizer.",
  alternates: { canonical: "https://playlistrandomizer.org/history" },
};

export default function HistoryPage() {
  return (
    <main className="flex-1">
      <div className="container mx-auto px-4 py-12">
        <div className="mx-auto max-w-5xl">
          <h1 className="text-3xl font-bold tracking-tight">Playback History</h1>
          <p className="mt-2 text-muted-foreground">
            Your recently played playlists. Continue where you left off or shuffle again.
          </p>
          <div className="mt-8">
            <HistoryList />
          </div>
        </div>
      </div>
    </main>
  );
}
