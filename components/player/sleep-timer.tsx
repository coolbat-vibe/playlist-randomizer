"use client";

import { useEffect, useRef, useState, type MouseEvent as ReactMouseEvent } from "react";
import { Moon, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { usePlaybackStore } from "@/store/playback-store";

const PRESET_MINUTES = [15, 30, 45, 60] as const;

function formatRemainingTime(remainingMs: number) {
  const totalSeconds = Math.max(0, Math.ceil(remainingMs / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  return `${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
}

export function SleepTimer() {
  const sleepTimerEnd = usePlaybackStore((state) => state.sleepTimerEnd);
  const setSleepTimer = usePlaybackStore((state) => state.setSleepTimer);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [remainingMs, setRemainingMs] = useState(() =>
    sleepTimerEnd === null ? 0 : Math.max(0, sleepTimerEnd - Date.now()),
  );
  const containerRef = useRef<HTMLDivElement | null>(null);

  const isActive = sleepTimerEnd !== null;
  const formattedRemaining = formatRemainingTime(remainingMs);

  useEffect(() => {
    if (sleepTimerEnd === null) {
      return undefined;
    }

    const intervalId = window.setInterval(() => {
      const nextRemainingMs = Math.max(0, sleepTimerEnd - Date.now());

      if (nextRemainingMs === 0) {
        setRemainingMs(0);
        usePlaybackStore.getState().pause();
        usePlaybackStore.getState().setSleepTimer(null);
        return;
      }

      setRemainingMs(nextRemainingMs);
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, [sleepTimerEnd]);

  useEffect(() => {
    if (!isMenuOpen) {
      return undefined;
    }

    const handlePointerDown = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isMenuOpen]);

  const activeButtonStyle = isActive
    ? {
        borderColor: "color-mix(in oklab, var(--chart-2) 40%, transparent)",
        backgroundColor: "color-mix(in oklab, var(--chart-2) 12%, transparent)",
        color: "var(--chart-2)",
      }
    : undefined;

  const handlePresetSelect = (
    event: ReactMouseEvent<HTMLButtonElement>,
    minutes: (typeof PRESET_MINUTES)[number],
  ) => {
    const currentTime = performance.timeOrigin + event.timeStamp;

    setSleepTimer(currentTime + minutes * 60_000);
    setRemainingMs(minutes * 60_000);
    setIsMenuOpen(false);
  };

  const handleCancel = () => {
    setSleepTimer(null);
    setRemainingMs(0);
    setIsMenuOpen(false);
  };

  return (
    <div ref={containerRef} className="relative flex items-center gap-2">
      <Button
        type="button"
        variant="outline"
        aria-expanded={isMenuOpen}
        aria-haspopup="true"
        className={cn("rounded-full", isActive && "hover:bg-transparent")}
        style={activeButtonStyle}
        onClick={() => setIsMenuOpen((open) => !open)}
      >
        <Moon className="size-4" />
        <span>{isActive ? formattedRemaining : "Sleep Timer"}</span>
      </Button>

      {isActive ? (
        <Button
          type="button"
          variant="outline"
          size="icon"
          aria-label="Cancel sleep timer"
          className={cn("rounded-full", "hover:bg-transparent")}
          style={activeButtonStyle}
          onClick={handleCancel}
        >
          <X className="size-4" />
        </Button>
      ) : null}

      {isMenuOpen ? (
        <div className="absolute right-0 top-full z-20 mt-2 min-w-40 rounded-2xl border border-border bg-popover p-1 text-popover-foreground shadow-lg">
          <ul className="flex flex-col gap-1" role="list">
            {PRESET_MINUTES.map((minutes) => (
              <li key={minutes}>
                <Button
                  type="button"
                  variant="ghost"
                  className="w-full justify-start rounded-xl"
                  onClick={(event) => handlePresetSelect(event, minutes)}
                >
                  {minutes} minutes
                </Button>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
