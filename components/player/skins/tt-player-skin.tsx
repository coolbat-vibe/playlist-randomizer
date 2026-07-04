"use client";

import { useRef } from "react";

import { PlayerControls } from "@/components/player/player-controls";
import { PlayerIframe } from "@/components/player/player-iframe";
import { PlayerMeta } from "@/components/player/player-meta";
import type { PlayerSkinProps } from "@/components/player/skins/types";
import { usePlaybackStore } from "@/store/playback-store";

const SPECTRUM_BARS = 32;

/** Format seconds as mm:ss. Falls back to 00:00 for invalid values. */
function formatTime(seconds: number): string {
  const safe = Number.isFinite(seconds) && seconds > 0 ? seconds : 0;
  const minutes = Math.floor(safe / 60);
  const secs = Math.floor(safe % 60);
  return `${String(minutes).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

/**
 * 千千静听-inspired skin: a dark LCD panel with a fake audio spectrum, an
 * amber/green now-playing readout, and a seekable progress bar with time
 * readout. A real spectrum is impossible (the YouTube iframe is cross-origin
 * — decision 4.3), so the bars are decorative CSS animations on deterministic,
 * detuned timings so they never sync into a mechanical pattern.
 *
 * When paused the bars freeze at their current height
 * (`animation-play-state: paused`), matching how the vinyl skin freezes its
 * rotation. The YouTube iframe stays mounted + hidden as the audio source.
 */
export function TtPlayerSkin({
  playlist,
  currentItem,
  currentIndex,
  trackCount,
  isPlaying,
}: PlayerSkinProps) {
  const title = currentItem?.title ?? playlist.title;
  const currentTime = usePlaybackStore((state) => state.currentTime);
  const duration = usePlaybackStore((state) => state.duration);
  const seekTo = usePlaybackStore((state) => state.seekTo);

  const barRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);

  const progressPercent =
    duration > 0 ? Math.min(100, Math.max(0, (currentTime / duration) * 100)) : 0;

  const seekToClientX = (clientX: number) => {
    const bar = barRef.current;

    if (!bar || duration <= 0) {
      return;
    }

    const rect = bar.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    seekTo(ratio * duration);
  };

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    event.currentTarget.setPointerCapture(event.pointerId);
    seekToClientX(event.clientX);
  };

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) {
      return;
    }

    seekToClientX(event.clientX);
  };

  const onPointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    draggingRef.current = false;

    try {
      event.currentTarget.releasePointerCapture(event.pointerId);
    } catch {
      // Ignore release errors if the pointer was already released.
    }
  };

  return (
    <div className="space-y-4 lg:min-w-0">
      <div className="relative overflow-hidden rounded-2xl border border-zinc-700/80 bg-zinc-950 p-4 shadow-[inset_0_2px_18px_rgba(0,0,0,0.8)] sm:p-5">
        {/* Hidden audio source. */}
        <div
          className="absolute inset-0 -z-10 opacity-0"
          aria-hidden="true"
          style={{ pointerEvents: "none" }}
        >
          <PlayerIframe />
        </div>

        {/* LCD bezel sheen. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(255,255,255,0.06),transparent_30%,transparent_70%,rgba(0,0,0,0.4))]"
        />

        {/* Now-playing readout. */}
        <div className="relative mb-3 flex items-center justify-between gap-3 font-mono text-[11px] uppercase tracking-[0.2em] text-emerald-300/90">
          <span className="flex items-center gap-1.5">
            <span className={isPlaying ? "animate-pulse" : ""}>▶</span>
            <span className="hidden sm:inline">Now Playing</span>
          </span>
          <span className="tabular-nums text-emerald-300/60">
            {trackCount > 0 ? `${String(currentIndex + 1).padStart(2, "0")}` : "--"}
            <span className="mx-1 opacity-50">/</span>
            {String(trackCount).padStart(2, "0")}
          </span>
        </div>

        {/* Scrolling/shrunk title line. */}
        <div className="relative mb-3 truncate font-mono text-sm font-semibold text-amber-300">
          {title}
        </div>

        {/* LCD status strip — a 3-band EQ + a fake bitrate/samplerate readout.
            Pure decoration to sell the vintage hardware look; the EQ bars are
            static (the live spectrum is the animated row below). */}
        <div className="relative mb-3 flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.15em] text-emerald-300/70">
          <span className="flex items-center gap-1" aria-hidden="true">
            <span className="opacity-60">EQ</span>
            {[
              { label: "LO", h: "40%" },
              { label: "MD", h: isPlaying ? "75%" : "45%" },
              { label: "HI", h: isPlaying ? "90%" : "35%" },
            ].map((band) => (
              <span key={band.label} className="flex flex-col items-center gap-0.5">
                <span className="flex h-3 w-1.5 items-end overflow-hidden rounded-sm bg-emerald-400/20">
                  <span
                    className="w-full rounded-sm bg-emerald-400 transition-all duration-700 ease-out"
                    style={{ height: band.h }}
                  />
                </span>
                <span className="text-[7px] opacity-60">{band.label}</span>
              </span>
            ))}
          </span>
          <span className="h-3 w-px bg-emerald-400/20" aria-hidden="true" />
          <span className="tabular-nums">320 kbps</span>
          <span className="tabular-nums opacity-70">44.1 kHz</span>
          <span className="tabular-nums opacity-50">STÉREO</span>
        </div>

        {/* Fake spectrum. */}
        <div
          className="relative flex h-16 items-end gap-[2px]"
          role="img"
          aria-label="Audio spectrum visualization (decorative)"
        >
          {Array.from({ length: SPECTRUM_BARS }).map((_, i) => {
            // Deterministic pseudo-random so the pattern is stable across
            // renders but visually organic — no two adjacent bars share a phase.
            const dur = 0.5 + ((i * 7) % 5) * 0.12;
            const delay = ((i * 13) % 11) * 0.09;
            const minH = 0.25 + ((i * 5) % 4) * 0.12;
            return (
              <div
                key={i}
                className="animate-spectrum h-full flex-1 min-w-[3px] rounded-t-sm bg-linear-to-t from-emerald-500 to-cyan-300"
                style={
                  {
                    animationDuration: `${dur}s`,
                    animationDelay: `${delay}s`,
                    animationPlayState: isPlaying ? "running" : "paused",
                    "--bar-min": minH,
                  } as React.CSSProperties
                }
              />
            );
          })}
        </div>

        {/* Tiny baseline ruler for the LCD look. */}
        <div
          aria-hidden="true"
          className="mt-1 h-px w-full bg-emerald-400/20"
        />

        {/* Progress bar + time readout — click or drag to seek. */}
        <div className="relative mt-3 flex items-center gap-3 font-mono text-[11px] tabular-nums text-emerald-300/80">
          <span className="min-w-[34px] text-right">{formatTime(currentTime)}</span>
          <div
            ref={barRef}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            className="group relative h-1.5 flex-1 cursor-pointer rounded-full bg-emerald-400/15"
            role="slider"
            aria-label="Seek"
            aria-valuemin={0}
            aria-valuemax={Math.round(duration)}
            aria-valuenow={Math.round(currentTime)}
            aria-valuetext={`${formatTime(currentTime)} of ${formatTime(duration)}`}
          >
            <div
              className="absolute inset-y-0 left-0 rounded-full bg-emerald-400 transition-[width] duration-150 ease-linear"
              style={{ width: `${progressPercent}%` }}
            />
            <div
              className="absolute top-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-emerald-200 opacity-0 shadow transition-opacity duration-150 group-hover:opacity-100"
              style={{ left: `${progressPercent}%` }}
            />
          </div>
          <span className="min-w-[40px]">
            -{formatTime(Math.max(0, duration - currentTime))}
          </span>
        </div>
      </div>

      <PlayerMeta />
      <PlayerControls />
    </div>
  );
}
