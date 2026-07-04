"use client";

import { AlertCircle, RotateCw, Sparkles } from "lucide-react";

import { UtilityTabs } from "@/components/panels/utility-tabs";
import { PLAYER_SKINS } from "@/components/player/skins/registry";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { LiquidGlass } from "@/components/ui/liquid-glass";
import { Skeleton } from "@/components/ui/skeleton";
import { usePageTheme } from "@/lib/theme/page-theme-context";
import { usePlaybackStore } from "@/store/playback-store";
import type { LoopMode } from "@/types/playback";

function getNextLoopMode(mode: LoopMode): LoopMode {
  if (mode === "off") {
    return "video";
  }

  if (mode === "video") {
    return "playlist";
  }

  return "off";
}

export function PlayerShell() {
  const playlist = usePlaybackStore((state) => state.playlist);
  const isLoading = usePlaybackStore((state) => state.isLoading);
  const error = usePlaybackStore((state) => state.error);
  const shuffledItems = usePlaybackStore((state) => state.shuffledItems);
  const currentIndex = usePlaybackStore((state) => state.currentIndex);
  const loopMode = usePlaybackStore((state) => state.loopMode);
  const isPlaying = usePlaybackStore((state) => state.isPlaying);
  const prevTrack = usePlaybackStore((state) => state.prevTrack);
  const nextTrack = usePlaybackStore((state) => state.nextTrack);
  const reshuffle = usePlaybackStore((state) => state.reshuffle);
  const setLoopMode = usePlaybackStore((state) => state.setLoopMode);
  const { playerSkin, pageTheme, setPageTheme } = usePageTheme();
  const SkinComponent = PLAYER_SKINS[playerSkin];
  const trackCount = shuffledItems.length;

  // Some skins were designed against the rainy-glass backdrop (the vinyl's
  // spotlight, the TTPlayer's inset glow). Under the plain theme they read a
  // little flat — surface a one-line hint offering to switch on the rain scene,
  // rather than leaving the user wondering why the skin looks muted.
  const showSkinThemeHint =
    Boolean(playlist) && playerSkin !== "default" && pageTheme !== "rainy-glass";

  if (isLoading) {
    return (
      <section className="mx-auto max-w-7xl px-4">
        <Card className="rounded-3xl border border-border/70 bg-card/80 py-0 shadow-sm">
          <CardContent className="space-y-4 p-4 sm:p-5">
            <Skeleton className="aspect-video w-full rounded-3xl" />
            <Skeleton className="h-20 w-full rounded-2xl" />
            <Skeleton className="h-16 w-full rounded-2xl" />
          </CardContent>
        </Card>
      </section>
    );
  }

  if (error) {
    return (
      <section className="container mx-auto px-4">
        <Card className="rounded-3xl border border-destructive/30 bg-card/80 py-0 shadow-sm">
          <CardContent className="flex min-h-72 flex-col items-center justify-center gap-4 p-6 text-center sm:p-8">
            <div className="flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
              <AlertCircle className="size-5" />
            </div>
            <div className="space-y-1">
              <h2 className="text-lg font-semibold text-foreground">Couldn&apos;t load the playlist</h2>
              <p className="max-w-lg text-sm text-muted-foreground">{error}</p>
            </div>
            <Button type="button" variant="outline" className="rounded-full" onClick={() => window.location.reload()}>
              <RotateCw className="size-4" />
              <span>Retry</span>
            </Button>
          </CardContent>
        </Card>
      </section>
    );
  }

  if (!playlist) {
    return (
      <section className="container mx-auto px-4">
        <Card className="rounded-3xl border border-dashed border-border/70 bg-card/60 py-0 shadow-sm">
          <CardContent className="flex min-h-72 items-center justify-center p-6 text-center sm:p-8">
            <div className="space-y-2">
              <h2 className="text-lg font-semibold text-foreground">Your playlist will appear here</h2>
              <p className="text-sm text-muted-foreground">
                Paste a playlist link above to start a shuffled listening session.
              </p>
            </div>
          </CardContent>
        </Card>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-7xl px-4">
      {showSkinThemeHint ? (
        <div
          role="status"
          className="mb-3 flex flex-wrap items-center gap-2 rounded-2xl border border-border/70 bg-card/60 px-3 py-2 text-xs text-muted-foreground sm:text-sm"
        >
          <Sparkles className="size-3.5 shrink-0 text-primary" aria-hidden="true" />
          <span className="min-w-0 flex-1">
            The {playerSkin === "netease-vinyl" ? "vinyl" : "TTPlayer"} skin shines with the rainy-glass backdrop on.
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-7 shrink-0 rounded-full px-2.5 text-xs"
            onClick={() => setPageTheme("rainy-glass")}
          >
            Enable rainy glass
          </Button>
        </div>
      ) : null}
      <LiquidGlass
        variant="primary"
        className="rounded-3xl bg-card/80 py-0 shadow-sm"
        style={{ display: "block" }}
      >
        <CardContent className="flex flex-col gap-4 p-4 sm:p-5 lg:grid lg:grid-cols-[minmax(0,1fr)_clamp(320px,26vw,400px)] lg:items-stretch lg:gap-5">
          <SkinComponent
            playlist={playlist}
            currentItem={shuffledItems[currentIndex] ?? null}
            currentIndex={currentIndex}
            trackCount={trackCount}
            loopMode={loopMode}
            isPlaying={isPlaying}
            onPrev={prevTrack}
            onNext={nextTrack}
            onReshuffle={reshuffle}
            onLoopModeCycle={() => setLoopMode(getNextLoopMode(loopMode))}
          />
          <div className="lg:min-h-0 lg:overflow-hidden lg:flex lg:flex-col">
            <UtilityTabs />
          </div>
        </CardContent>
      </LiquidGlass>
    </section>
  );
}
