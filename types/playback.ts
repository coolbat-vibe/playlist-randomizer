/** Playback session and store state types. */

import type { Playlist, PlaylistItem } from "./playlist";

export type LoopMode = "off" | "video" | "playlist";

export type PlaybackSession = {
  playlistId: string;
  shuffleSeed: string;
  currentIndex: number;
  currentVideoId: string;
  currentTime: number;
  loopMode: LoopMode;
  updatedAt: string;
};

export type PlaybackState = {
  playlist: Playlist | null;
  items: PlaylistItem[];
  shuffledItems: PlaylistItem[];
  shuffleSeed: string | null;
  currentIndex: number;
  currentVideoId: string | null;
  currentTime: number;
  loopMode: LoopMode;
  isLoading: boolean;
  error: string | null;
  sleepTimerEnd: number | null;
  /** True while the YouTube player is in PLAYING or BUFFERING state. */
  isPlaying: boolean;
  /** Total duration of the current video (seconds), from the YT player. */
  duration: number;
  /** Monotonic counter bumped to request the player to pause (e.g. sleep timer). */
  pauseToken: number;
  /** Monotonic counter bumped to request the player to resume playback. */
  playToken: number;
  /** Monotonic counter bumped to request the player to seek to `currentTime`. */
  seekToken: number;
};
