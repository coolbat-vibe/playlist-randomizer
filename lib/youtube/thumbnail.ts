/** YouTube thumbnail resolution helpers. */

const HQ_DEFAULT_BASE = "https://i.ytimg.com/vi";

/**
 * 1×1 transparent SVG, URL-encoded. Only used as the absolute last resort
 * (when neither a thumbnail URL nor a video id is available) so that an
 * `<Image src>` never receives an empty string — which Next.js warns about
 * and which makes the browser re-fetch the whole page.
 */
const PLACEHOLDER_THUMBNAIL =
  "data:image/svg+xml,%3Csvg%20xmlns='http://www.w3.org/2000/svg'%20width='1'%20height='1'%3E%3Crect%20width='1'%20height='1'/%3E%3C/svg%3E";

/**
 * Resolve a thumbnail URL for a playlist or playlist item.
 *
 * YouTube's `playlistItems` response omits the `thumbnails` map for deleted /
 * private videos, leaving callers with an empty string. Every public video
 * always serves `hqdefault.jpg` (a real image for live videos, a grey
 * placeholder for unavailable ones), so when `videoId` is available we fall
 * back to that instead of an empty string.
 *
 * @param thumbnail The best thumbnail URL from the API response, or "".
 * @param videoId    The video id, used to build the `hqdefault` fallback.
 */
export function resolveThumbnail(
  thumbnail: string | null | undefined,
  videoId?: string | null,
): string {
  if (thumbnail && thumbnail.trim() !== "") {
    return thumbnail;
  }

  if (videoId) {
    return `${HQ_DEFAULT_BASE}/${videoId}/hqdefault.jpg`;
  }

  return PLACEHOLDER_THUMBNAIL;
}
