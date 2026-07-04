"use client";

import { useState } from "react";

import Image from "next/image";
import { Heart } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  addFavorite,
  isFavorite,
  removeFavorite,
} from "@/lib/storage/favorites-store";
import { usePlaybackStore } from "@/store/playback-store";
import type { Playlist } from "@/types/playlist";

function FavoriteButton({ playlist }: { playlist: Playlist }) {
  const [favorite, setFavorite] = useState(() => isFavorite(playlist.id));

  const handleFavoriteToggle = () => {
    if (favorite) {
      removeFavorite(playlist.id);
      setFavorite(false);
      return;
    }

    addFavorite({
      playlistId: playlist.id,
      title: playlist.title,
      thumbnail: playlist.thumbnail,
      itemCount: playlist.itemCount,
      savedAt: new Date().toISOString(),
    });
    setFavorite(true);
  };

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      className="rounded-full"
      aria-label={favorite ? "Remove playlist from favorites" : "Add playlist to favorites"}
      aria-pressed={favorite}
      title={favorite ? "Remove from favorites" : "Add to favorites"}
      onClick={handleFavoriteToggle}
    >
      <Heart
        className={favorite ? "size-5 fill-current text-rose-500" : "size-5 text-muted-foreground"}
      />
    </Button>
  );
}

export function PlayerMeta() {
  const playlist = usePlaybackStore((state) => state.playlist);
  const shuffledItems = usePlaybackStore((state) => state.shuffledItems);
  const currentIndex = usePlaybackStore((state) => state.currentIndex);

  if (!playlist) {
    return null;
  }

  const currentItem = shuffledItems[currentIndex] ?? null;
  const trackCount = shuffledItems.length;

  return (
    <div className="flex items-center gap-3 rounded-2xl border border-border/70 bg-background/70 p-3">
      <div className="size-12 shrink-0 overflow-hidden rounded-xl border border-border/70 bg-muted/50">
        {currentItem?.thumbnail || playlist.thumbnail ? (
          <Image
            src={currentItem?.thumbnail || playlist.thumbnail}
            alt={currentItem?.title ?? playlist.title}
            width={48}
            height={48}
            className="size-full object-cover"
            unoptimized
          />
        ) : null}
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">
          {playlist.title}
        </p>
        <p className="truncate text-sm font-semibold text-foreground sm:text-base">
          {currentItem?.title ?? "Ready to play"}
        </p>
        <p className="text-xs text-muted-foreground">
          Track {trackCount > 0 ? currentIndex + 1 : 0} of {trackCount}
        </p>
      </div>

      <FavoriteButton key={playlist.id} playlist={playlist} />
    </div>
  );
}
