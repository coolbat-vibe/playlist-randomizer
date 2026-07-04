/** Browser-side YouTube Data API v3 helpers for playlist data. */

import type { Playlist, PlaylistItem } from "@/types/playlist";
import { getPlaylistCache, setPlaylistCache } from "./cache";
import { resolveThumbnail } from "./thumbnail";

const YOUTUBE_API_BASE = "https://www.googleapis.com/youtube/v3";

export type FetchPlaylistResult = {
  playlist: Playlist;
  items: PlaylistItem[];
};

type YoutubeThumbnail = {
  url?: string;
};

type YoutubeThumbnailMap = {
  default?: YoutubeThumbnail;
  medium?: YoutubeThumbnail;
  high?: YoutubeThumbnail;
  standard?: YoutubeThumbnail;
  maxres?: YoutubeThumbnail;
};

type YoutubePlaylistResource = {
  id?: string;
  snippet?: {
    title?: string;
    thumbnails?: YoutubeThumbnailMap;
  };
  contentDetails?: {
    itemCount?: number;
  };
};

type YoutubePlaylistItemResource = {
  id?: string;
  snippet?: {
    title?: string;
    position?: number;
    thumbnails?: YoutubeThumbnailMap;
    resourceId?: {
      videoId?: string;
    };
  };
};

type YoutubeApiError = {
  error?: {
    message?: string;
  };
};

type YoutubePlaylistsResponse = YoutubeApiError & {
  items?: YoutubePlaylistResource[];
};

type YoutubePlaylistItemsResponse = YoutubeApiError & {
  items?: YoutubePlaylistItemResource[];
  nextPageToken?: string;
};

function getApiKey(): string {
  const apiKey = process.env.NEXT_PUBLIC_YOUTUBE_API_KEY;

  if (!apiKey) {
    throw new Error("Missing NEXT_PUBLIC_YOUTUBE_API_KEY environment variable.");
  }

  return apiKey;
}

function getBestThumbnail(thumbnails?: YoutubeThumbnailMap): string {
  return (
    thumbnails?.maxres?.url ??
    thumbnails?.standard?.url ??
    thumbnails?.high?.url ??
    thumbnails?.medium?.url ??
    thumbnails?.default?.url ??
    ""
  );
}

async function fetchYoutubeJson<T>(path: string, params: URLSearchParams): Promise<T> {
  const apiKey = getApiKey();
  params.set("key", apiKey);

  const response = await fetch(`${YOUTUBE_API_BASE}${path}?${params.toString()}`);
  const data = (await response.json()) as T & YoutubeApiError;

  if (!response.ok) {
    const message = data.error?.message ?? `Request failed with status ${response.status}.`;
    throw new Error(`YouTube API error: ${message}`);
  }

  return data;
}

function mapPlaylist(playlistId: string, sourceUrl: string, resource?: YoutubePlaylistResource): Playlist {
  if (!resource?.id || !resource.snippet?.title) {
    throw new Error("Playlist metadata is missing required fields.");
  }

  return {
    id: resource.id,
    title: resource.snippet.title,
    thumbnail: getBestThumbnail(resource.snippet.thumbnails),
    itemCount: resource.contentDetails?.itemCount ?? 0,
    sourceUrl,
  };
}

function mapPlaylistItem(resource: YoutubePlaylistItemResource): PlaylistItem | null {
  const playlistItemId = resource.id;
  const title = resource.snippet?.title;
  const videoId = resource.snippet?.resourceId?.videoId;
  const position = resource.snippet?.position;

  if (!playlistItemId || !title || !videoId || typeof position !== "number") {
    return null;
  }

  return {
    id: playlistItemId,
    videoId,
    title,
    thumbnail: resolveThumbnail(getBestThumbnail(resource.snippet?.thumbnails), videoId),
    position,
  };
}

export async function fetchPlaylistMetadata(playlistId: string): Promise<Playlist> {
  const response = await fetchYoutubeJson<YoutubePlaylistsResponse>(
    "/playlists",
    new URLSearchParams({
      part: "snippet,contentDetails",
      id: playlistId,
    }),
  );

  const resource = response.items?.[0];

  if (!resource) {
    throw new Error("Playlist not found or is not publicly accessible.");
  }

  return mapPlaylist(
    playlistId,
    `https://www.youtube.com/playlist?list=${encodeURIComponent(playlistId)}`,
    resource,
  );
}

async function fetchPlaylistFresh(playlistId: string): Promise<FetchPlaylistResult> {
  const playlist = await fetchPlaylistMetadata(playlistId);
  const items: PlaylistItem[] = [];
  let pageToken: string | undefined;

  do {
    const params = new URLSearchParams({
      part: "snippet",
      playlistId,
      maxResults: "50",
    });

    if (pageToken) {
      params.set("pageToken", pageToken);
    }

    const response = await fetchYoutubeJson<YoutubePlaylistItemsResponse>("/playlistItems", params);

    const pageItems = (response.items ?? [])
      .map((resource) => mapPlaylistItem(resource))
      .filter((item): item is PlaylistItem => item !== null);

    items.push(...pageItems);
    pageToken = response.nextPageToken;
  } while (pageToken);

  return {
    playlist: {
      ...playlist,
      itemCount: items.length || playlist.itemCount,
    },
    items,
  };
}

export type FetchPlaylistOptions = { useCache?: boolean };

/**
 * Fetch a playlist and its items. When `useCache` is set, a non-expired cached
 * copy is returned without hitting the API — ideal for resume/share flows.
 * Fresh loads leave `useCache` off so the latest data is always pulled.
 */
export async function fetchPlaylist(
  playlistId: string,
  options: FetchPlaylistOptions = {},
): Promise<FetchPlaylistResult> {
  if (options.useCache) {
    const cached = getPlaylistCache(playlistId);

    if (cached) {
      return cached;
    }
  }

  const result = await fetchPlaylistFresh(playlistId);

  // Playlist-level thumbnail can also be missing (rare for public playlists).
  // Fall back to the first item's thumbnail, which is already guaranteed
  // non-empty by `mapPlaylistItem`.
  if (!result.playlist.thumbnail && result.items.length > 0) {
    result.playlist.thumbnail = result.items[0].thumbnail;
  }

  setPlaylistCache(result.playlist, result.items);

  return result;
}
