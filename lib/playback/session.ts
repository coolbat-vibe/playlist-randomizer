/** Pure helpers for building serializable playback session snapshots. */

import type { PlaybackSession, PlaybackState } from "@/types/playback";

/**
 * Build a serializable playback session snapshot from the current store state.
 * Returns `null` when the state is not yet ready to be persisted.
 */
export function createSessionSnapshot(
  state: PlaybackState,
  playlistId: string,
): PlaybackSession | null {
  if (!state.shuffleSeed || !state.currentVideoId) {
    return null;
  }

  return {
    playlistId,
    shuffleSeed: state.shuffleSeed,
    currentIndex: state.currentIndex,
    currentVideoId: state.currentVideoId,
    currentTime: state.currentTime,
    loopMode: state.loopMode,
    updatedAt: new Date().toISOString(),
  };
}
