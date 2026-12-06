// Page de démonstration : faux Home Assistant + logement fictif.
// Sert aux captures du README (aucune donnée réelle) : demo/index.html?dark=1&narrow=1

import "../src/index";
import type { HassEntity, HomeAssistant } from "../src/ha-types";
import { fakeMap, ROOMS, roomNames } from "./fake-map";

const params = new URLSearchParams(location.search);
const dark = params.get("dark") !== "0";
const lang = params.get("lang") ?? "fr";
const tab = Number(params.get("tab") ?? 0);
const selectRooms = params.get("rooms");

const ent = (entity_id: string, state: string, attributes: Record<string, unknown> = {}): HassEntity => ({
  entity_id,
  state,
  attributes: { friendly_name: `Robot ${attributes.name ?? entity_id.split(".")[1].replace("robot_", "").replace(/_/g, " ")}`, ...attributes },
  last_changed: "",
  last_updated: "",
});

const LABELS: Record<string, string> = {
  cleaning: "Nettoyage",
  quiet: "Silencieuse",
  standard: "Classique",
  strong: "Forte",
  turbo: "Turbo",
  "1x": "Après chaque tâche",
  "2x": "Après deux nettoyages",
  "3x": "Après trois nettoyages",
};

const history = Object.fromEntries(
  [0, 1, 2, 3, 4, 5].map((d) => [
    `12-0${6 - d} 10:00`,
    { timestamp: Date.now() / 1000 - d * 86400, cleaning_time: `${40 + d} min`, cleaned_area: `${58 + d} m²`, status: d % 3 ? "Cleaning" : "Room cleaning", completed: d !== 1 },
  ]),
);

const states: Record<string, HassEntity> = Object.fromEntries(
  [
    ent("vacuum.robot", "cleaning", {
      name: "",
      battery_level: 76,
      cleaned_area: 18,
      cleaning_time: 14,
      rooms: { "Carte 1": ROOMS.map((r) => ({ id: r.id, name: r.name })) },
      water_volume: "medium",
    }),
    ent("select.robot_suction_level", "standard", { options: ["quiet", "standard", "strong", "turbo"], name: "Aspiration" }),
    ent("select.robot_auto_empty_frequency", "1x", { options: ["1x", "2x", "3x"], name: "Fréquence de vidage automatique" }),
    ent("switch.robot_dnd", "on", { name: "Ne pas déranger" }),
    ent("time.robot_dnd_start", "22:00:00", { name: "Début ne pas déranger" }),
    ent("time.robot_dnd_end", "08:00:00", { name: "Fin ne pas déranger" }),
    ent("switch.robot_auto_dust_collecting", "on", { name: "Vidage automatique" }),
    ent("switch.robot_carpet_boost", "on", { name: "Booster tapis" }),
    ent("switch.robot_child_lock", "off", { name: "Verrouillage enfant" }),
    ent("number.robot_volume", "60", { min: 0, max: 100, step: 1, unit_of_measurement: "%", name: "Volume" }),
    ent("sensor.robot_main_brush_left", "82", { name: "Brosse principale" }),
    ent("sensor.robot_main_brush_time_left", "246", { name: "Temps restant brosse principale" }),
    ent("sensor.robot_side_brush_left", "41", { name: "Brosse latérale" }),
    ent("sensor.robot_side_brush_time_left", "82", { name: "Temps restant brosse latérale" }),
    ent("sensor.robot_filter_left", "9", { name: "Filtre" }),
    ent("sensor.robot_filter_time_left", "14", { name: "Temps restant filtre" }),
    ent("sensor.robot_total_cleaned_area", "4210", { name: "Surface totale" }),
    ent("sensor.robot_total_cleaning_time", "5130", { name: "Durée totale" }),
    ent("sensor.robot_cleaning_count", "127", { name: "Nettoyages" }),
    ent("sensor.robot_first_cleaning_date", "2026-03-01T08:00:00+00:00", { name: "Premier nettoyage" }),
    ent("sensor.robot_cleaning_history", "", { ...history, name: "Historique" }),
    ent("sensor.robot_error", "no_error", { name: "Erreur" }),
    ent("button.robot_reset_main_brush", "unknown", { name: "Réinitialiser brosse principale" }),
    ent("button.robot_reset_side_brush", "unknown", { name: "Réinitialiser brosse latérale" }),
    ent("button.robot_reset_filter", "unknown", { name: "Réinitialiser filtre" }),
  ].map((e) => [e.entity_id, e]),
);

