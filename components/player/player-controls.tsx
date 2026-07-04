"use client";

import { useEffect, useState } from "react";
import { Check, Pause, Play, Repeat, Repeat1, Share2, Shuffle, SkipBack, SkipForward } from "lucide-react";

import { Button } from "@/components/ui/button";
import { SleepTimer } from "@/components/player/sleep-timer";
import { encodeShareUrl } from "@/lib/share/url-encoder";
import { cn } from "@/lib/utils";
import { usePlaybackStore } from "@/store/playback-store";
import type { LoopMode } from "@/types/playback";

function getNextLoopMode(mode: LoopMode): LoopMode {
  if (mode === "off") {
    return "video";
  }

  if (mode === "video") {
    return "playlist";
  }

  return "off";
}

export function PlayerControls() {
  const playlist = usePlaybackStore((state) => state.playlist);
  const currentIndex = usePlaybackStore((state) => state.currentIndex);
  const shuffledItems = usePlaybackStore((state) => state.shuffledItems);
  const shuffleSeed = usePlaybackStore((state) => state.shuffleSeed);
  const loopMode = usePlaybackStore((state) => state.loopMode);
  const isPlaying = usePlaybackStore((state) => state.isPlaying);
  const prevTrack = usePlaybackStore((state) => state.prevTrack);
  const nextTrack = usePlaybackStore((state) => state.nextTrack);
  const reshuffle = usePlaybackStore((state) => state.reshuffle);
  const setLoopMode = usePlaybackStore((state) => state.setLoopMode);
  const pause = usePlaybackStore((state) => state.pause);
  const play = usePlaybackStore((state) => state.play);
  const [copied, setCopied] = useState(false);

  const hasPlaylist = Boolean(playlist && shuffledItems.length > 0);
  const canShare = Boolean(playlist?.id && shuffleSeed && shuffledItems.length > 0);
  const trackCount = shuffledItems.length;
  const loopIsActive = loopMode !== "off";
  const LoopIcon = loopMode === "video" ? Repeat1 : Repeat;

  useEffect(() => {
    if (!copied) {
      return undefined;
    }

    const timeoutId = window.setTimeout(() => {
      setCopied(false);
    }, 1500);

    return () => window.clearTimeout(timeoutId);
  }, [copied]);

  // Spacebar toggles play/pause. Skipped when the user is typing into an
  // input/textarea/select/contentEditable (so the space goes to the field) and
  // when a button is focused (buttons activate on Space natively via click —
  // handling it here too would double-toggle the play/pause button). Also
  // prevents the page from scrolling on Space.
  useEffect(() => {
    if (!hasPlaylist) {
      return undefined;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.code !== "Space" && event.key !== " ") {
        return;
      }

      const active = document.activeElement as HTMLElement | null;

      if (active) {
        const tag = active.tagName;

        if (
          tag === "INPUT" ||
          tag === "TEXTAREA" ||
          tag === "SELECT" ||
          active.isContentEditable
        ) {
          return;
        }

        if (tag === "BUTTON") {
          return;
        }
      }

      event.preventDefault();

      if (isPlaying) {
        pause();
      } else {
        play();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [hasPlaylist, isPlaying, pause, play]);

  const handleShare = async () => {
    if (!playlist?.id || !shuffleSeed) {
      return;
    }

    try {
      const shareUrl = encodeShareUrl({
        playlistId: playlist.id,
        seed: shuffleSeed,
        startIndex: currentIndex,
      });

      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const ShareIcon = copied ? Check : Share2;
  const shareButtonStyle = copied
    ? {
        borderColor: "color-mix(in oklab, var(--chart-2) 40%, transparent)",
        backgroundColor: "color-mix(in oklab, var(--chart-2) 12%, transparent)",
        color: "var(--chart-2)",
      }
    : undefined;

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-border/70 bg-background/70 p-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="text-sm text-muted-foreground">
        Track {trackCount > 0 ? currentIndex + 1 : 0} of {trackCount}
      </div>

      <div className="flex flex-wrap items-center gap-2 sm:justify-end">
        <Button
          type="button"
          variant={isPlaying ? "default" : "outline"}
          disabled={!hasPlaylist}
          className="rounded-full"
          aria-label={isPlaying ? "Pause" : "Play"}
          aria-pressed={isPlaying}
          onClick={() => (isPlaying ? pause() : play())}
        >
          {isPlaying ? <Pause className="size-4" /> : <Play className="size-4" />}
          <span className="hidden sm:inline">{isPlaying ? "Pause" : "Play"}</span>
        </Button>

        <Button
          type="button"
          variant="outline"
          disabled={!hasPlaylist}
          className="rounded-full"
          onClick={prevTrack}
        >
          <SkipBack className="size-4" />
          <span className="hidden sm:inline">Previous</span>
        </Button>

        <Button
          type="button"
          variant="outline"
          disabled={!hasPlaylist}
          className="rounded-full"
          onClick={nextTrack}
        >
          <SkipForward className="size-4" />
          <span className="hidden sm:inline">Next</span>
        </Button>

        <Button
          type="button"
          variant="outline"
          disabled={!hasPlaylist}
          className="rounded-full"
          onClick={reshuffle}
        >
          <Shuffle className="size-4" />
          <span className="hidden sm:inline">Reshuffle</span>
        </Button>

        <Button
          type="button"
          variant="outline"
          disabled={!hasPlaylist}
          className={cn(
            "rounded-full",
            loopIsActive && "border-cyan-500/40 bg-cyan-500/10 text-cyan-600 dark:text-cyan-300",
          )}
          onClick={() => setLoopMode(getNextLoopMode(loopMode))}
        >
          <LoopIcon className="size-4" />
          <span className="hidden sm:inline">
            {loopMode === "off" ? "Loop off" : loopMode === "video" ? "Loop video" : "Loop playlist"}
          </span>
        </Button>

        <Button
          type="button"
          variant="outline"
          disabled={!canShare}
          aria-label={copied ? "Share link copied" : "Copy share link"}
          className={cn("rounded-full", copied && "hover:bg-transparent")}
          style={shareButtonStyle}
          onClick={handleShare}
        >
          <ShareIcon className="size-4" />
          <span className="hidden sm:inline" aria-live="polite">
            {copied ? "Copied!" : "Share"}
          </span>
        </Button>

        <SleepTimer />
      </div>
    </div>
  );
}
