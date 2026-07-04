"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { LoaderCircle, Play, RotateCcw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LiquidGlass } from "@/components/ui/liquid-glass";
import { createSessionSnapshot } from "@/lib/playback/session";
import { addToHistory } from "@/lib/storage/history-store";
import { loadSession, saveSession } from "@/lib/storage/session-store";
import { fetchPlaylist } from "@/lib/youtube/api-client";
import { parsePlaylistUrl } from "@/lib/youtube/parse-url";
import { usePlaybackStore } from "@/store/playback-store";
import type { PlaybackSession } from "@/types/playback";
import type { Playlist } from "@/types/playlist";

const DEMO_PLAYLIST_ID = "PL4fGSI1pDJn5kI81J1fYWK5eZRl1zJ5kM";

function createHistoryEntry(playlist: Playlist) {
  return {
    playlistId: playlist.id,
    title: playlist.title,
    thumbnail: playlist.thumbnail,
    itemCount: playlist.itemCount,
    lastPlayedAt: new Date().toISOString(),
  };
}

export function HeroInput() {
  const [inputValue, setInputValue] = useState("");
  const [inlineError, setInlineError] = useState<string | null>(null);
  const [savedSession, setSavedSession] = useState<PlaybackSession | null>(null);
  const shareLoadedRef = useRef(false);

  const isLoading = usePlaybackStore((state) => state.isLoading);
  const setLoading = usePlaybackStore((state) => state.setLoading);
  const loadPlaylist = usePlaybackStore((state) => state.loadPlaylist);
  const loadPlaylistFromSession = usePlaybackStore((state) => state.loadPlaylistFromSession);
  const loadPlaylistWithSeed = usePlaybackStore((state) => state.loadPlaylistWithSeed);
  const setError = usePlaybackStore((state) => state.setError);

  useEffect(() => {
    setSavedSession(loadSession());
  }, []);

  useEffect(() => {
    if (shareLoadedRef.current) {
      return;
    }

    shareLoadedRef.current = true;

    const params = new URLSearchParams(window.location.search);
    const playlistId = params.get("p");
    const seed = params.get("s");
    const indexParam = params.get("i");

    if (!playlistId) {
      return;
    }

    const clearShareParams = () => {
      const nextUrl = `${window.location.pathname}${window.location.hash}`;
      window.history.replaceState({}, "", nextUrl);
    };

    const restoreFromShare = async () => {
      setInlineError(null);
      setError(null);
      setLoading(true);

      try {
        const { playlist, items } = await fetchPlaylist(playlistId, { useCache: true });

        if (seed) {
          const parsedIndex = indexParam ? Number.parseInt(indexParam, 10) : 0;
          const startIndex = Number.isNaN(parsedIndex) ? 0 : parsedIndex;
          loadPlaylistWithSeed(playlist, items, seed, startIndex);
        } else {
          loadPlaylist(playlist, items);
        }

        addToHistory(createHistoryEntry(playlist));

        const snapshot = createSessionSnapshot(usePlaybackStore.getState(), playlist.id);

        if (snapshot) {
          saveSession(snapshot);
          setSavedSession(snapshot);
        }
      } catch (error) {
        const message = error instanceof Error ? error.message : "Could not load that playlist.";
        setInlineError(message);
        setError(message);
      } finally {
        setLoading(false);
        clearShareParams();
      }
    };

    void restoreFromShare();
  }, [loadPlaylist, loadPlaylistWithSeed, setError, setLoading]);

  const continueLabel = useMemo(() => {
    if (!savedSession) {
      return null;
    }

    const updatedDate = new Date(savedSession.updatedAt);

    if (Number.isNaN(updatedDate.getTime())) {
      return "Continue last session";
    }

    return `Continue last session · ${updatedDate.toLocaleDateString()}`;
  }, [savedSession]);

  const handlePlaylistLoad = async (
    playlistId: string,
    options?: {
      session?: PlaybackSession;
      clearInput?: boolean;
    },
  ) => {
    const shouldClearInput = options?.clearInput ?? true;

    setInlineError(null);
    setError(null);
    setLoading(true);

    if (shouldClearInput) {
      setInputValue("");
    }

    try {
      const { playlist, items } = await fetchPlaylist(playlistId, {
        useCache: Boolean(options?.session),
      });

      if (options?.session) {
        loadPlaylistFromSession(playlist, items, options.session);
      } else {
        loadPlaylist(playlist, items);
      }

      addToHistory(createHistoryEntry(playlist));

      const snapshot = createSessionSnapshot(usePlaybackStore.getState(), playlist.id);

      if (snapshot) {
        saveSession(snapshot);
        setSavedSession(snapshot);
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : "Could not load that playlist.";
      setInlineError(message);
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const playlistId = parsePlaylistUrl(inputValue);

    if (!playlistId) {
      const message = "Enter a valid YouTube playlist URL or playlist ID.";
      setInlineError(message);
      setError(message);
      return;
    }

    await handlePlaylistLoad(playlistId, { clearInput: true });
  };

  const handleDemoLoad = async () => {
    await handlePlaylistLoad(DEMO_PLAYLIST_ID, { clearInput: true });
  };

  const handleContinue = async () => {
    const session = loadSession();

    if (!session?.playlistId) {
      setSavedSession(null);
      return;
    }

    setSavedSession(session);
    await handlePlaylistLoad(session.playlistId, { session, clearInput: true });
  };

  return (
    <section className="container mx-auto px-4">
      <LiquidGlass
        variant="secondary"
        className="mx-auto flex w-full max-w-4xl flex-col gap-3 rounded-3xl bg-card/80 p-4 shadow-sm sm:p-5"
        style={{ display: "block" }}
      >
        <form className="flex flex-col gap-3 md:flex-row" onSubmit={handleSubmit}>
          <Input
            type="text"
            value={inputValue}
            disabled={isLoading}
            placeholder="Paste a YouTube playlist URL"
            aria-label="YouTube playlist URL"
            aria-invalid={inlineError ? "true" : "false"}
            className="h-12 rounded-2xl px-4 text-base"
            onChange={(event) => {
              setInputValue(event.target.value);
              if (inlineError) {
                setInlineError(null);
              }
            }}
          />

          <Button
            type="submit"
            size="lg"
            disabled={isLoading}
            className="h-12 min-w-44 rounded-2xl px-5"
          >
            {isLoading ? <LoaderCircle className="size-4 animate-spin" /> : <Play className="size-4" />}
            <span>{isLoading ? "Loading playlist" : "Shuffle & Play"}</span>
          </Button>
        </form>

        <div className="flex flex-wrap items-center gap-2 text-sm">
          <Button
            type="button"
            variant="ghost"
            disabled={isLoading}
            className="rounded-full px-3 text-muted-foreground hover:text-foreground"
            onClick={handleDemoLoad}
          >
            Try Demo Playlist
          </Button>

          {savedSession && continueLabel ? (
            <Button
              type="button"
              variant="ghost"
              disabled={isLoading}
              className="rounded-full px-3 text-muted-foreground hover:text-foreground"
              onClick={handleContinue}
            >
              <RotateCcw className="size-4" />
              <span>{continueLabel}</span>
            </Button>
          ) : null}
        </div>

        {inlineError ? (
          <p className="text-sm font-medium text-destructive" role="alert">
            {inlineError}
          </p>
        ) : null}
      </LiquidGlass>
    </section>
  );
}
