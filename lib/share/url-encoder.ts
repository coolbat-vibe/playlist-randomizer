/** Encode and decode shareable playlist state URLs. */

export type ShareParams = {
  playlistId: string;
  seed: string;
  startIndex?: number;
};

const SHARE_ORIGIN = "https://playlistrandomizer.org/";

export function encodeShareUrl(params: ShareParams): string {
  const url = new URL(SHARE_ORIGIN);

  url.searchParams.set("p", params.playlistId);
  url.searchParams.set("s", params.seed);

  if (typeof params.startIndex === "number") {
    url.searchParams.set("i", String(params.startIndex));
  }

  return url.toString();
}

export function decodeShareUrl(url: string): ShareParams | null {
  try {
    const parsed = new URL(url);
    const playlistId = parsed.searchParams.get("p");
    const seed = parsed.searchParams.get("s");
    const indexParam = parsed.searchParams.get("i");

    if (!playlistId || !seed) {
      return null;
    }

    if (indexParam === null) {
      return { playlistId, seed };
    }

    const startIndex = Number.parseInt(indexParam, 10);

    if (Number.isNaN(startIndex) || startIndex < 0) {
      return null;
    }

    return {
      playlistId,
      seed,
      startIndex,
    };
  } catch {
    return null;
  }
}
