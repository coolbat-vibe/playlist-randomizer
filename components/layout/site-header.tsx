"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";

import { ThemeSelector } from "@/components/layout/theme-selector";
import { PlayerSkinSelector } from "@/components/layout/player-skin-selector";
import { PageThemeSelector } from "@/components/layout/page-theme-selector";
import { Button } from "@/components/ui/button";
import { LiquidGlass } from "@/components/ui/liquid-glass";
import { cn } from "@/lib/utils";

const navigationLinks = [
  { href: "/history", label: "History" },
  { href: "/favorites", label: "Favorites" },
  { href: "/modes", label: "Modes" },
  { href: "/faq", label: "FAQ" },
] as const;

export function SiteHeader() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50">
      {/* Glass backdrop: refracts the live page behind the bar under rainy-glass
          (Chrome/Edge), frosts + edge-highlights everywhere else. Sits behind
          the content layer (relative z-10). */}
      <LiquidGlass
        className="absolute inset-0 bg-background/80 backdrop-blur-xl supports-[backdrop-filter]:bg-background/65"
        variant="primary"
      />
      <div className="relative z-10">
        <div className="container mx-auto flex h-16 items-center justify-between gap-4 px-4 sm:px-6">
        <Link
          href="/"
          className="flex items-center gap-3 text-sm font-semibold tracking-tight text-foreground transition-colors hover:text-primary"
        >
          <span className="flex size-9 items-center justify-center rounded-xl border border-border/80 bg-linear-to-br from-cyan-500/20 via-sky-500/10 to-background shadow-[0_0_0_1px_rgba(34,211,238,0.08)]">
            <span className="size-2.5 rounded-full bg-cyan-400 shadow-[0_0_18px_rgba(34,211,238,0.85)]" />
          </span>
          <span className="text-balance">Playlist Randomizer</span>
        </Link>

        <div className="flex items-center gap-2">
          <nav
            aria-label="Primary"
            className="hidden items-center gap-1 md:flex"
          >
            {navigationLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <ThemeSelector />

          <PageThemeSelector />

          <PlayerSkinSelector />

          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="rounded-full md:hidden"
            aria-expanded={isMenuOpen}
            aria-controls="mobile-navigation"
            aria-label={isMenuOpen ? "Close menu" : "Open menu"}
            onClick={() => setIsMenuOpen((open) => !open)}
          >
            {isMenuOpen ? <X className="size-4" /> : <Menu className="size-4" />}
          </Button>
        </div>
      </div>

      <div
        id="mobile-navigation"
        className={cn(
          "border-t border-border/70 bg-background/95 px-4 py-3 backdrop-blur-xl md:hidden",
          isMenuOpen ? "block" : "hidden",
        )}
      >
        <nav aria-label="Mobile" className="container mx-auto flex flex-col gap-1 px-0">
          {navigationLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              onClick={() => setIsMenuOpen(false)}
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
      </div>
    </header>
  );
}
