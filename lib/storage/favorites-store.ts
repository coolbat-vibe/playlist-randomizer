/** localStorage CRUD helpers for favorite playlists. */

import type { FavoriteItem } from "@/types/favorites";

const STORAGE_KEY = "playlist-favorites";

function canUseStorage(): boolean {
  return typeof window !== "undefined";
}

function readFavorites(): FavoriteItem[] {
  if (!canUseStorage()) {
    return [];
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);

    if (!raw) {
      return [];
    }

    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as FavoriteItem[]) : [];
  } catch {
    return [];
  }
}

function writeFavorites(items: FavoriteItem[]): void {
  if (!canUseStorage()) {
    return;
  }

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage write failures.
  }
}

export function getFavorites(): FavoriteItem[] {
  return readFavorites();
}

export function addFavorite(item: FavoriteItem): void {
  const nextItems = [item, ...readFavorites().filter((entry) => entry.playlistId !== item.playlistId)];
  writeFavorites(nextItems);
}

export function removeFavorite(playlistId: string): void {
  writeFavorites(readFavorites().filter((entry) => entry.playlistId !== playlistId));
}

export function isFavorite(playlistId: string): boolean {
  return readFavorites().some((entry) => entry.playlistId === playlistId);
}
