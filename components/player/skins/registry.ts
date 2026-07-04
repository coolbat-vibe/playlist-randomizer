import { DefaultSkin } from "@/components/player/skins/default-skin";
import { NeteaseVinylSkin } from "@/components/player/skins/netease-vinyl-skin";
import { TtPlayerSkin } from "@/components/player/skins/tt-player-skin";
import type { PlayerSkin, PlayerSkinComponent } from "@/components/player/skins/types";

/**
 * Registered player skins, keyed by their id. PlayerShell looks up the active
 * skin here and renders it inside the playing-surface frame.
 */
export const PLAYER_SKINS: Record<PlayerSkin, PlayerSkinComponent> = {
  default: DefaultSkin,
  "netease-vinyl": NeteaseVinylSkin,
  "tt-player": TtPlayerSkin,
};

export { DefaultSkin, NeteaseVinylSkin, TtPlayerSkin };
