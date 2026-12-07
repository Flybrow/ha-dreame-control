// Configuration de la tuile, partagée par la tuile et son éditeur (sans dépendance circulaire).

import type { StringKey } from "../i18n";

export type TileButton = "start_pause" | "stop" | "dock" | "locate";
export const TILE_BUTTONS: Array<{ id: TileButton; label: StringKey }> = [
  { id: "start_pause", label: "start" },
  { id: "stop", label: "stop" },
  { id: "dock", label: "dock" },
  { id: "locate", label: "locate_sound" },
];

export interface TileConfig {
  type: string;
  entry_id?: string;
  name?: string;
  buttons?: TileButton[];
  /** Menu de choix du robot sur le nom (s'il y en a plusieurs) ; défaut : oui. */
  selector?: boolean;
}
