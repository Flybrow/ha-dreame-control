// Fonctions d'accès partagées : noms de pièces selon l'étage, messages d'erreur.

import { describe, expect, it } from "vitest";
import { errorText, forgetWearThreshold, roomNamesFor, wearThreshold } from "../src/api";
import type { HassEntity, HomeAssistant } from "../src/ha-types";

const vacuum = {
  entity_id: "vacuum.robot",
  state: "docked",
  attributes: {
    selected_map: "Maison",
    selected_map_id: 3,
    rooms: { Maison: [{ id: 1, name: "Cuisine" }], Étage: [{ id: 1, name: "Chambre" }] },
  },
} as unknown as HassEntity;

describe("roomNamesFor", () => {
  it("carte de l'étage sélectionné : noms traduits de l'aspirateur", () => {
    // Carte en direct 17, enregistrée 3 (cas réel) : c'est l'étage sélectionné.
    expect(roomNamesFor({ map_id: 17, saved_map_id: 3 }, { "1": "Kitchen" }, vacuum)).toEqual({ "1": "Cuisine" });
  });

  it("autre étage : jamais les noms de l'étage sélectionné", () => {
    expect(roomNamesFor({ map_id: 5, saved_map_id: 5 }, { "1": "Bedroom" }, vacuum)).toEqual({ "1": "Bedroom" });
  });

  it("saved_map_id = 0 : l'étage est la carte elle-même", () => {
    expect(roomNamesFor({ map_id: 3, saved_map_id: 0 }, { "1": "Kitchen" }, vacuum)).toEqual({ "1": "Cuisine" });
  });

  it("sans aspirateur : noms du serveur", () => {
    expect(roomNamesFor({ map_id: 3 }, { "1": "Kitchen" }, undefined)).toEqual({ "1": "Kitchen" });
  });
});

describe("errorText", () => {
  const hass = { language: "fr", locale: { language: "fr" } } as unknown as HomeAssistant;

  it("message d'une erreur WebSocket", () => {
    expect(errorText({ code: "failed", message: "Boom" })).toBe("Boom");
  });

  it("rejet de hass.callApi (sans message) : jamais « [object Object] »", () => {
    const text = errorText({ error: "Bad Request", status_code: 400, body: { message: "Message malformed" } });
    expect(text).toBe("Message malformed");
    expect(errorText({ error: "Unauthorized", status_code: 401 })).not.toContain("[object");
  });

  it("« other_floor » a son propre message, distinct de « other_map »", () => {
    const floor = errorText({ code: "other_floor", message: "x" }, hass);
    const map = errorText({ code: "other_map", message: "x" }, hass);
    expect(floor).not.toBe("x");
    expect(floor).not.toBe(map);
  });

  it("codes connus traduits quand hass est fourni", () => {
    expect(errorText({ code: "offline", message: "The robot is offline" }, hass)).not.toBe("The robot is offline");
  });
});

describe("wearThreshold", () => {
  const admin = (callWS: (msg: unknown) => Promise<unknown>) =>
    ({ user: { is_admin: true }, callWS } as unknown as HomeAssistant);

  it("une erreur passagère n'est pas mise en cache", async () => {
    let calls = 0;
    const hass = admin(async () => {
      calls++;
      if (calls === 1) throw new Error("connexion perdue");
      return { settings: { consumable_threshold: 25 } };
    });
    expect(await wearThreshold(hass, "e1")).toBeUndefined();
    expect(await wearThreshold(hass, "e1")).toBe(25);
    expect(calls).toBe(2);
  });

  it("valeur mise en cache, relue après forgetWearThreshold", async () => {
    let value = 15;
    let calls = 0;
    const hass = admin(async () => {
      calls++;
      return { settings: { consumable_threshold: value } };
    });
    expect(await wearThreshold(hass, "e2")).toBe(15);
    value = 30;
    expect(await wearThreshold(hass, "e2")).toBe(15);
    forgetWearThreshold("e2");
    expect(await wearThreshold(hass, "e2")).toBe(30);
    expect(calls).toBe(2);
  });
});
