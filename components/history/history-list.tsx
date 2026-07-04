"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Clock3, LoaderCircle, Music4, RotateCcw, Trash2 } from "lucide-react";

import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { createSessionSnapshot } from "@/lib/playback/session";
import { formatRelativeTime } from "@/lib/utils/format";
import { clearHistory, getHistory, removeFromHistory } from "@/lib/storage/history-store";
import { saveSession } from "@/lib/storage/session-store";
import { fetchPlaylist } from "@/lib/youtube/api-client";
import { usePlaybackStore } from "@/store/playback-store";
import type { HistoryItem } from "@/types/favorites";

type ActionState = {
  playlistId: string;
  type: "continue" | "shuffle";
} | null;

function HistoryCardSkeleton() {
  return (
    <Card className="glass-surface-background rounded-xl border border-border/70 bg-card shadow-sm">
      <CardContent className="space-y-4 p-4">
        <Skeleton className="aspect-[16/9] w-full rounded-lg" />
        <Skeleton className="h-5 w-4/5 rounded-md" />
        <Skeleton className="h-4 w-2/5 rounded-md" />
        <div className="flex gap-2">
          <Skeleton className="h-8 flex-1 rounded-lg" />
          <Skeleton className="h-8 flex-1 rounded-lg" />
          <Skeleton className="h-8 w-8 rounded-lg" />
        </div>
      </CardContent>
    </Card>
  );
}

export function HistoryList() {
  const [items, setItems] = useState<HistoryItem[]>([]);
  const [isHydrated, setIsHydrated] = useState(false);
  const [actionState, setActionState] = useState<ActionState>(null);
  const [isClearing, setIsClearing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadPlaylist = usePlaybackStore((state) => state.loadPlaylist);
  const setLoading = usePlaybackStore((state) => state.setLoading);
  const setStoreError = usePlaybackStore((state) => state.setError);

  useEffect(() => {
    const frameId = window.requestAnimationFrame(() => {
      setItems(getHistory());
      setIsHydrated(true);
    });

    return () => window.cancelAnimationFrame(frameId);
  }, []);

  const hasItems = items.length > 0;

  const skeletons = useMemo(
    () => Array.from({ length: 3 }, (_, index) => <HistoryCardSkeleton key={index} />),
    [],
  );

  const handleReloadPlaylist = async (playlistId: string, type: "continue" | "shuffle") => {
    setActionState({ playlistId, type });
    setError(null);
    setStoreError(null);
    setLoading(true);

    try {
      const { playlist, items: playlistItems } = await fetchPlaylist(playlistId, { useCache: true });
      loadPlaylist(playlist, playlistItems);

      const session = createSessionSnapshot(usePlaybackStore.getState(), playlist.id);

      if (session) {
        saveSession(session);
      }

      window.location.assign("/");
    } catch (loadError) {
      const message = loadError instanceof Error ? loadError.message : "Could not load that playlist.";
      setError(message);
      setStoreError(message);
      setLoading(false);
      setActionState(null);
    }
  };

  const handleDelete = (playlistId: string) => {
    removeFromHistory(playlistId);
    setItems(getHistory());
  };

  const handleClearAll = () => {
    setIsClearing(true);
    clearHistory();
    setItems([]);
    setIsClearing(false);
  };

  if (!isHydrated) {
    return <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">{skeletons}</div>;
  }

  if (!hasItems) {
    return (
      <Card className="glass-surface-background rounded-2xl border border-dashed border-border/70 bg-card/70 shadow-sm">
        <CardContent className="flex flex-col items-center justify-center px-6 py-14 text-center sm:px-10">
          <div className="space-y-2">
            <h2 className="text-xl font-semibold text-foreground">No playlists played yet.</h2>
            <p className="max-w-xl text-sm leading-6 text-muted-foreground">
              Your recently played playlists will appear here.
            </p>
          </div>

          <Link
            href="/"
            className={cn(buttonVariants({ variant: "outline" }), "mt-6 rounded-lg px-4")}
          >
            Start a playlist
          </Link>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground">
          {items.length} recent playlist{items.length === 1 ? "" : "s"}
        </p>

        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={isClearing}
          className="w-full rounded-lg sm:w-auto"
          onClick={handleClearAll}
        >
          {isClearing ? <LoaderCircle className="size-4 animate-spin" /> : <Trash2 className="size-4" />}
          <span>Clear All</span>
        </Button>
      </div>

      {error ? (
        <div className="rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive" role="alert">
          {error}
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {items.map((item) => {
          const isActive = actionState?.playlistId === item.playlistId;
          const continueLoading = isActive && actionState?.type === "continue";
          const shuffleLoading = isActive && actionState?.type === "shuffle";

          return (
            <Card
              key={item.playlistId}
              className="glass-surface-background rounded-xl border border-border/70 bg-card shadow-sm transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-md"
            >
              <CardContent className="space-y-4 p-4">
                <div className="overflow-hidden rounded-lg border border-border/60 bg-muted/40">
                  {item.thumbnail ? (
                    <Image
                      src={item.thumbnail}
                      alt={item.title}
                      width={120}
                      height={68}
                      unoptimized
                      className="h-auto w-full object-cover"
                    />
                  ) : (
                    <div className="flex aspect-[16/9] items-center justify-center bg-muted text-muted-foreground">
                      <Music4 className="size-5" />
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <h2 className="line-clamp-2 text-base font-semibold leading-6 text-foreground">{item.title}</h2>

                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
                    <span>{item.itemCount} tracks</span>
                    <span className="inline-flex items-center gap-1">
                      <Clock3 className="size-3.5" />
                      <span>{formatRelativeTime(item.lastPlayedAt)}</span>
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={Boolean(actionState)}
                    className="flex-1 rounded-lg"
                    onClick={() => void handleReloadPlaylist(item.playlistId, "continue")}
                  >
                    {continueLoading ? <LoaderCircle className="size-4 animate-spin" /> : <RotateCcw className="size-4" />}
                    <span>{continueLoading ? "Loading..." : "Continue"}</span>
                  </Button>

                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={Boolean(actionState)}
                    className="flex-1 rounded-lg"
                    onClick={() => void handleReloadPlaylist(item.playlistId, "shuffle")}
                  >
                    {shuffleLoading ? <LoaderCircle className="size-4 animate-spin" /> : <RotateCcw className="size-4" />}
                    <span>{shuffleLoading ? "Loading..." : "Shuffle Again"}</span>
                  </Button>

                  <Button
                    type="button"
                    variant="outline"
                    size="icon-sm"
                    disabled={Boolean(actionState)}
                    className="rounded-lg"
                    aria-label={`Delete ${item.title}`}
                    onClick={() => handleDelete(item.playlistId)}
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
