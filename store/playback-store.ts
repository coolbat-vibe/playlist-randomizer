/** Zustand playback store for playlist session state. */

import { create } from "zustand";

import { clampIndex } from "@/lib/playback/utils";
import { generateSeed, seededShuffle } from "@/lib/shuffle/engine";
import type { LoopMode, PlaybackSession, PlaybackState } from "@/types/playback";
import type { Playlist, PlaylistItem } from "@/types/playlist";

type PlaybackActions = {
  loadPlaylist: (playlist: Playlist, items: PlaylistItem[]) => void;
  /** Load a playlist and restore a prior session's shuffle + position. */
  loadPlaylistFromSession: (
    playlist: Playlist,
    items: PlaylistItem[],
    session: PlaybackSession,
  ) => void;
  /** Load a playlist with an externally-supplied shuffle seed + start index
      (used by the share-URL restore flow, which has no full session). */
  loadPlaylistWithSeed: (
    playlist: Playlist,
    items: PlaylistItem[],
    seed: string,
    startIndex?: number,
  ) => void;
  addPlaylist: (playlist: Playlist, items: PlaylistItem[]) => void;
  removePlaylist: (playlistId: string) => void;
  clearPlaylists: () => void;
  setCurrentIndex: (index: number) => void;
  setCurrentTime: (time: number) => void;
  nextTrack: () => void;
  prevTrack: () => void;
  reshuffle: () => void;
  setLoopMode: (mode: LoopMode) => void;
  setError: (error: string | null) => void;
  setLoading: (isLoading: boolean) => void;
  setSleepTimer: (timestamp: number | null) => void;
  setIsPlaying: (isPlaying: boolean) => void;
  setDuration: (duration: number) => void;
  seekTo: (time: number) => void;
  pause: () => void;
  play: () => void;
  reset: () => void;
};

type PlaybackStore = PlaybackState & {
  playlists: Playlist[];
} & PlaybackActions;

const initialState: PlaybackState & { playlists: Playlist[] } = {
  playlist: null,
  playlists: [],
  items: [],
  shuffledItems: [],
  shuffleSeed: null,
  currentIndex: 0,
  currentVideoId: null,
  currentTime: 0,
  loopMode: "off",
  isLoading: false,
  error: null,
  sleepTimerEnd: null,
  isPlaying: false,
  duration: 0,
  pauseToken: 0,
  playToken: 0,
  seekToken: 0,
};

const playlistItemsRegistry = new Map<string, PlaylistItem[]>();

function getVideoIdAtIndex(items: PlaylistItem[], index: number): string | null {
  return items[index]?.videoId ?? null;
}

function setPlaylistRegistry(playlistId: string, items: PlaylistItem[]) {
  playlistItemsRegistry.set(playlistId, items);
}

function resetPlaylistRegistry() {
  playlistItemsRegistry.clear();
}

function getNextPlaybackState(
  shuffledItems: PlaylistItem[],
  currentVideoId: string | null,
  currentIndex: number,
) {
  const preservedIndex = currentVideoId
    ? shuffledItems.findIndex((item) => item.videoId === currentVideoId)
    : -1;

  if (preservedIndex >= 0) {
    return {
      currentIndex: preservedIndex,
      currentVideoId,
      preservedCurrent: true,
    };
  }

  const nextIndex = clampIndex(currentIndex, shuffledItems.length);

  return {
    currentIndex: nextIndex,
    currentVideoId: getVideoIdAtIndex(shuffledItems, nextIndex),
    preservedCurrent: false,
  };
}

