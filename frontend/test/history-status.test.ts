// Historique : statut non prévu par l'interface traduit comme le capteur de statut.

import { describe, expect, it } from "vitest";
import type { DeviceInfo } from "../src/api";
import type { HomeAssistant } from "../src/ha-types";
import { translatedStatus } from "../src/views/history-data";

const device = { entry_id: "e", entities: { sensor: { status: "sensor.robot_status" } } } as unknown as DeviceInfo;
const hass = {
  states: { "sensor.robot_status": { entity_id: "sensor.robot_status", state: "charging", attributes: {} } },
  formatEntityState: (_obj: unknown, state?: string) => ({ follow_wall_cleaning: "Nettoyage le long des murs" })[state ?? ""] ?? state ?? "",
} as unknown as HomeAssistant;

describe("translatedStatus", () => {
  it("valeur du robot (« Follow wall cleaning ») traduite par le capteur de statut", () => {
    expect(translatedStatus(hass, device, "Follow wall cleaning")).toBe("Nettoyage le long des murs");
  });
  it("sans traduction, sans capteur ou sans formatEntityState : undefined (valeur brute affichée)", () => {
    expect(translatedStatus(hass, device, "Something new")).toBeUndefined();
    expect(translatedStatus(hass, { ...device, entities: {} } as DeviceInfo, "Follow wall cleaning")).toBeUndefined();
    expect(translatedStatus({ states: hass.states } as unknown as HomeAssistant, device, "Follow wall cleaning")).toBeUndefined();
  });
});
