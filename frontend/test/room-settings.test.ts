// Réglages de pièces et de tapis, nouvelle carte : par les commandes protégées du serveur.

import { describe, expect, it } from "vitest";
import { decideTemporaryMap, saveRoomSetting } from "../src/api";
import type { HomeAssistant } from "../src/ha-types";

const recorder = () => {
  const sent: Record<string, unknown>[] = [];
  const hass = { callWS: async (msg: Record<string, unknown>) => (sent.push(msg), null) } as unknown as HomeAssistant;
  return { hass, sent };
};

describe("saveRoomSetting", () => {
  it("envoie l'étage affiché, que le serveur compare à celui du robot", async () => {
    const { hass, sent } = recorder();
    await saveRoomSetting(hass, "e1", { setting: "hidden_segments", segments: [2, 5] }, 3);
    expect(sent).toEqual([{ type: "dreame_control/rooms/settings", entry_id: "e1", setting: "hidden_segments", segments: [2, 5], map_id: 3 }]);
  });

  it("tapis : identifiant dans carpet_id (« id » est celui du message WebSocket)", async () => {
    const { hass, sent } = recorder();
    await saveRoomSetting(hass, "e1", { setting: "carpet_type", carpet_id: 4, object_type: 1, value: 6 });
    expect(sent[0]).not.toHaveProperty("id");
    expect(sent[0]).toMatchObject({ carpet_id: 4, object_type: 1, value: 6 });
    expect(sent[0]).not.toHaveProperty("map_id");
  });
});

describe("decideTemporaryMap", () => {
  it("garder ou abandonner la nouvelle carte", async () => {
    const { hass, sent } = recorder();
    await decideTemporaryMap(hass, "e1", "keep");
    await decideTemporaryMap(hass, "e1", "discard");
    expect(sent.map((m) => [m.type, m.op])).toEqual([
      ["dreame_control/map/temporary", "keep"],
      ["dreame_control/map/temporary", "discard"],
    ]);
  });
});
