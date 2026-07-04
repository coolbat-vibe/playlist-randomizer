"use client";

import { useEffect, useRef, useState } from "react";
import { Ban, CloudRain, Sun } from "lucide-react";

import { cn } from "@/lib/utils";
import { usePageTheme, type PageTheme } from "@/lib/theme/page-theme-context";

type PageThemeOption = {
  value: PageTheme;
  label: string;
  icon: React.ReactNode;
};

const PAGE_THEME_OPTIONS: PageThemeOption[] = [
  { value: "none", label: "Plain", icon: <Sun className="size-3.5" /> },
  { value: "rainy-glass", label: "Rainy Glass", icon: <CloudRain className="size-3.5" /> },
];

/**
 * Header dropdown for the page theme (ambient background axis). Mirrors the
 * PlayerSkinSelector pattern. Sits next to it in the header so both orthogonal
 * axes — page theme × player skin — are reachable together. The color scheme
 * remains in the separate ThemeSelector (third axis).
 */
export function PageThemeSelector() {
  const { pageTheme, setPageTheme } = usePageTheme();
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const activeOption =
    PAGE_THEME_OPTIONS.find((o) => o.value === pageTheme) ?? PAGE_THEME_OPTIONS[0];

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
        aria-label={`Page theme: ${activeOption.label}`}
        className={cn(
          "inline-flex size-9 items-center justify-center rounded-full border border-border bg-background text-foreground transition-colors hover:bg-muted focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
          isOpen && "bg-muted",
        )}
        onClick={() => setIsOpen((open) => !open)}
      >
        {pageTheme === "rainy-glass" ? (
          <CloudRain className="size-4" />
        ) : (
          <Ban className="size-4" />
        )}
      </button>

      {isOpen ? (
        <div className="absolute top-full right-0 z-20 mt-2 w-44 rounded-2xl border border-border bg-popover p-2 shadow-lg">
          <ul role="listbox" aria-label="Page theme options" className="space-y-1">
            {PAGE_THEME_OPTIONS.map((option) => {
              const isActive = option.value === pageTheme;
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
                      setPageTheme(option.value);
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
