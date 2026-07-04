"use client";

import { useEffect, useState } from "react";

const QUERY = "(prefers-reduced-motion: reduce)";

/**
 * Reactively track whether the user has requested reduced motion.
 *
 * Returns `false` during SSR and on the first client render (so the initial
 * paint never flashes animated content then yanks it), then resolves to the
 * real media-query value after mount. Components gate heavy ambient effects
 * (rain canvas, liquid-glass refraction, vinyl/spectrum animations) behind
 * this so users with vestibular sensitivities get a calm, static page — and,
 * as a side benefit, low-power hardware gets the heavy effects turned off too.
 *
 * Re-evaluates live if the OS setting changes while the page is open.
 */
export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mql = window.matchMedia(QUERY);

    // eslint-disable-next-line react-hooks/set-state-in-effect
    setReduced(mql.matches);

    const handler = (event: MediaQueryListEvent) => {
      setReduced(event.matches);
    };

    mql.addEventListener("change", handler);
    return () => mql.removeEventListener("change", handler);
  }, []);

  return reduced;
}
