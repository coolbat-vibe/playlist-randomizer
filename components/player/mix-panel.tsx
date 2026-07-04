"use client";

import { FormEvent, useState } from "react";
import { LoaderCircle, Plus, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { fetchPlaylist } from "@/lib/youtube/api-client";
import { parsePlaylistUrl } from "@/lib/youtube/parse-url";
import { usePlaybackStore } from "@/store/playback-store";

export function MixPanel() {
  const playlists = usePlaybackStore((state) => state.playlists);
  const addPlaylist = usePlaybackStore((state) => state.addPlaylist);
  const removePlaylist = usePlaybackStore((state) => state.removePlaylist);

  const [inputValue, setInputValue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isAdding, setIsAdding] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const playlistId = parsePlaylistUrl(inputValue);

    if (!playlistId) {
      setError("Enter a valid YouTube playlist URL or playlist ID.");
      return;
    }

    if (playlists.some((playlist) => playlist.id === playlistId)) {
      setError("That playlist is already in the mix.");
      return;
    }

    setError(null);
    setIsAdding(true);

    try {
      const { playlist, items } = await fetchPlaylist(playlistId);
      addPlaylist(playlist, items);
      setInputValue("");
    } catch (caughtError) {
      const message =
        caughtError instanceof Error ? caughtError.message : "Could not add that playlist to the mix.";
      setError(message);
    } finally {
      setIsAdding(false);
    }
  };

  return (
    <div className="flex flex-col gap-3 lg:min-h-0 lg:flex-1 lg:overflow-y-auto">
      {playlists.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border/70 bg-background/40 px-4 py-8 text-center text-sm text-muted-foreground">
          Add playlists here to build a mixed queue.
        </div>
      ) : (
        <div className="rounded-2xl border border-border/70 bg-background/40">
          <div className="divide-y divide-border/60">
            {playlists.map((playlist, index) => (
              <div key={playlist.id} className="flex items-start gap-3 px-3 py-3">
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center gap-2">
                    <p className="line-clamp-1 text-sm font-medium text-foreground">{playlist.title}</p>
                    {index === 0 ? (
                      <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-medium text-primary">
                        Primary
                      </span>
                    ) : null}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {playlist.itemCount} {playlist.itemCount === 1 ? "video" : "videos"}
                  </p>
                </div>

                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  className="mt-0.5 rounded-full text-muted-foreground hover:text-foreground"
                  onClick={() => removePlaylist(playlist.id)}
                  aria-label={`Remove ${playlist.title} from mix`}
                >
                  <X className="size-4" />
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}

      <form className="flex flex-col gap-2 md:flex-row" onSubmit={handleSubmit}>
        <Input
          type="text"
          value={inputValue}
          disabled={isAdding}
          placeholder="Paste another YouTube playlist URL"
          aria-label="Add playlist to mix"
          aria-invalid={error ? "true" : "false"}
          className="h-10 rounded-xl border-border/70 bg-background/70"
          onChange={(event) => {
            setInputValue(event.target.value);
            if (error) {
              setError(null);
            }
          }}
        />

        <Button type="submit" variant="outline" className="h-10 rounded-xl px-4" disabled={isAdding}>
          {isAdding ? <LoaderCircle className="size-4 animate-spin" /> : <Plus className="size-4" />}
          <span>{isAdding ? "Adding" : "Add to mix"}</span>
        </Button>
      </form>

      {error ? <p className="text-sm text-destructive">{error}</p> : null}
    </div>
  );
}
