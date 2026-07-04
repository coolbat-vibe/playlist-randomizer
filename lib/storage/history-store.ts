/** localStorage CRUD helpers for recent playlist history. */

import type { HistoryItem } from "@/types/favorites";

const STORAGE_KEY = "playlist-history";
const MAX_HISTORY_ITEMS = 20;

function canUseStorage(): boolean {
  return typeof window !== "undefined";
}

function readHistory(): HistoryItem[] {
  if (!canUseStorage()) {
    return [];
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);

    if (!raw) {
      return [];
    }

    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as HistoryItem[]) : [];
  } catch {
    return [];
  }
}

function writeHistory(items: HistoryItem[]): void {
  if (!canUseStorage()) {
    return;
  }

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage write failures.
  }
}

export function getHistory(): HistoryItem[] {
  return readHistory();
}

export function addToHistory(item: HistoryItem): void {
  const nextItems = [item, ...readHistory().filter((entry) => entry.playlistId !== item.playlistId)].slice(
    0,
    MAX_HISTORY_ITEMS,
  );

  writeHistory(nextItems);
}

export function removeFromHistory(playlistId: string): void {
  writeHistory(readHistory().filter((entry) => entry.playlistId !== playlistId));
}

export function clearHistory(): void {
  if (!canUseStorage()) {
    return;
  }

  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage removal failures.
  }
}
