/** localStorage cache for fetched playlist items, to avoid refetching on resume. */

import type { Playlist, PlaylistItem } from "@/types/playlist";
import { resolveThumbnail } from "./thumbnail";

const CACHE_KEY = "playlist-cache";
const CACHE_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

type PlaylistCacheEntry = {
  playlist: Playlist;
  items: PlaylistItem[];
  fetchedAt: number;
};

type PlaylistCache = Record<string, PlaylistCacheEntry>;

function canUseStorage(): boolean {
  return typeof window !== "undefined";
}

function readCache(): PlaylistCache {
  if (!canUseStorage()) {
    return {};
  }

  try {
    const raw = window.localStorage.getItem(CACHE_KEY);

    if (!raw) {
      return {};
    }

    const parsed = JSON.parse(raw) as unknown;

    return parsed && typeof parsed === "object"
      ? (parsed as PlaylistCache)
      : {};
  } catch {
    return {};
  }
}

function writeCache(cache: PlaylistCache): void {
  if (!canUseStorage()) {
    return;
  }

  try {
    window.localStorage.setItem(CACHE_KEY, JSON.stringify(cache));
  } catch {
    // Ignore write failures (e.g. quota exceeded).
  }
}

export function getPlaylistCache(
  playlistId: string,
): { playlist: Playlist; items: PlaylistItem[] } | null {
  const cache = readCache();
  const entry = cache[playlistId];

  if (!entry) {
    return null;
  }

  if (Date.now() - entry.fetchedAt > CACHE_TTL_MS) {
    // Expired — drop the entry so the next fetch refetches fresh data.
    const next = { ...cache };
    delete next[playlistId];
    writeCache(next);

    return null;
  }

  // Backfill empty thumbnails for entries written before the data-layer
  // fallback existed (deleted/private videos came back with ""). Uses the
  // item's videoId to build the always-available hqdefault URL. This also
  // future-proofs against any other writer that skipped the fallback.
  const items = entry.items.map((item) => ({
    ...item,
    thumbnail: resolveThumbnail(item.thumbnail, item.videoId),
  }));
  const playlist: Playlist = {
    ...entry.playlist,
    thumbnail: entry.playlist.thumbnail || items[0]?.thumbnail || "",
  };

  return { playlist, items };
}

export function setPlaylistCache(playlist: Playlist, items: PlaylistItem[]): void {
  const cache = readCache();
  cache[playlist.id] = { playlist, items, fetchedAt: Date.now() };
  writeCache(cache);
}

export function removePlaylistCache(playlistId: string): void {
  const cache = readCache();

  if (!(playlistId in cache)) {
    return;
  }

  const next = { ...cache };
  delete next[playlistId];
  writeCache(next);
}

export function clearPlaylistCache(): void {
  if (!canUseStorage()) {
    return;
  }

  try {
    window.localStorage.removeItem(CACHE_KEY);
  } catch {
    // Ignore removal failures.
  }
}
