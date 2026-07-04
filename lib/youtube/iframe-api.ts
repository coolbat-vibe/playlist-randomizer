/** Loader for the YouTube IFrame Player API, resolved exactly once per page. */

let apiPromise: Promise<typeof YT> | null = null;

const IFRAME_API_SRC = "https://www.youtube.com/iframe_api";

/**
 * Loads the YouTube IFrame Player API and resolves with the global `YT`
 * namespace. Safe to call repeatedly — the underlying script is injected only
 * once and all callers share the same promise.
 */
export function loadYouTubeIframeApi(): Promise<typeof YT> {
  if (typeof window === "undefined") {
    return Promise.reject(
      new Error("The YouTube IFrame API can only be loaded in the browser."),
    );
  }

  if (window.YT?.Player) {
    return Promise.resolve(window.YT);
  }

  if (apiPromise) {
    return apiPromise;
  }

  apiPromise = new Promise<typeof YT>((resolve) => {
    // Preserve any previously registered ready callback so multiple loaders
    // do not clobber each other.
    const previousReady = window.onYouTubeIframeAPIReady;

    window.onYouTubeIframeAPIReady = () => {
      previousReady?.();
      if (window.YT) {
        resolve(window.YT);
      }
    };

    const existingScript = document.querySelector<HTMLScriptElement>(
      `script[src="${IFRAME_API_SRC}"]`,
    );

    // If the script tag already exists (e.g. injected by another caller), just
    // wait for the global ready callback to fire.
    if (existingScript) {
      return;
    }

    const script = document.createElement("script");
    script.src = IFRAME_API_SRC;
    document.head.appendChild(script);
  });

  return apiPromise;
}
