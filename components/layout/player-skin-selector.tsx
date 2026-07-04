"use client";

import { useEffect, useRef, useState } from "react";
import { AudioLines, Disc, Disc3, Music } from "lucide-react";

import { cn } from "@/lib/utils";
import { usePageTheme } from "@/lib/theme/page-theme-context";
import type { PlayerSkin } from "@/components/player/skins/types";

type SkinOption = {
  value: PlayerSkin;
  label: string;
  icon: React.ReactNode;
};

const SKIN_OPTIONS: SkinOption[] = [
  { value: "default", label: "Default", icon: <Disc3 className="size-3.5" /> },
  { value: "netease-vinyl", label: "Vinyl", icon: <Disc className="size-3.5" /> },
  { value: "tt-player", label: "TTPlayer", icon: <AudioLines className="size-3.5" /> },
];

/**
 * Header dropdown for the player skin (decision 4.4 strategy pattern). Sits
 * next to the color-scheme ThemeSelector so the two orthogonal axes — color
 * scheme × player skin — are both reachable from the header.
 */
export function PlayerSkinSelector() {
  const { playerSkin, setPlayerSkin } = usePageTheme();
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const activeOption =
    SKIN_OPTIONS.find((o) => o.value === playerSkin) ?? SKIN_OPTIONS[0];

  useEffect(() => {
    const handlePointerDown = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handlePointerDown);
    return () => document.removeEventListener("mousedown", handlePointerDown);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-label={`Player skin: ${activeOption.label}`}
        className={cn(
          "inline-flex size-9 items-center justify-center rounded-full border border-border bg-background text-foreground transition-colors hover:bg-muted focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
          isOpen && "bg-muted",
        )}
        onClick={() => setIsOpen((open) => !open)}
      >
        <Music className="size-4" />
      </button>

      {isOpen ? (
        <div className="absolute top-full right-0 z-20 mt-2 w-40 rounded-2xl border border-border bg-popover p-2 shadow-lg">
          <ul role="listbox" aria-label="Player skin options" className="space-y-1">
            {SKIN_OPTIONS.map((option) => {
              const isActive = option.value === playerSkin;
              return (
                <li key={option.value}>
                  <button
                    type="button"
                    role="option"
                    aria-selected={isActive}
                    className={cn(
                      "flex w-full items-center gap-2.5 rounded-xl border px-3 py-2 text-left text-sm font-medium transition-colors hover:bg-accent focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
                      isActive
                        ? "border-ring/40 bg-accent text-foreground"
                        : "border-transparent text-muted-foreground",
                    )}
                    onClick={() => {
                      setPlayerSkin(option.value);
                      setIsOpen(false);
                    }}
                  >
                    {option.icon}
                    <span>{option.label}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
