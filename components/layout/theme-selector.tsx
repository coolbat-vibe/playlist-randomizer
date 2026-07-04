"use client";

import { useEffect, useRef, useState } from "react";
import { useTheme } from "next-themes";
import { Droplets, Leaf, Moon, Palette, Sparkles, Sun } from "lucide-react";

import { cn } from "@/lib/utils";

type ThemeOption = {
  value: string;
  label: string;
  icon: React.ReactNode;
  swatch: string;
};

const THEME_OPTIONS: ThemeOption[] = [
  {
    value: "light",
    label: "Light",
    icon: <Sun className="size-3.5" />,
    swatch: "oklch(0.985 0 0)",
  },
  {
    value: "dark",
    label: "Dark",
    icon: <Moon className="size-3.5" />,
    swatch: "oklch(0.145 0 0)",
  },
  {
    value: "ocean",
    label: "Ocean",
    icon: <Droplets className="size-3.5" />,
    swatch: "oklch(0.65 0.15 220)",
  },
  {
    value: "forest",
    label: "Forest",
    icon: <Leaf className="size-3.5" />,
    swatch: "oklch(0.6 0.14 145)",
  },
  {
    value: "rose",
    label: "Rose",
    icon: <Sparkles className="size-3.5" />,
    swatch: "oklch(0.68 0.16 10)",
  },
];

export function ThemeSelector() {
  const { theme, setTheme } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const activeOption =
    THEME_OPTIONS.find((o) => o.value === theme) ?? THEME_OPTIONS[1];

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
        aria-label={`Theme: ${activeOption.label}`}
        className={cn(
          "inline-flex size-9 items-center justify-center rounded-full border border-border bg-background text-foreground transition-colors hover:bg-muted focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
          isOpen && "bg-muted",
        )}
        onClick={() => setIsOpen((open) => !open)}
      >
        <Palette className="size-4" />
      </button>

      {isOpen ? (
        <div className="absolute top-full right-0 z-20 mt-2 w-44 rounded-2xl border border-border bg-popover p-2 shadow-lg">
          <ul role="listbox" aria-label="Theme options" className="space-y-1">
            {THEME_OPTIONS.map((option) => {
              const isActive = option.value === theme;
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
                      setTheme(option.value);
                      setIsOpen(false);
                    }}
                  >
                    <span
                      className="size-3.5 shrink-0 rounded-full border border-border/50"
                      style={{ background: option.swatch }}
                    />
                    <span className="flex items-center gap-1.5">
                      {option.icon}
                      {option.label}
                    </span>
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
