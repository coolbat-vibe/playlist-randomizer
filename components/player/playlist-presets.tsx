"use client";

import { useState } from "react";
import Image from "next/image";
import { LoaderCircle, Play } from "lucide-react";

import { createSessionSnapshot } from "@/lib/playback/session";
import { addToHistory } from "@/lib/storage/history-store";
import { saveSession } from "@/lib/storage/session-store";
import { fetchPlaylist } from "@/lib/youtube/api-client";
import { getPresetCategory, PLAYLIST_PRESETS } from "@/lib/youtube/presets";
import type { PlaylistPreset } from "@/lib/youtube/presets";
import { usePlaybackStore } from "@/store/playback-store";
import type { Playlist } from "@/types/playlist";
import { cn } from "@/lib/utils";

function createHistoryEntry(playlist: Playlist) {
  return {
    playlistId: playlist.id,
    title: playlist.title,
    thumbnail: playlist.thumbnail,
    itemCount: playlist.itemCount,
    lastPlayedAt: new Date().toISOString(),
  };
}

/**
 * Grid of curated one-click playlist starters on the home page. Picking a
 * preset fetches it live and loads it into the player exactly like the hero
 * demo button — same fetch → loadPlaylist → history → session-snapshot flow —
 * so behaviour stays consistent with manual URL entry.
 */
export function PlaylistPresets() {
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [inlineError, setInlineError] = useState<string | null>(null);

  const setLoading = usePlaybackStore((state) => state.setLoading);
  const setError = usePlaybackStore((state) => state.setError);
  const loadPlaylist = usePlaybackStore((state) => state.loadPlaylist);

  const handleSelect = async (preset: PlaylistPreset) => {
    if (loadingId) {
      return;
    }

    setInlineError(null);
    setError(null);
    setLoading(true);
    setLoadingId(preset.id);

    try {
      const { playlist, items } = await fetchPlaylist(preset.id);

      loadPlaylist(playlist, items);

      addToHistory(createHistoryEntry(playlist));

      const snapshot = createSessionSnapshot(usePlaybackStore.getState(), playlist.id);

      if (snapshot) {
        saveSession(snapshot);
      }
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Could not load that playlist.";
      setInlineError(message);
      setError(message);
    } finally {
      setLoading(false);
      setLoadingId(null);
    }
  };

  return (
    <section className="container mx-auto mt-10 px-4">
      <div className="mx-auto max-w-5xl">
        <div className="mb-4 flex items-baseline justify-between gap-3">
          <h2 className="text-lg font-semibold tracking-tight">
            Featured playlists
          </h2>
          <p className="text-sm text-muted-foreground">
            One click to shuffle &amp; play
          </p>
        </div>

        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {PLAYLIST_PRESETS.map((preset) => {
            const category = getPresetCategory(preset.category);
            const isLoading = loadingId === preset.id;

            return (
              <li key={preset.id}>
                <button
                  type="button"
                  disabled={loadingId !== null}
                  onClick={() => handleSelect(preset)}
                  aria-label={`Shuffle and play ${preset.title}`}
                  className={cn(
                    "group flex w-full flex-col overflow-hidden rounded-xl border border-border/70 bg-card text-left transition-all",
                    "hover:-translate-y-0.5 hover:border-border hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                    "disabled:cursor-not-allowed disabled:opacity-60",
                  )}
                >
                  <div className="relative aspect-video w-full overflow-hidden bg-muted">
                    {isLoading ? (
                      <div className="absolute inset-0 animate-pulse bg-muted" aria-hidden="true" />
                    ) : (
                      <Image
                        src={preset.thumbnail}
                        alt={preset.title}
                        fill
                        sizes="(min-width: 1024px) 20vw, (min-width: 640px) 33vw, 50vw"
                        className="object-cover transition-transform duration-300 group-hover:scale-105"
                        unoptimized
                      />
                    )}
                    {/* Category tag. */}
                    <span className="absolute left-1.5 top-1.5 inline-flex items-center gap-1 rounded-full bg-black/55 px-2 py-0.5 text-[10px] font-medium text-white backdrop-blur-sm">
                      <span aria-hidden="true">{category.emoji}</span>
                      {category.label}
                    </span>
                    {/* Play affordance / loading state on hover. */}
                    <span className="absolute inset-0 flex items-center justify-center bg-black/0 opacity-0 transition-all duration-200 group-hover:bg-black/25 group-hover:opacity-100">
                      {isLoading ? (
                        <span className="flex items-center gap-1.5 rounded-full bg-black/70 px-3 py-1.5 text-[11px] font-medium text-white backdrop-blur-sm">
                          <LoaderCircle className="size-3.5 animate-spin" />
                          Loading…
                        </span>
                      ) : (
                        <span className="flex size-9 items-center justify-center rounded-full bg-white/90 text-black shadow-lg">
                          <Play className="size-4 translate-x-0.5" />
                        </span>
                      )}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col gap-1 p-2.5">
                    <span className="line-clamp-2 text-xs font-semibold leading-snug">
                      {preset.title}
                    </span>
                    <span className="truncate text-[11px] text-muted-foreground">
                      {preset.channel}
                    </span>
                    <span className="text-[10px] tabular-nums text-muted-foreground/70">
                      {preset.itemCount} tracks
                    </span>
                  </div>
                </button>
              </li>
            );
          })}
        </ul>

        {inlineError ? (
          <p className="mt-3 text-sm font-medium text-destructive" role="alert">
            {inlineError}
          </p>
        ) : null}
      </div>
    </section>
  );
}
