"use client";

import Image from "next/image";

import { useIncrementalList } from "@/lib/hooks/use-incremental-list";
import { cn } from "@/lib/utils";
import { usePlaybackStore } from "@/store/playback-store";

export function QueuePanel() {
  const shuffledItems = usePlaybackStore((state) => state.shuffledItems);
  const currentIndex = usePlaybackStore((state) => state.currentIndex);
  const setCurrentIndex = usePlaybackStore((state) => state.setCurrentIndex);

  const { visibleCount, hasMore, sentinelRef } = useIncrementalList(
    shuffledItems.length,
    80,
    shuffledItems,
  );

  if (shuffledItems.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-border/70 bg-background/40 px-4 py-8 text-center text-sm text-muted-foreground">
        Load a playlist to see the queue
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3 lg:min-h-0 lg:flex-1">
      <div className="flex shrink-0 items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-foreground">Queue ({shuffledItems.length} tracks)</h3>
        {hasMore ? (
          <span className="text-xs tabular-nums text-muted-foreground">
            Showing {visibleCount} / {shuffledItems.length}
          </span>
        ) : null}
      </div>

      <div className="max-h-96 overflow-y-auto rounded-2xl border border-border/70 bg-background/40 lg:max-h-[60vh] lg:min-h-0 lg:flex-1">
        <div className="divide-y divide-border/60">
          {shuffledItems.slice(0, visibleCount).map((item, index) => {
            const isActive = index === currentIndex;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setCurrentIndex(index)}
                className={cn(
                  "flex w-full items-center gap-3 px-3 py-2 text-left transition-colors",
                  "hover:bg-accent/30",
                  isActive && "bg-accent/50 border-l-2 border-l-primary pl-[10px]",
                )}
              >
                <span className="w-7 shrink-0 text-xs font-medium tabular-nums text-muted-foreground">
                  {index + 1}
                </span>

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

                <span className={cn("line-clamp-2 min-w-0 flex-1 text-sm text-foreground", isActive && "font-medium")}>
                  {item.title}
                </span>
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
