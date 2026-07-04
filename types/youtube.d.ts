/**
 * Minimal ambient type declarations for the YouTube IFrame Player API.
 *
 * The API is injected at runtime by `https://www.youtube.com/iframe_api` and
 * exposes a global `YT` object. Only the surface used by this app is typed.
 */

declare namespace YT {
  export const PlayerState: {
    readonly UNSTARTED: -1;
    readonly ENDED: 0;
    readonly PLAYING: 1;
    readonly PAUSED: 2;
    readonly BUFFERING: 3;
    readonly CUED: 5;
  };

  export interface PlayerVars {
    autoplay?: 0 | 1;
    rel?: 0 | 1;
    playsinline?: 0 | 1;
    modestbranding?: 0 | 1;
    loop?: 0 | 1;
    controls?: 0 | 1;
  }

  export interface PlayerEvent {
    target: Player;
  }

  export interface StateChangeEvent extends PlayerEvent {
    data: number;
  }

  export interface PlayerOptions {
    width?: number | string;
    height?: number | string;
    videoId?: string;
    playerVars?: PlayerVars;
    events?: {
      onReady?: (event: PlayerEvent) => void;
      onStateChange?: (event: StateChangeEvent) => void;
      onError?: (event: StateChangeEvent) => void;
    };
  }

  export class Player {
    constructor(element: HTMLElement | string, options: PlayerOptions);
    loadVideoById(videoId: string): void;
    cueVideoById(videoId: string): void;
    playVideo(): void;
    pauseVideo(): void;
    seekTo(seconds: number, allowSeekAhead: boolean): void;
    getCurrentTime(): number;
    getDuration(): number;
    setVolume(volume: number): void;
    destroy(): void;
  }
}

interface Window {
  YT: typeof YT;
  onYouTubeIframeAPIReady?: () => void;
}
