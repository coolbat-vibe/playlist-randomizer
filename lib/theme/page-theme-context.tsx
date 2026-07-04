"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import type { PlayerSkin } from "@/components/player/skins/types";

/**
 * Registered page themes. A page theme controls the full-page ambient
 * background (e.g. rainy glass, liquid glass) and is orthogonal to the
 * next-themes color scheme (light/dark/ocean/...).
 *
 * `none` means no page theme — the page renders with its plain background.
 */
export type PageTheme = "none" | "rainy-glass";

const PAGE_THEME_STORAGE_KEY = "playlist-randomizer-page-theme";
const PLAYER_SKIN_STORAGE_KEY = "playlist-randomizer-player-skin";

type PageThemeContextValue = {
  pageTheme: PageTheme;
  setPageTheme: (theme: PageTheme) => void;
  /** Active player skin (decision 4.4 strategy pattern). */
  playerSkin: PlayerSkin;
  setPlayerSkin: (skin: PlayerSkin) => void;
};

const PageThemeContext = createContext<PageThemeContextValue | null>(null);

function readStoredPageTheme(): PageTheme {
  if (typeof window === "undefined") return "none";

  try {
    const raw = window.localStorage.getItem(PAGE_THEME_STORAGE_KEY);

    if (raw === "none" || raw === "rainy-glass") {
      return raw;
    }
  } catch {
    // Ignore read failures (e.g. private mode).
  }

  return "none";
}

function readStoredPlayerSkin(): PlayerSkin {
  if (typeof window === "undefined") return "default";

  try {
    const raw = window.localStorage.getItem(PLAYER_SKIN_STORAGE_KEY);

    if (
      raw === "default" ||
      raw === "netease-vinyl" ||
      raw === "tt-player"
    ) {
      return raw;
    }
  } catch {
    // Ignore read failures.
  }

  return "default";
}

export function PageThemeProvider({ children }: { children: ReactNode }) {
  const [pageTheme, setPageThemeState] = useState<PageTheme>("none");
  const [playerSkin, setPlayerSkinState] = useState<PlayerSkin>("default");

  // Read persisted preferences once on mount (client-only, avoids SSR mismatch).
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPageThemeState(readStoredPageTheme());
    setPlayerSkinState(readStoredPlayerSkin());
  }, []);

  const setPageTheme = useCallback((theme: PageTheme) => {
    setPageThemeState(theme);

    try {
      window.localStorage.setItem(PAGE_THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore write failures.
    }
  }, []);

  const setPlayerSkin = useCallback((skin: PlayerSkin) => {
    setPlayerSkinState(skin);

    try {
      window.localStorage.setItem(PLAYER_SKIN_STORAGE_KEY, skin);
    } catch {
      // Ignore write failures.
    }
  }, []);

  const value = useMemo(
    () => ({ pageTheme, setPageTheme, playerSkin, setPlayerSkin }),
    [pageTheme, setPageTheme, playerSkin, setPlayerSkin],
  );

  return (
    <PageThemeContext.Provider value={value}>
      <div data-page-theme={pageTheme} data-player-skin={playerSkin}>
        {children}
      </div>
    </PageThemeContext.Provider>
  );
}

export function usePageTheme() {
  const ctx = useContext(PageThemeContext);

  if (!ctx) {
    throw new Error("usePageTheme must be used within a PageThemeProvider");
  }

  return ctx;
}
