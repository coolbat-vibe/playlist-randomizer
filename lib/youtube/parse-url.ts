/** Helpers for extracting a YouTube playlist ID from user input. */

const PLAYLIST_ID_PATTERN = /^[A-Za-z0-9_-]{10,}$/;

function normalizeCandidateUrl(input: string): string {
  const trimmed = input.trim();

  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }

  if (/^(www\.)?(youtube\.com|youtu\.be)\//i.test(trimmed)) {
    return `https://${trimmed}`;
  }

  return trimmed;
}

export function parsePlaylistUrl(url: string): string | null {
  const trimmed = url.trim();

  if (PLAYLIST_ID_PATTERN.test(trimmed)) {
    return trimmed;
  }

  try {
    const parsed = new URL(normalizeCandidateUrl(trimmed));
    const playlistId = parsed.searchParams.get("list");

    if (playlistId && PLAYLIST_ID_PATTERN.test(playlistId)) {
      return playlistId;
    }

    return null;
  } catch {
    return null;
  }
}
