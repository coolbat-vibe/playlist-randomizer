"use client";

import { useEffect, useRef, useState } from "react";

import { Skeleton } from "@/components/ui/skeleton";
import { loadYouTubeIframeApi } from "@/lib/youtube/iframe-api";
import { usePlaybackStore } from "@/store/playback-store";

export function PlayerIframe() {
  const currentVideoId = usePlaybackStore((state) => state.currentVideoId);
  const pauseToken = usePlaybackStore((state) => state.pauseToken);
  const playToken = usePlaybackStore((state) => state.playToken);
  const seekToken = usePlaybackStore((state) => state.seekToken);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const playerRef = useRef<YT.Player | null>(null);
  const initialVideoIdRef = useRef<string | null>(null);
  const didInitialSeekRef = useRef(false);
  const [isReady, setIsReady] = useState(false);

  // Create the YouTube player once when a video is first available.
  useEffect(() => {
    const initialVideoId = usePlaybackStore.getState().currentVideoId;

    if (!initialVideoId) {
      return undefined;
    }

    const containerEl = containerRef.current;

    if (!containerEl) {
      return undefined;
    }

    initialVideoIdRef.current = initialVideoId;
    let cancelled = false;

    void loadYouTubeIframeApi().then((YT) => {
      if (cancelled || !containerEl) {
        return;
      }

      const player = new YT.Player(containerEl, {
        videoId: initialVideoId,
        width: "100%",
        height: "100%",
        playerVars: {
          autoplay: 1,
          rel: 0,
          playsinline: 1,
          modestbranding: 1,
        },
        events: {
          onReady: (event) => {
            if (cancelled) {
              return;
            }

            setIsReady(true);

            // Resume from the saved position on the very first ready (session
            // restore). Subsequent track changes start at 0:00.
            if (!didInitialSeekRef.current) {
              didInitialSeekRef.current = true;
              const savedTime = usePlaybackStore.getState().currentTime;

              if (savedTime > 1) {
                event.target.seekTo(savedTime, true);
              }
            }
          },
          onStateChange: (event) => {
            const playerState = event.data;
            const isPlaying =
              playerState === YT.PlayerState.PLAYING ||
              playerState === YT.PlayerState.BUFFERING;

            usePlaybackStore.getState().setIsPlaying(isPlaying);

            if (playerState !== YT.PlayerState.ENDED) {
              return;
            }

            const { loopMode } = usePlaybackStore.getState();

            // Single-video loop replays the current track without advancing.
            if (loopMode === "video") {
              event.target.seekTo(0, true);
              event.target.playVideo();
              return;
            }

            usePlaybackStore.getState().nextTrack();
          },
        },
      });

      playerRef.current = player;
    });

    return () => {
      cancelled = true;
      const player = playerRef.current;
      playerRef.current = null;

      try {
        player?.destroy();
      } catch {
        // Ignore destroy errors during unmount.
      }
    };
    // The player is created once; track changes are handled below.
  }, []);

  // Load a new video when the current video id changes (after the player is ready).
  useEffect(() => {
    if (!isReady || !currentVideoId) {
      return;
    }

    const player = playerRef.current;

    if (!player) {
      return;
    }

    // Skip the initial video — it was already loaded when the player was created.
    if (currentVideoId === initialVideoIdRef.current) {
      return;
    }

    player.loadVideoById(currentVideoId);
  }, [currentVideoId, isReady]);

  // Pause when a pause is requested (e.g. sleep timer expiry).
  useEffect(() => {
    if (pauseToken === 0) {
      return;
    }

    playerRef.current?.pauseVideo();
  }, [pauseToken]);

  // Resume when playback is requested (e.g. the play/pause toggle button).
  useEffect(() => {
    if (playToken === 0) {
      return;
    }

    playerRef.current?.playVideo();
  }, [playToken]);

  // Seek when requested (e.g. clicking the TTPlayer progress bar). Reads
  // currentTime from the store — seekTo sets it optimistically before bumping
  // this token, so we always seek to the latest requested position.
  useEffect(() => {
    if (seekToken === 0) {
      return;
    }

    const player = playerRef.current;

    if (!player) {
      return;
    }

    player.seekTo(usePlaybackStore.getState().currentTime, true);
  }, [seekToken]);

  // Track the current playback time so sessions can resume from the right spot.
  useEffect(() => {
    if (!isReady) {
      return undefined;
    }

    const intervalId = window.setInterval(() => {
      const player = playerRef.current;

      if (!player) {
        return;
      }

      usePlaybackStore.getState().setCurrentTime(player.getCurrentTime());

      // Duration is stable after load; refreshing it each tick is cheap and
      // catches track changes without extra wiring.
      const duration = player.getDuration();

      if (typeof duration === "number" && Number.isFinite(duration) && duration > 0) {
        usePlaybackStore.getState().setDuration(duration);
      }
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, [isReady]);

  return (
    <div className="overflow-hidden rounded-3xl border border-border/70 bg-muted/40 shadow-sm">
      <div className="aspect-video w-full [&_iframe]:size-full [&_iframe]:border-0">
        {currentVideoId ? (
          <div ref={containerRef} className="size-full" />
        ) : (
          <Skeleton className="size-full rounded-none" />
        )}
      </div>
    </div>
  );
}
