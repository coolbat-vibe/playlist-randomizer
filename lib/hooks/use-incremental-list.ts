"use client";

import { useEffect, useRef, useState } from "react";

export interface IncrementalList {
  /** How many items to render right now (grows as the user scrolls). */
  visibleCount: number;
  /** True when more items remain unrendered. */
  hasMore: boolean;
  /** Attach to a sentinel `<div>` at the end of the rendered slice. */
  sentinelRef: React.RefObject<HTMLDivElement | null>;
}

/**
 * Incrementally reveal list items as the user scrolls, instead of mounting
 * the full array up front. A large playlist (e.g. an 890-track DJ mix) would
 * otherwise render hundreds of `<Image>` rows on load and jank the main
 * thread; this keeps the initial mount bounded to `chunkSize` and grows it
 * only as the user scrolls toward the bottom.
 *
 * Pairs with a sentinel element placed after the rendered slice: when it
 * nears the viewport (240px `rootMargin` head start), `visibleCount` grows by
 * `chunkSize`. The viewport is used as the IntersectionObserver root — the
 * sentinel's rect moves as the inner scroll container scrolls, so it
 * intersects the viewport exactly when scrolled into the list's visible
 * window, regardless of the container's own height.
 *
 * Pass `resetKey` to reset the slice when the underlying list changes
 * identity (a new array reference, a new search query, …). The reset is done
 * during render (React's recommended "derived state" pattern) so there's no
 * intermediate frame showing stale overflow.
 */
export function useIncrementalList(
  totalCount: number,
  chunkSize = 80,
  resetKey?: unknown,
): IncrementalList {
  const [visibleCount, setVisibleCount] = useState(() => Math.min(chunkSize, totalCount));
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const [prevResetKey, setPrevResetKey] = useState(resetKey);

  // Reset the slice when the list identity changes. Done during render (React's
  // recommended "adjusting state when a prop changes" pattern) using state for
  // the previous value — not a ref — so the lint rule forbidding ref reads
  // during render stays satisfied, and there's no intermediate frame showing
  // stale overflow.
  if (resetKey !== prevResetKey) {
    setPrevResetKey(resetKey);
    setVisibleCount(Math.min(chunkSize, totalCount));
  }

  const hasMore = visibleCount < totalCount;

  useEffect(() => {
    const node = sentinelRef.current;

    if (!node || !hasMore) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisibleCount((count) => Math.min(count + chunkSize, totalCount));
        }
      },
      { rootMargin: "240px" },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [hasMore, totalCount, chunkSize, visibleCount]);

  return { visibleCount, hasMore, sentinelRef };
}
