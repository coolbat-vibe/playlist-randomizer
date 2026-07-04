"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { LoaderCircle, RefreshCcw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { fetchPlaylist } from "@/lib/youtube/api-client";
import { usePlaybackStore } from "@/store/playback-store";

export type ModeConfig = {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  features: string[];
  playlistId: string;
  icon: React.ReactNode;
};

export function ModePlayer({
  title,
  subtitle,
  description,
  features,
  playlistId,
  icon,
}: ModeConfig) {
  const router = useRouter();
  const [inlineError, setInlineError] = useState<string | null>(null);

  const isLoading = usePlaybackStore((state) => state.isLoading);
  const loadPlaylist = usePlaybackStore((state) => state.loadPlaylist);
  const setLoading = usePlaybackStore((state) => state.setLoading);
  const setError = usePlaybackStore((state) => state.setError);

  const buttonLabel = title.endsWith(" Mode") ? `Start ${title}` : `Start ${title} Mode`;

  const handleStart = async () => {
    setInlineError(null);
    setError(null);
    setLoading(true);

    try {
      const { playlist, items } = await fetchPlaylist(playlistId);

      loadPlaylist(playlist, items);
      router.push("/");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Could not load that playlist.";
      setInlineError(message);
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="text-foreground">
      <div className="container mx-auto px-4 py-12 md:py-16">
        <div className="mx-auto flex max-w-5xl flex-col gap-8">
          <div className="flex flex-col gap-4 text-center sm:text-left">
            <div className="mx-auto flex size-14 items-center justify-center rounded-2xl border border-border bg-card text-primary shadow-sm sm:mx-0">
              {icon}
            </div>
            <div className="space-y-3">
              <p className="text-sm font-medium uppercase tracking-[0.24em] text-muted-foreground">
                {subtitle}
              </p>
              <div className="space-y-3">
                <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">{title}</h1>
                <p className="max-w-3xl text-base leading-8 text-muted-foreground sm:text-lg">
                  {description}
                </p>
              </div>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {features.map((feature) => (
              <Card key={feature} className="glass-surface-background border-border/80 bg-card/70 py-0 shadow-sm">
                <CardContent className="flex min-h-28 items-start p-5">
                  <p className="text-sm leading-7 text-card-foreground/90">{feature}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          <Card className="glass-surface-background border-border/80 bg-card/80 py-0 shadow-sm">
            <CardContent className="flex flex-col gap-5 p-6 sm:p-8">
              <div className="space-y-2">
                <h2 className="text-2xl font-semibold tracking-tight">Ready to jump in?</h2>
                <p className="text-sm leading-7 text-muted-foreground sm:text-base">
                  Load the preset playlist for this mode, then continue playback in the main player.
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <Button
                  type="button"
                  size="lg"
                  disabled={isLoading}
                  className="h-12 rounded-2xl px-5 sm:min-w-56"
                  onClick={handleStart}
                >
                  {isLoading ? <LoaderCircle className="size-4 animate-spin" /> : null}
                  <span>{isLoading ? "Loading playlist" : buttonLabel}</span>
                </Button>

                <p className="text-sm text-muted-foreground">
                  Or{" "}
                  <Link href="/" className="font-medium text-foreground underline underline-offset-4">
                    paste your own playlist URL
                  </Link>
                  .
                </p>
              </div>

              {inlineError ? (
                <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-4 text-sm">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <p className="font-medium text-destructive">{inlineError}</p>
                    <Button
                      type="button"
                      variant="outline"
                      disabled={isLoading}
                      className="rounded-full"
                      onClick={handleStart}
                    >
                      <RefreshCcw className="size-4" />
                      <span>Retry</span>
                    </Button>
                  </div>
                </div>
              ) : null}
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
}
