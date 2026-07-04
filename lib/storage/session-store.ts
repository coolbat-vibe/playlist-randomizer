/** localStorage helpers for saving playback sessions. */

import type { PlaybackSession } from "@/types/playback";

const STORAGE_KEY = "playback-session";

function canUseStorage(): boolean {
  return typeof window !== "undefined";
}

export function saveSession(session: PlaybackSession): void {
  if (!canUseStorage()) {
    return;
  }

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
  } catch {
    // Ignore storage write failures.
  }
}

export function loadSession(): PlaybackSession | null {
  if (!canUseStorage()) {
    return null;
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);

    if (!raw) {
      return null;
    }

    return JSON.parse(raw) as PlaybackSession;
  } catch {
    return null;
  }
}

export function clearSession(): void {
  if (!canUseStorage()) {
    return;
  }

  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage removal failures.
  }
}
