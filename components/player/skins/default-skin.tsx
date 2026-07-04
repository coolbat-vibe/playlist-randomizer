"use client";

import { PlayerControls } from "@/components/player/player-controls";
import { PlayerIframe } from "@/components/player/player-iframe";
import { PlayerMeta } from "@/components/player/player-meta";
import type { PlayerSkinProps } from "@/components/player/skins/types";

/**
 * The default skin: the YouTube video is the hero (large, top), with the track
 * meta and the full controls bar beneath. This is the pre-skin layout, lifted
 * unchanged so the default experience is byte-for-byte identical.
 */
export function DefaultSkin({
  // Skin props are available for custom skins; the default delegates to the
  // store-reading subcomponents so nothing about its behaviour changes.
}: PlayerSkinProps) {
  return (
    <div className="space-y-4 lg:min-w-0">
      <PlayerIframe />
      <PlayerMeta />
      <PlayerControls />
    </div>
  );
}
