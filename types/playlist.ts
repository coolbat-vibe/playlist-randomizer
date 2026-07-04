/** Playlist and playlist item domain types. */

export type Playlist = {
  id: string;
  title: string;
  thumbnail: string;
  itemCount: number;
  sourceUrl: string;
};

export type PlaylistItem = {
  id: string;
  videoId: string;
  title: string;
  thumbnail: string;
  position: number;
};
