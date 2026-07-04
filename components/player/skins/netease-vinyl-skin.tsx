"use client";

import Image from "next/image";

import { PlayerControls } from "@/components/player/player-controls";
import { PlayerIframe } from "@/components/player/player-iframe";
import { PlayerMeta } from "@/components/player/player-meta";
import type { PlayerSkinProps } from "@/components/player/skins/types";

/**
 * NetEase-cloud-music-style skin: a rotating vinyl record whose centre label is
 * the current track's thumbnail. The YouTube iframe is mounted but visually
 * hidden (it stays the audio source); the vinyl is the now-playing visual.
 *
 * The disc spins via a CSS keyframe; `animation-play-state` freezes it at its
 * current angle when paused (no jump back to 0°). Meta + controls reuse the
 * shared store-reading components for consistency with the default skin.
 */
export function NeteaseVinylSkin({
  playlist,
  currentItem,
  isPlaying,
}: PlayerSkinProps) {
  const thumbnail = currentItem?.thumbnail ?? playlist.thumbnail ?? null;
  const labelAlt = currentItem?.title ?? playlist.title;

  return (
    <div className="space-y-4 lg:min-w-0">
      <div className="relative mx-auto aspect-square w-full max-w-sm">
        {/* Hidden audio source: the YouTube player stays mounted and full-size
            so it keeps playing, but it's invisible and non-interactive. */}
        <div
          className="absolute inset-0 -z-10 opacity-0"
          aria-hidden="true"
          style={{ pointerEvents: "none" }}
        >
          <PlayerIframe />
        </div>

        {/* Floor shadow for the disc. */}
        <div
          aria-hidden="true"
          className="absolute left-1/2 top-[52%] h-6 w-3/4 -translate-x-1/2 rounded-full bg-black/40 blur-xl"
        />

        {/* Spinning vinyl disc. */}
        <div
          className="absolute inset-0 rounded-full shadow-[0_8px_30px_rgba(0,0,0,0.5),inset_0_0_0_1px_rgba(255,255,255,0.06)]"
          style={{
            animation: "vinyl-spin 8s linear infinite",
            animationPlayState: isPlaying ? "running" : "paused",
            background:
              "repeating-radial-gradient(circle at center, #161616 0px, #0a0a0a 1px, #161616 2px, #0a0a0a 3px), conic-gradient(from 0deg, rgba(255,255,255,0.05), transparent 25%, rgba(255,255,255,0.04) 50%, transparent 75%, rgba(255,255,255,0.05))",
            backgroundBlendMode: "screen",
          }}
        >
          {/* Centre label = track thumbnail. */}
          <div className="absolute left-1/2 top-1/2 size-1/3 -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-full ring-4 ring-black/70 ring-offset-2 ring-offset-transparent">
            {thumbnail ? (
              <Image
                src={thumbnail}
                alt={labelAlt}
                fill
                sizes="160px"
                className="object-cover"
                unoptimized
              />
            ) : (
              <div className="size-full bg-linear-to-br from-rose-500/40 to-rose-900" />
            )}
          </div>

          {/* Centre spindle hole. */}
          <div className="absolute left-1/2 top-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-zinc-300 shadow-inner" />
        </div>

        {/* Tonearm — rests on the record while playing, lifts off when paused.
            Pivots from the top-right; rotation is eased so it reads as a
            mechanical arm dropping onto / lifting off the disc. */}
        <div className="pointer-events-none absolute inset-0 z-20">
          {/* Pivot + counterweight base. */}
          <div className="absolute right-[3%] top-[6%] size-7 rounded-full bg-[radial-gradient(circle_at_30%_30%,#e4e4e7,#52525b)] shadow-lg ring-2 ring-zinc-800/40" />
          {/* Arm body, swings down onto the record when playing, lifts off when
              paused. Positive CSS rotation about the top-right pivot lifts the
              left tip UP (off the record); negative drops it DOWN onto the
              groove — so playing uses a negative angle, paused a positive one. */}
          <div
            className="absolute right-[6%] top-[11%] origin-top-right transition-transform duration-700 ease-[cubic-bezier(0.34,1.15,0.64,1)]"
            style={{ transform: `rotate(${isPlaying ? -20 : 30}deg)` }}
          >
            <div className="relative h-2 w-28 rounded-full bg-linear-to-l from-zinc-600 via-zinc-300 to-zinc-400 shadow-md">
              {/* Cartridge + stylus at the left tip. The stylus has a nested
                  transition: when the arm drops onto the groove (playing) it
                  settles with a tiny secondary dip — reads as the needle
                  seating into the groove rather than landing rigid. The
                  longer duration + delay make it trail the arm's swing. */}
              <div className="absolute -left-1 top-1/2 flex h-3.5 w-7 -translate-y-1/2 items-end rounded-sm bg-zinc-800 shadow">
                <div
                  className="ml-2 w-0.5 rounded-full bg-zinc-200 transition-transform duration-500 ease-out"
                  style={{
                    height: "0.5rem",
                    transform: `translateY(${isPlaying ? "100%" : "60%"})`,
                    transitionDelay: isPlaying ? "250ms" : "0ms",
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <PlayerMeta />
      <PlayerControls />
    </div>
  );
}
