// @vitest-environment happy-dom
// Carte Agenda : « Prochain nettoyage » compte aussi les programmations enregistrées dans le
// robot (elles partent sans Home Assistant), pas seulement les automatisations.

import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { loadLanguage } from "../../src/i18n";
import "../../src/views/overview-cards";
import type { DcAgendaCard } from "../../src/views/overview-cards";
import type { DeviceInfo } from "../../src/api";
import type { HomeAssistant } from "../../src/ha-types";

const task = (id: number, time: string, extra: Record<string, unknown> = {}) => ({
  id,
  enabled: true,
  invalid: false,
  time,
  repeats: "1111111",
  once: false,
  map_id: "0",
  suction_level: 1,
  water_volume: 2,
  options: null,
  ...extra,
});

const mount = async (schedule: unknown[], timezone = "Europe/Paris") => {
  const hass = {
    user: { is_admin: true },
    language: "fr",
    locale: { language: "fr", time_format: "24", time_zone: "server" },
    config: { time_zone: "Europe/Paris" },
    states: {
      "vacuum.robot": { entity_id: "vacuum.robot", state: "docked", attributes: { selected_map_id: 3, timezone, schedule } },
    },
    callWS: async () => ({}),
  } as unknown as HomeAssistant;
  const device = { entry_id: "e1", name: "Robot", device_ids: [], entities: { vacuum: { vacuum: "vacuum.robot" } } } as unknown as DeviceInfo;
  const el = document.createElement("dc-agenda-card") as DcAgendaCard;
  Object.assign(el, { hass, device });
  document.body.append(el);
  await el.updateComplete;
  await new Promise((r) => setTimeout(r, 0));
  await el.updateComplete;
  return el;
};
const nextText = (el: DcAgendaCard) => el.shadowRoot!.querySelector(".row .value")!.textContent!.trim();

beforeAll(() => loadLanguage({ language: "fr", locale: { language: "fr" } } as unknown as HomeAssistant));

afterEach(() => {
  document.body.innerHTML = "";
  vi.useRealTimers();
});

describe("agenda et programmations du robot (DOM)", () => {
  it("la prochaine programmation active du robot est affichée", async () => {
    vi.useFakeTimers({ now: new Date("2026-12-11T11:00:00Z"), toFake: ["Date"] });
    const el = await mount([task(1, "20:09"), task(2, "14:00", { enabled: false }), task(3, "13:00", { map_id: "4", options: ["1"] })]);
    expect(nextText(el)).toContain("20:09");
    expect(nextText(el)).toContain("Programmation du robot");
  });

  it("aucune programmation : « Aucun »", async () => {
    const el = await mount([]);
    expect(nextText(el)).toBe("Aucun");
  });

  it("fuseau du robot non reconnu : celui de Home Assistant, la carte s'affiche", async () => {
    vi.useFakeTimers({ now: new Date("2026-12-11T11:00:00Z"), toFake: ["Date"] });
    const el = await mount([task(1, "20:09")], "GMT+01:00");
    expect(nextText(el)).toContain("20:09");
  });

  const custom = (overrides: Record<string, unknown> = {}) => ({
    id: "dreame_control_x",
    alias: "Nettoyage quotidien",
    triggers: [{ trigger: "time", at: "10:00:00", weekday: ["mon", "tue", "wed", "thu", "fri"] }],
    conditions: [
      { alias: "dc:map", condition: "template", value_template: "{{ state_attr('vacuum.robot', 'selected_map_id') | int(-1) == 3 }}" },
      { condition: "cover.shutter_is_open", target: { entity_id: "cover.chambre" } },
    ],
    actions: [{ action: "dreame_control.vacuum_clean_segment", target: { entity_id: "vacuum.robot" }, data: { segments: [1] } }],
    ...overrides,
  });
  const mountCustom = async (config: Record<string, unknown>, admin = true) => {
    const hass = {
      user: { is_admin: admin },
      language: "fr",
      locale: { language: "fr", time_format: "24", time_zone: "server" },
      config: { time_zone: "Europe/Paris" },
      states: {
        "vacuum.robot": { entity_id: "vacuum.robot", state: "docked", attributes: { selected_map_id: 3, timezone: "Europe/Paris", schedule: [] } },
        "automation.nettoyage": { entity_id: "automation.nettoyage", state: "on", attributes: { id: "dreame_control_x", friendly_name: "Nettoyage quotidien" } },
      },
      callWS: async (msg: Record<string, unknown>) => {
        if (msg.type === "search/related") return { automation: ["automation.nettoyage"] };
        // Non-administrateur : vue réduite du serveur (sans configuration complète).
        if (msg.type === "dreame_control/schedules/list")
          return { automations: [{ entity_id: "automation.nettoyage", id: "dreame_control_x", name: "Nettoyage quotidien", config: null, agenda: config }] };
        return {};
      },
      callApi: async () => config,
    } as unknown as HomeAssistant;
    const device = { entry_id: "e1", name: "Robot", device_ids: ["d1"], entities: { vacuum: { vacuum: "vacuum.robot" } } } as unknown as DeviceInfo;
    const el = document.createElement("dc-agenda-card") as DcAgendaCard;
    Object.assign(el, { hass, device });
    document.body.append(el);
    for (let i = 0; i < 5; i++) {
      await new Promise((r) => setTimeout(r, 0));
      await el.updateComplete;
    }
    return el;
  };

  it("automatisation personnalisée (modifiée dans HA) : prochain départ d'après son heure fixe", async () => {
    vi.useFakeTimers({ now: new Date("2026-12-11T20:44:00Z"), toFake: ["Date"] });
    for (const admin of [true, false]) {
      const el = await mountCustom(custom(), admin);
      expect(nextText(el)).toMatch(/lundi.*10:00.*Nettoyage quotidien/);
      el.remove();
    }
  });

  it("personnalisée d'un autre étage, ou qui ne nettoie pas : « Aucun »", async () => {
    vi.useFakeTimers({ now: new Date("2026-12-11T20:44:00Z"), toFake: ["Date"] });
    const otherFloor = custom({ conditions: [{ alias: "dc:map", condition: "template", value_template: "{{ x | int(-1) == 4 }}" }] });
    expect(nextText(await mountCustom(otherFloor))).toBe("Aucun");
    document.body.innerHTML = "";
    expect(nextText(await mountCustom(custom({ actions: [{ action: "vacuum.return_to_base", target: { entity_id: "vacuum.robot" } }] })))).toBe("Aucun");
  });
});
