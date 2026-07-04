/**
 * Curated YouTube playlist presets surfaced on the home page as one-click
 * starters. Each preset carries just enough metadata (id, title, channel,
 * item count, thumbnail) to render a card; the real playlist + items are
 * fetched live via {@link fetchPlaylist} when the user picks one, so the data
 * stays fresh and the bundle stays tiny.
 *
 * Playlist IDs were verified against the YouTube Data API (`playlists.list`)
 * — all return a non-empty `itemCount` and a `maxres` thumbnail as of
 * 2026-06-18. They are public playlists owned by third-party channels.
 */

export type PlaylistCategory = "pop" | "dj" | "rock" | "rain" | "chinese";

export interface PlaylistPreset {
  /** YouTube playlist ID (the `list=` parameter). */
  id: string;
  category: PlaylistCategory;
  /** Display title shown on the card (trimmed from the raw YouTube title). */
  title: string;
  channel: string;
  itemCount: number;
  /** `i.ytimg.com` maxresdefault URL — stable per playlist. */
  thumbnail: string;
}

export interface PresetCategory {
  id: PlaylistCategory;
  /** Short label shown as a tag on each card + the legend. */
  label: string;
  emoji: string;
}

export const PRESET_CATEGORIES: PresetCategory[] = [
  { id: "pop", label: "流行音乐", emoji: "🎧" },
  { id: "dj", label: "DJ / 电子", emoji: "🎛️" },
  { id: "rock", label: "摇滚", emoji: "🎸" },
  { id: "rain", label: "雨天白噪音", emoji: "🌧️" },
  { id: "chinese", label: "中国风", emoji: "🏯" },
];

const CATEGORY_MAP = new Map<PlaylistCategory, PresetCategory>(
  PRESET_CATEGORIES.map((category) => [category.id, category]),
);

export function getPresetCategory(id: PlaylistCategory): PresetCategory {
  return CATEGORY_MAP.get(id) ?? PRESET_CATEGORIES[0];
}

export const PLAYLIST_PRESETS: PlaylistPreset[] = [
  // 流行音乐 — Pop
  {
    id: "PLDIoUOhQQPlXqz5QZ3dx-lh_p6RcPeKjv",
    category: "pop",
    title: "Pop 2026 · Pop Music Playlist",
    channel: "Chillax",
    itemCount: 100,
    thumbnail: "https://i.ytimg.com/vi/cF1Na4AIecM/maxresdefault.jpg",
  },
  {
    id: "PLxA687tYuMWiQgWkVUG6164xRGqPk9Vr2",
    category: "pop",
    title: "Clean Pop Hits · Classroom Playlist",
    channel: "Revive Music",
    itemCount: 118,
    thumbnail: "https://i.ytimg.com/vi/RE87rQkXdNw/maxresdefault.jpg",
  },
  // DJ / 电子 — Electronic & DJ mixes
  {
    id: "PLPfKG-JewcGnOw4FmdDQ4Uo-S5ZIfo_hE",
    category: "dj",
    title: "DJ Mix 2026 · Mashups & Remixes",
    channel: "ZODE MUSIC",
    itemCount: 890,
    thumbnail: "https://i.ytimg.com/vi/qhN55pwOM44/maxresdefault.jpg",
  },
  {
    id: "PLX6eT8uGQ5p4Qa84734n89DZFYdfXyeEK",
    category: "dj",
    title: "Organic Deep House DJ Mix",
    channel: "EPHIMERA Tulum",
    itemCount: 96,
    thumbnail: "https://i.ytimg.com/vi/IqHGq8nBnL0/maxresdefault.jpg",
  },
  // 摇滚 — Rock
  {
    id: "PL9xheEG-eSrSzt05VVCLfNRBjnNmRZtbx",
    category: "rock",
    title: "Classic Rock Greatest Hits · 60s–80s",
    channel: "Redlist",
    itemCount: 170,
    thumbnail: "https://i.ytimg.com/vi/OMOGaugKpzs/maxresdefault.jpg",
  },
  {
    id: "PL9tY0BWXOZFvsOFNUeME8BSbiH_PwQGOK",
    category: "rock",
    title: "Classic Rock · Vevo Playlist",
    channel: "Vevo",
    itemCount: 98,
    thumbnail: "https://i.ytimg.com/vi/S_ylZvdk3VU/maxresdefault.jpg",
  },
  // 雨天白噪音 — Rain / white noise
  {
    id: "PLwRp13WDIrMONne_g6mOERU0TrEm6t2d3",
    category: "rain",
    title: "Rain Sounds For Sleeping",
    channel: "Jason Stephenson",
    itemCount: 10,
    thumbnail: "https://i.ytimg.com/vi/WU9cNI8Jsn0/maxresdefault.jpg",
  },
  {
    id: "PLQ_PIlf6OzqIsS3w23awSW9yj35ByPBs0",
    category: "rain",
    title: "Rain Sounds & Relaxing Music",
    channel: "Soothing Relaxation",
    itemCount: 23,
    thumbnail: "https://i.ytimg.com/vi/SBacM0ENACA/maxresdefault.jpg",
  },
  // 中国风 — Chinese-style / GuFeng
  {
    id: "PLiKzeFerFmzw-IYV3Ln3F4g6AB_25Y0OT",
    category: "chinese",
    title: "超好听古风歌曲",
    channel: "Tan Yek Choon",
    itemCount: 92,
    thumbnail: "https://i.ytimg.com/vi/-aMdBA00Ijc/maxresdefault.jpg",
  },
  {
    id: "PLSeYqn4R3MvmjZGn0tuvZZ32sQbAMYegd",
    category: "chinese",
    title: "古风纯音乐 · Chinese Instrumental",
    channel: "古風Relaxing Music",
    itemCount: 53,
    thumbnail: "https://i.ytimg.com/vi/G52kFMxxyR0/maxresdefault.jpg",
  },
];
