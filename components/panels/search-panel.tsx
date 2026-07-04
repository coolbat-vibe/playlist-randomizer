"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { Search } from "lucide-react";

import { Input } from "@/components/ui/input";
import { useIncrementalList } from "@/lib/hooks/use-incremental-list";
import { cn } from "@/lib/utils";
import { usePlaybackStore } from "@/store/playback-store";
import type { PlaylistItem } from "@/types/playlist";

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function highlightTitle(title: string, query: string) {
  if (!query) {
    return title;
  }

  const pattern = new RegExp(`(${escapeRegExp(query)})`, "ig");
  const parts = title.split(pattern);

  return parts.map((part, index) => {
    if (part.toLowerCase() === query.toLowerCase()) {
      return (
        <mark key={`${part}-${index}`} className="rounded bg-primary/15 px-0.5 text-foreground">
          {part}
        </mark>
      );
    }

    return part;
  });
}

function SearchResults({
  query,
  results,
  currentVideoId,
  onSelect,
}: {
  query: string;
  results: PlaylistItem[];
  currentVideoId: string | null;
  onSelect: (item: PlaylistItem) => void;
}) {
  const { visibleCount, hasMore, sentinelRef } = useIncrementalList(results.length, 80, results);

  return (
    <div className="flex flex-col gap-3 lg:min-h-0 lg:flex-1">
      <p className="shrink-0 text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">
        {results.length} results found{hasMore ? ` · showing ${visibleCount}` : ""}
      </p>

      <div className="max-h-96 overflow-y-auto rounded-2xl border border-border/70 bg-background/40 lg:max-h-[60vh] lg:min-h-0 lg:flex-1">
        <div className="divide-y divide-border/60">
          {results.slice(0, visibleCount).map((item) => {
            const isActive = currentVideoId === item.videoId;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelect(item)}
                className={cn(
                  "flex w-full items-center gap-3 px-3 py-2 text-left transition-colors",
                  "hover:bg-accent/30",
                  isActive && "bg-accent/50 border-l-2 border-l-primary pl-[10px]",
                )}
              >
                <div className="size-10 shrink-0 overflow-hidden rounded-lg border border-border/70 bg-muted/50">
                  <Image
                    src={item.thumbnail}
                    alt={item.title}
                    width={40}
                    height={40}
                    loading="lazy"
                    className="size-full object-cover"
                    unoptimized
                  />
                </div>

                <div className="min-w-0 flex-1">
                  <p className={cn("line-clamp-2 text-sm text-foreground", isActive && "font-medium")}>
                    {highlightTitle(item.title, query)}
                  </p>
                  <p className="text-xs text-muted-foreground">Original position {item.position + 1}</p>
                </div>
              </button>
            );
          })}
        </div>
        {hasMore ? (
          <div ref={sentinelRef} className="h-px w-full" aria-hidden="true" />
        ) : null}
      </div>
    </div>
  );
}

export function SearchPanel() {
  const items = usePlaybackStore((state) => state.items);
  const shuffledItems = usePlaybackStore((state) => state.shuffledItems);
  const currentVideoId = usePlaybackStore((state) => state.currentVideoId);
  const setCurrentIndex = usePlaybackStore((state) => state.setCurrentIndex);

  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [jumpMessage, setJumpMessage] = useState<string | null>(null);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setDebouncedQuery(query.trim());
    }, 200);

    return () => window.clearTimeout(timeoutId);
  }, [query]);

  const results = useMemo(() => {
    if (!debouncedQuery) {
      return [];
    }

    const normalizedQuery = debouncedQuery.toLowerCase();
    return items.filter((item) => item.title.toLowerCase().includes(normalizedQuery));
  }, [debouncedQuery, items]);

  const handleSelect = (item: PlaylistItem) => {
    const shuffledIndex = shuffledItems.findIndex((candidate) => candidate.videoId === item.videoId);

    if (shuffledIndex === -1) {
      setJumpMessage("That track could not be located in the current queue.");
      return;
    }

    setJumpMessage(null);
    setCurrentIndex(shuffledIndex);
  };

  return (
    <div className="flex flex-col gap-3 lg:min-h-0 lg:flex-1">
      <div className="relative shrink-0">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="search"
          value={query}
          onChange={(event) => {
            setJumpMessage(null);
            setQuery(event.target.value);
          }}
          placeholder="Search tracks by title"
          className="h-10 rounded-xl border-border/70 bg-background/70 pl-9"
          aria-label="Search playlist tracks"
        />
      </div>

      {jumpMessage ? <p className="text-sm text-destructive">{jumpMessage}</p> : null}

      {!debouncedQuery ? (
        <div className="rounded-2xl border border-dashed border-border/70 bg-background/40 px-4 py-8 text-center text-sm text-muted-foreground">
          Search for a song by title
        </div>
      ) : results.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border/70 bg-background/40 px-4 py-8 text-center text-sm text-muted-foreground">
          No tracks found matching &ldquo;{debouncedQuery}&rdquo;
        </div>
      ) : (
        <SearchResults
          query={debouncedQuery}
          results={results}
          currentVideoId={currentVideoId}
          onSelect={handleSelect}
        />
      )}
    </div>
  );
}
