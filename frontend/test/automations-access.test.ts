// Lecture des automatisations du robot : droits (non-administrateur) et provenance
// (fichier de l'éditeur de HA ou paquet YAML).

import { describe, expect, it } from "vitest";
import type { DeviceInfo } from "../src/api";
import type { HomeAssistant } from "../src/ha-types";
import { buildConfig, listRobotAutomations, newSchedule, readAutomationConfig } from "../src/views/automations";

const config = buildConfig({ ...newSchedule(), name: "Matin" }, { vacuum: "vacuum.robot" }, "dreame_control_a", "Robot");

const fakeHass = (opts: { admin: boolean; inFile: boolean }) => {
  const calls: string[] = [];
  const hass = {
    user: { is_admin: opts.admin },
    states: { "automation.matin": { entity_id: "automation.matin", state: "on", attributes: { id: "dreame_control_a", friendly_name: "Matin" } } },
    callApi: async (method: string, path: string) => {
      calls.push(`${method} ${path}`);
      if (!opts.admin) throw { status_code: 401 };
      if (!opts.inFile) throw { status_code: 404 };
      return config;
    },
    callWS: async (msg: Record<string, unknown>) => {
      calls.push(`WS ${msg.type}`);
      if (msg.type === "search/related") return { automation: ["automation.matin"] };
      // Comme HA : automation/config est réservé aux administrateurs.
      if (msg.type === "automation/config") {
        if (!opts.admin) throw { code: "unauthorized", message: "Unauthorized" };
        return { config };
      }
      // Lecture seule, ouverte à tous : automatisations liées au robot (serveur Dreame Control).
      if (msg.type === "dreame_control/schedules/list" && msg.entry_id === "e")
        return { automations: [{ entity_id: "automation.matin", id: "dreame_control_a", name: "Matin", config }] };
      throw new Error(`inattendu : ${msg.type}`);
    },
  } as unknown as HomeAssistant;
  return { hass, calls };
};

const device = { entry_id: "e", device_ids: ["d"], entities: {} } as unknown as DeviceInfo;

describe("lecture des automatisations", () => {
  it("non-administrateur : jamais l'API REST réservée (chaque 401 = connexion ratée pour HA)", async () => {
    const { hass, calls } = fakeHass({ admin: false, inFile: true });
    await readAutomationConfig(hass, "automation.matin");
    const items = await listRobotAutomations(hass, device);
    expect(calls.some((c) => c.startsWith("GET "))).toBe(false);
    // Configuration lue par la commande en lecture seule du serveur (automation/config lui
    // est refusé) : heure, résumé et étage connus pour l'affichage et « Lancer maintenant ».
    expect(calls).toContain("WS dreame_control/schedules/list");
    expect(items[0].config).toEqual(config);
    expect(items[0].simple?.name).toBe("Matin");
    expect(items[0].simple?.time).toBe(newSchedule().time);
  });

  it("administrateur : lue dans le fichier de l'éditeur, modifiable par l'éditeur simple", async () => {
    const { hass, calls } = fakeHass({ admin: true, inFile: true });
    const items = await listRobotAutomations(hass, device);
    expect(calls).toContain("GET config/automation/config/dreame_control_a");
    expect(items[0].simple).toBeDefined();
  });

  it("paquet YAML avec identifiant (absente du fichier) : « avancée », jamais réécrite (doublon)", async () => {
    const { hass } = fakeHass({ admin: true, inFile: false });
    const items = await listRobotAutomations(hass, device);
    expect(items[0].config).toEqual(config);
    expect(items[0].simple).toBeUndefined();
  });
});
