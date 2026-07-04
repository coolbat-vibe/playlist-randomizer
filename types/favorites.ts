/** Persistent history and favorite playlist types. */

export type HistoryItem = {
  playlistId: string;
  title: string;
  thumbnail: string;
  itemCount: number;
  lastPlayedAt: string;
};

export type FavoriteItem = {
  playlistId: string;
  title: string;
  thumbnail: string;
  itemCount: number;
  savedAt: string;
};
