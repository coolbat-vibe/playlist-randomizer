import type { Metadata } from "next";

import { FavoritesGrid } from "@/components/favorites/favorites-grid";

export const metadata: Metadata = {
  title: "Favorites",
  description:
    "Save favorite YouTube playlists for faster access, repeat listening, and quick shuffle sessions.",
  alternates: { canonical: "https://playlistrandomizer.org/favorites" },
};

export default function FavoritesPage() {
  return (
    <main className="flex-1">
      <div className="container mx-auto px-4 py-12">
        <div className="mx-auto max-w-5xl">
          <h1 className="text-3xl font-bold tracking-tight">Favorites</h1>
          <p className="mt-2 text-muted-foreground">
            Your saved playlists for quick access whenever you want to jump back in.
          </p>
          <div className="mt-8">
            <FavoritesGrid />
          </div>
        </div>
      </div>
    </main>
  );
}