export const usePlaybackStore = create<PlaybackStore>((set, get) => ({
  ...initialState,

  loadPlaylist: (playlist, items) => {
    resetPlaylistRegistry();
    setPlaylistRegistry(playlist.id, items);

    const shuffleSeed = generateSeed();
    const shuffledItems = seededShuffle(items, shuffleSeed);

    set({
      playlist,
      playlists: [playlist],
      items,
      shuffledItems,
      shuffleSeed,
      currentIndex: 0,
      currentVideoId: getVideoIdAtIndex(shuffledItems, 0),
      currentTime: 0,
      error: null,
      isLoading: false,
    });
  },

  loadPlaylistFromSession: (playlist, items, session) => {
    resetPlaylistRegistry();
    setPlaylistRegistry(playlist.id, items);

    const shuffledItems = seededShuffle(items, session.shuffleSeed);
    const restoredIndex = clampIndex(session.currentIndex, shuffledItems.length);

    set({
      playlist,
      playlists: [playlist],
      items,
      shuffledItems,
      shuffleSeed: session.shuffleSeed,
      currentIndex: restoredIndex,
      currentVideoId: getVideoIdAtIndex(shuffledItems, restoredIndex),
      currentTime: Math.max(session.currentTime, 0),
      loopMode: session.loopMode,
      error: null,
      isLoading: false,
    });
  },

  loadPlaylistWithSeed: (playlist, items, seed, startIndex) => {
    resetPlaylistRegistry();
    setPlaylistRegistry(playlist.id, items);

    const shuffledItems = seededShuffle(items, seed);
    const restoredIndex = clampIndex(startIndex ?? 0, shuffledItems.length);

    set({
      playlist,
      playlists: [playlist],
      items,
      shuffledItems,
      shuffleSeed: seed,
      currentIndex: restoredIndex,
      currentVideoId: getVideoIdAtIndex(shuffledItems, restoredIndex),
      currentTime: 0,
      error: null,
      isLoading: false,
    });
  },

  addPlaylist: (playlist, items) => {
    const { items: existingItems, playlists } = get();

    if (playlists.some((existingPlaylist) => existingPlaylist.id === playlist.id)) {
      return;
    }

    setPlaylistRegistry(playlist.id, items);

    const nextPlaylists = [...playlists, playlist];
    const mergedItems = [...existingItems, ...items];
    const shuffleSeed = generateSeed();
    const shuffledItems = seededShuffle(mergedItems, shuffleSeed);

    set({
      playlist: nextPlaylists[0] ?? playlist,
      playlists: nextPlaylists,
      items: mergedItems,
      shuffledItems,
      shuffleSeed,
      currentIndex: 0,
      currentVideoId: getVideoIdAtIndex(shuffledItems, 0),
      currentTime: 0,
      error: null,
      isLoading: false,
    });
  },

  removePlaylist: (playlistId) => {
    const {
      currentIndex,
      currentTime,
      currentVideoId,
      items,
      playlists,
      shuffleSeed,
      shuffledItems,
    } = get();

    if (!playlists.some((playlist) => playlist.id === playlistId)) {
      return;
    }

    const removedItems = playlistItemsRegistry.get(playlistId) ?? [];
    const removedItemIds = new Set(removedItems.map((item) => item.id));

    playlistItemsRegistry.delete(playlistId);

    const nextPlaylists = playlists.filter((playlist) => playlist.id !== playlistId);

    if (nextPlaylists.length === 0) {
      resetPlaylistRegistry();
      set(initialState);
      return;
    }

    const nextItems = items.filter((item) => !removedItemIds.has(item.id));
    const nextShuffledItems = shuffledItems.filter((item) => !removedItemIds.has(item.id));
    const nextPlaybackState = getNextPlaybackState(nextShuffledItems, currentVideoId, currentIndex);

    set({
      playlist: nextPlaylists[0] ?? null,
      playlists: nextPlaylists,
      items: nextItems,
      shuffledItems: nextShuffledItems,
      shuffleSeed,
      currentIndex: nextPlaybackState.currentIndex,
      currentVideoId: nextPlaybackState.currentVideoId,
      currentTime: nextPlaybackState.preservedCurrent ? currentTime : 0,
      error: null,
      isLoading: false,
    });
  },

  clearPlaylists: () => {
    resetPlaylistRegistry();
    set(initialState);
  },

  setCurrentIndex: (index) => {
    const { shuffledItems } = get();
    const nextIndex = clampIndex(index, shuffledItems.length);

    set({
      currentIndex: nextIndex,
      currentVideoId: getVideoIdAtIndex(shuffledItems, nextIndex),
    });
  },

  setCurrentTime: (time) => {
    set({ currentTime: time });
  },

  nextTrack: () => {
    const { currentIndex, loopMode, shuffledItems } = get();
    const lastIndex = shuffledItems.length - 1;

    if (lastIndex < 0) {
      return;
    }

    // Single-video looping is handled by the player on track end; advancing
    // manually always moves to the next track.
    const nextIndex = currentIndex + 1;

    if (nextIndex > lastIndex) {
      if (loopMode === "playlist") {
        set({
          currentIndex: 0,
          currentVideoId: getVideoIdAtIndex(shuffledItems, 0),
          currentTime: 0,
        });
      }

      return;
    }

    set({
      currentIndex: nextIndex,
      currentVideoId: getVideoIdAtIndex(shuffledItems, nextIndex),
      currentTime: 0,
    });
  },

  prevTrack: () => {
    const { currentIndex, loopMode, shuffledItems } = get();
    const lastIndex = shuffledItems.length - 1;

    if (lastIndex < 0) {
      return;
    }

    const prevIndex = currentIndex - 1;

    if (prevIndex < 0) {
      if (loopMode === "playlist") {
        set({
          currentIndex: lastIndex,
          currentVideoId: getVideoIdAtIndex(shuffledItems, lastIndex),
          currentTime: 0,
        });
      } else {
        set({
          currentIndex: 0,
          currentVideoId: getVideoIdAtIndex(shuffledItems, 0),
          currentTime: 0,
        });
      }

      return;
    }

    set({
      currentIndex: prevIndex,
      currentVideoId: getVideoIdAtIndex(shuffledItems, prevIndex),
      currentTime: 0,
    });
  },

  reshuffle: () => {
    const { items } = get();
    const shuffleSeed = generateSeed();
    const shuffledItems = seededShuffle(items, shuffleSeed);

    set({
      shuffledItems,
      shuffleSeed,
      currentIndex: 0,
      currentVideoId: getVideoIdAtIndex(shuffledItems, 0),
      currentTime: 0,
    });
  },

  setLoopMode: (mode) => {
    set({ loopMode: mode });
  },

  setError: (error) => {
    set({ error });
  },

  setLoading: (isLoading) => {
    set({ isLoading });
  },

  setSleepTimer: (timestamp) => {
    set({ sleepTimerEnd: timestamp });
  },

  setIsPlaying: (isPlaying) => {
    set({ isPlaying });
  },

  setDuration: (duration) => {
    set({ duration });
  },

  seekTo: (time) => {
    // Optimistically set currentTime so the progress bar jumps instantly;
    // bumping seekToken makes the iframe seek. The next 1s poll overwrites
    // currentTime with the real position, correcting any drift.
    set((state) => ({ currentTime: time, seekToken: state.seekToken + 1 }));
  },

  pause: () => {
    set((state) => ({ pauseToken: state.pauseToken + 1 }));
  },

  play: () => {
    set((state) => ({ playToken: state.playToken + 1 }));
  },

  reset: () => {
    resetPlaylistRegistry();
    set(initialState);
  },
}));
