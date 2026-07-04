"use client";

import { List, Search } from "lucide-react";

import { QueuePanel } from "@/components/panels/queue-panel";
import { SearchPanel } from "@/components/panels/search-panel";
import { MixPanel } from "@/components/player/mix-panel";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { usePlaybackStore } from "@/store/playback-store";

export function UtilityTabs() {
  const playlist = usePlaybackStore((state) => state.playlist);

  if (!playlist) {
    return null;
  }

  return (
    <div className="flex flex-col rounded-2xl border border-border/70 bg-background/70 p-3 lg:min-h-0 lg:flex-1">
      <Tabs defaultValue="queue" className="gap-3 lg:min-h-0 lg:flex-1">
        <TabsList className="grid h-auto w-full shrink-0 grid-cols-3 rounded-xl bg-muted/70 p-1">
          <TabsTrigger value="queue" className="rounded-lg py-1.5">
            <List className="size-4" />
            <span>Queue</span>
          </TabsTrigger>
          <TabsTrigger value="search" className="rounded-lg py-1.5">
            <Search className="size-4" />
            <span>Search</span>
          </TabsTrigger>
          <TabsTrigger value="mix" className="rounded-lg py-1.5">
            <span>Mix</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="queue" className="lg:flex lg:min-h-0 lg:flex-1 lg:flex-col">
          <QueuePanel />
        </TabsContent>

        <TabsContent value="search" className="lg:flex lg:min-h-0 lg:flex-1 lg:flex-col">
          <SearchPanel />
        </TabsContent>

        <TabsContent value="mix" className="lg:flex lg:min-h-0 lg:flex-1 lg:flex-col">
          <MixPanel />
        </TabsContent>
      </Tabs>
    </div>
  );
}
