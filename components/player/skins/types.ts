import type { ComponentType } from "react";

import type { LoopMode } from "@/types/playback";
import type { Playlist, PlaylistItem } from "@/types/playlist";

/**
 * Registered player skins. A skin renders the "now playing" surface (video or a
 * skin-specific visual like a vinyl disc / LCD) plus the shared meta + controls.
 * Skins are orthogonal to both the color scheme and the page theme.
 */
export type PlayerSkin = "default" | "netease-vinyl" | "tt-player";

/**
 * Props every player skin receives. State is passed in (strategy pattern per
 * decision 4.4); the default skin delegates meta/controls to the existing
 * store-reading components, while the vinyl / TTPlayer skins build their own
 * visuals and reuse `<PlayerControls />` for the action bar.
 *
 * Note: each skin renders its own `<PlayerIframe />`. Switching skins remounts
 * the YouTube player — the store's `currentTime` is seeked on the new player's
 * `onReady`, so playback resumes near-seamlessly. Acceptable for an
 * experiment-tolerant site; avoids portal gymnastics.
 */
export type PlayerSkinProps = {
  playlist: Playlist;
  currentItem: PlaylistItem | null;
  currentIndex: number;
  trackCount: number;
  loopMode: LoopMode;
  isPlaying: boolean;
  onPrev: () => void;
  onNext: () => void;
  onReshuffle: () => void;
  onLoopModeCycle: () => void;
};

export type PlayerSkinComponent = ComponentType<PlayerSkinProps>;