const entities: Record<string, Record<string, string>> = {};
for (const id of Object.keys(states)) {
  const [platform, object] = id.split(".");
  const key = platform === "vacuum" ? "dreame_control" : object.replace(/^robot_/, "");
  (entities[platform] ??= {})[key] = id;
}

const device = { entry_id: "demo", name: "Robot", model: "demo", firmware: "1", entities };

const schedules = [
  { id: "a", name: "Semaine", enabled: true, time: "10:00", days: [0, 1, 2, 3, 4], mode: "all", rooms: [], zones: [], repeats: 1, suction: null, only_when_away: true },
  { id: "b", name: "Cuisine après le dîner", enabled: true, time: "21:30", days: [0, 1, 2, 3, 4, 5, 6], mode: "rooms", rooms: [2], zones: [], repeats: 2, suction: "strong", only_when_away: false },
  { id: "c", name: "", enabled: false, time: "14:00", days: [5], mode: "rooms", rooms: [4, 5], zones: [], repeats: 1, suction: null, only_when_away: false },
];

const hass: HomeAssistant = {
  states,
  language: lang,
  locale: { language: lang },
  themes: { darkMode: dark },
  connection: {
    subscribeMessage: async <T,>(cb: (msg: T) => void) => {
      let step = 0;
      cb({ map: fakeMap(true, step), names: roomNames } as T);
      if (params.get("static") === "1") return async () => undefined;
      const timer = setInterval(() => cb({ map: fakeMap(true, ++step % 8), names: roomNames } as T), 3000);
      return async () => clearInterval(timer);
    },
  },
  callWS: async <T,>(msg: Record<string, unknown>): Promise<T> => {
    switch (msg.type) {
      case "dreame_control/devices":
        return [device] as T;
      case "dreame_control/schedules/list":
        return schedules as T;
      case "dreame_control/history/list":
        return [] as T;
      case "dreame_control/map/history":
        return { map: fakeMap(true, 20), names: roomNames } as T;
      case "dreame_control/maps/list":
        return { maps: [{ map_id: 1, map_index: 1, custom_name: "Rez-de-chaussée", selected: true, recovery: [] }], multi_map: false, can_recover: true, running: false } as T;
      default:
        return undefined as T;
    }
  },
  callService: async () => undefined,
  formatEntityState: (obj, state) => LABELS[state ?? obj.state] ?? state ?? obj.state,
};

const panel = document.createElement("dreame-control-panel") as HTMLElement & { hass: HomeAssistant; narrow: boolean };
panel.hass = hass;
panel.narrow = params.get("narrow") === "1";
document.body.classList.toggle("dark", dark);
document.body.append(panel);

// Mise en situation : onglet et sélection voulus pour la capture.
const deep = (root: ParentNode, selector: string): HTMLElement | null => {
  const found = root.querySelector<HTMLElement>(selector);
  if (found) return found;
  for (const el of root.querySelectorAll<HTMLElement>("*")) {
    if (el.shadowRoot) {
      const inner = deep(el.shadowRoot, selector);
      if (inner) return inner;
    }
  }
  return null;
};
setTimeout(() => {
  if (tab) deep(document, `.tabs button:nth-child(${tab + 1})`)?.click();
  setTimeout(() => {
    if (selectRooms) {
      deep(document, ".segmented button:nth-child(2)")?.click();
      const view = deep(document, "dc-clean-section") as unknown as { onMapTap(d: { room: number; mm: number[] }): void };
      for (const id of selectRooms.split(",")) view?.onMapTap({ room: Number(id), mm: [0, 0] });
    }
  }, 300);
}, 800);
