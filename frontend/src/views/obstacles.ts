// Noms des types d'obstacles détectés par l'IA (codes de l'appareil).

import type { HomeAssistant } from "../ha-types";
import { localize, type StringKey } from "../i18n";

const TYPES: Record<number, StringKey> = {
  129: "obs_scale",
  130: "obs_thread",
  131: "obs_wire",
  132: "obs_toy",
  133: "obs_shoes",
  134: "obs_sock",
  135: "obs_pet_waste",
  136: "obs_trash_can",
  137: "obs_fabric",
  138: "obs_power_strip",
  139: "obs_stain",
  158: "obs_pet",
  209: "obs_food_bowl",
  210: "obs_pet_bed",
};

export const obstacleName = (hass: HomeAssistant | undefined, type: number): string =>
  localize(hass, TYPES[type] ?? "obs_other");
