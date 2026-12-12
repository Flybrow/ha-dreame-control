// @vitest-environment happy-dom
// Gestion des cartes : restauration dont la sauvegarde préalable échoue (l'utilisateur choisit
// de continuer sans, ou non) et renommage (nom envoyé sans espaces autour).

import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { loadLanguage } from "../../src/i18n";
import "../../src/views/maps-panel";
import type { DeviceInfo } from "../../src/api";
import type { HomeAssistant } from "../../src/ha-types";
import { settle } from "./helpers";

const map = (map_id: number, selected: boolean) => ({
  map_id,
  map_index: map_id,
  custom_name: `Étage ${map_id}`,
  selected,
  recovery: map_id === 3 ? [{ index: 2, ts: 1700000000, type: "edited", name: "r2" }] : [],
});
const LIST = { maps: [map(3, true), map(4, false)], multi_map: true, can_recover: true, running: false };
const RAW = { size: [0, 0, 0, 0, 10, 10, 50, 0, [0, 0, 0, 0], null], data: {}, map_id: 3, segments: [] };

type Panel = HTMLElement & { updateComplete: Promise<boolean> };

/** `action` répond aux « dreame_control/maps/action » ; les appels sont gardés dans `actions`. */
const mount = async (action: (msg: Record<string, unknown>) => Promise<unknown>) => {
  const actions: Array<Record<string, unknown>> = [];
  const hass = {
    user: { is_admin: true },
    language: "fr",
    locale: { language: "fr" },
    states: { "vacuum.robot": { entity_id: "vacuum.robot", state: "docked", attributes: {} } },
    callWS: async (msg: Record<string, unknown>) => {
      if (msg.type === "dreame_control/maps/list") return LIST;
      if (msg.type === "dreame_control/map/recovery") return { map: RAW, names: {} };
      if (msg.type === "dreame_control/maps/action") {
        actions.push(msg);
        return action(msg);
      }
      return null;
    },
  } as unknown as HomeAssistant;
  const device = { entry_id: "e1", name: "Robot", device_ids: ["d1"], entities: { vacuum: { vacuum: "vacuum.robot" } } } as unknown as DeviceInfo;
  const el = document.createElement("dc-maps-panel") as Panel;
  Object.assign(el, { hass, device });
  document.body.append(el);
  await settle(el);
  return { el, actions };
};
const buttons = (el: Panel) => [...el.shadowRoot!.querySelectorAll<HTMLButtonElement>("button")];
const button = (el: Panel, text: string) => buttons(el).find((b) => b.textContent!.trim() === text);
const message = (el: Panel) => el.shadowRoot!.querySelector(".message")?.textContent?.trim() ?? "";

/** Aperçu de la version de l'étage 3 puis « Restaurer ». */
const restore = async (el: Panel) => {
  el.shadowRoot!.querySelector<HTMLButtonElement>("button.row-button")!.click();
  await settle(el);
  button(el, "Restaurer")!.click();
  await settle(el);
};
const backupFailed = { code: "backup_failed", message: "carte illisible" };
const RESTORE = { type: "dreame_control/maps/action", entry_id: "e1", op: "restore", map_id: 3, index: 2, name: "r2" };

beforeAll(() => loadLanguage({ language: "fr", locale: { language: "fr" } } as unknown as HomeAssistant));
afterEach(() => {
  document.body.innerHTML = "";
  vi.unstubAllGlobals();
});

describe("restauration : sauvegarde préalable impossible", () => {
  it("l'utilisateur continue : deuxième envoi avec skip_backup, puis « Carte restaurée »", async () => {
    const confirm = vi.fn((_text: string) => true);
    vi.stubGlobal("confirm", confirm);
    const { el, actions } = await mount(async (msg) => {
      if (!msg.skip_backup) throw backupFailed;
      return { confirmed: true };
    });
    await restore(el);
    expect(confirm).toHaveBeenCalledTimes(2);
    expect(confirm.mock.calls[1][0]).toContain("La sauvegarde de la carte avant restauration a échoué");
    expect(actions).toEqual([RESTORE, { ...RESTORE, skip_backup: true }]);
    expect(message(el)).toContain("Carte restaurée");
  });

  it("l'utilisateur refuse : un seul envoi (sans skip_backup), aucune erreur affichée", async () => {
    const confirm = vi.fn((text: string) => !text.includes("a échoué"));
    vi.stubGlobal("confirm", confirm);
    const { el, actions } = await mount(async () => {
      throw backupFailed;
    });
    await restore(el);
    expect(confirm).toHaveBeenCalledTimes(2);
    expect(actions).toEqual([RESTORE]);
    expect(el.shadowRoot!.querySelector(".message.error, .error")).toBeNull();
    // Boutons de nouveau utilisables.
    expect(button(el, "Restaurer")!.disabled).toBe(false);
  });

  it("restauration elle-même refusée : pas de second essai, erreur affichée", async () => {
    vi.stubGlobal("confirm", () => true);
    const { el, actions } = await mount(async () => {
      throw { code: "failed", message: "robot occupé" };
    });
    await restore(el);
    expect(actions).toEqual([RESTORE]);
    expect(message(el)).toContain("robot occupé");
  });

  it("première confirmation refusée : rien n'est envoyé", async () => {
    vi.stubGlobal("confirm", () => false);
    const { el, actions } = await mount(async () => ({ confirmed: true }));
    await restore(el);
    expect(actions).toEqual([]);
  });
});

describe("renommage d'une carte", () => {
  it("nom saisi avec des espaces autour : envoyé sans eux", async () => {
    const { el, actions } = await mount(async () => ({ confirmed: true }));
    const item = [...el.shadowRoot!.querySelectorAll(".item")].find((i) => i.textContent!.includes("Étage 4"))!;
    [...item.querySelectorAll<HTMLButtonElement>("button")].find((b) => b.textContent!.trim() === "Renommer")!.click();
    await settle(el);
    const input = el.shadowRoot!.querySelector<HTMLInputElement>("input[type=text]")!;
    expect(input.value).toBe("Étage 4");
    input.value = "   ";
    input.dispatchEvent(new Event("input"));
    await settle(el);
    // Nom vide : « Appliquer » bloqué.
    expect(button(el, "Appliquer")!.disabled).toBe(true);
    input.value = "  Grenier  ";
    input.dispatchEvent(new Event("input"));
    await settle(el);
    button(el, "Appliquer")!.click();
    await settle(el);
    expect(actions).toEqual([{ type: "dreame_control/maps/action", entry_id: "e1", op: "rename", map_id: 4, name: "Grenier" }]);
    // Champ refermé après l'envoi.
    expect(el.shadowRoot!.querySelector("input[type=text]")).toBeNull();
  });
});
