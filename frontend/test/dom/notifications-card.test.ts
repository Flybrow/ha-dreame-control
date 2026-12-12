// @vitest-environment happy-dom
// Carte « Notifications » : réglages lus au serveur, chaque changement enregistré (valeurs
// renvoyées par le serveur affichées), refus → erreur et état réellement enregistré relu.

import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { WEAR_THRESHOLD_CHANGED } from "../../src/api";
import { loadLanguage } from "../../src/i18n";
import "../../src/views/notifications-card";
import { settle } from "./helpers";
import { FR, entity, fakeDevice, fakeHass, fr } from "./fake-hass";

type Card = HTMLElement & { updateComplete: Promise<boolean> };

const settings = (patch: Record<string, unknown> = {}) => ({
  notify_targets: ["mobile_app_pixel_7"],
  notify_finished: true,
  notify_error: false,
  notify_consumable: true,
  todo_entity: null,
  consumable_threshold: 12,
  ...patch,
});
const payload = (patch: Record<string, unknown> = {}) => ({
  settings: settings(patch),
  notify_services: ["mobile_app_pixel_7", "mobile_app_ipad_salon"],
  todo_entities: ["todo.courses"],
});

const mount = async (ws: Record<string, unknown>) => {
  const fake = fakeHass({ ws, states: [entity("todo.courses", "0", { friendly_name: "Liste de courses" })] });
  const el = document.createElement("dc-notifications-card") as Card;
  Object.assign(el, { hass: fake.hass, device: fakeDevice({}) });
  document.body.append(el);
  await settle(el);
  return { el, ...fake };
};
const root = (el: Card) => el.shadowRoot!;
const switchOf = (el: Card, label: string) => root(el).querySelector<HTMLButtonElement>(`button[role="switch"][aria-label="${label}"]`)!;
const selectOf = (el: Card, label: string) => root(el).querySelector<HTMLSelectElement>(`select[aria-label="${label}"]`)!;
const sent = (callWS: { mock: { calls: Array<[Record<string, unknown>]> } }) =>
  callWS.mock.calls.map(([m]) => m).filter((m) => m.type === "dreame_control/settings/set");

beforeAll(() => loadLanguage(FR));
afterEach(() => {
  document.body.innerHTML = "";
});

describe("notifications : affichage", () => {
  it("téléphones nommés sans « mobile_app_ », choix de l'utilisateur cochés, seuil inhabituel proposé", async () => {
    const { el, callWS } = await mount({ "dreame_control/settings/get": payload() });
    expect(callWS).toHaveBeenCalledWith({ type: "dreame_control/settings/get", entry_id: "e1" });
    expect(switchOf(el, "pixel 7").getAttribute("aria-checked")).toBe("true");
    expect(switchOf(el, "ipad salon").getAttribute("aria-checked")).toBe("false");
    expect(switchOf(el, fr("notify_error")).getAttribute("aria-checked")).toBe("false");
    // Liste « À faire » : nom de l'entité ; seuil 12 % (réglé ailleurs) ajouté aux choix, trié.
    expect([...selectOf(el, fr("todo_list")).options].map((o) => o.textContent)).toEqual([fr("todo_none"), "Liste de courses"]);
    expect([...selectOf(el, fr("wear_threshold")).options].map((o) => o.value)).toEqual(["5", "10", "12", "15", "20", "30"]);
    // Option marquée choisie (happy-dom calcule mal la valeur d'un menu rempli après coup).
    expect([...selectOf(el, fr("wear_threshold")).options].filter((o) => o.hasAttribute("selected")).map((o) => o.value)).toEqual(["12"]);
  });

  it("aucun téléphone : conseil d'installer l'application, pas d'options d'envoi", async () => {
    const { el } = await mount({ "dreame_control/settings/get": { ...payload({ notify_targets: [] }), notify_services: [] } });
    expect(root(el).textContent).toContain(fr("notify_none"));
    expect(switchOf(el, fr("notify_finished"))).toBeNull();
  });

  it("lecture refusée : l'erreur est dite (pas une carte vide)", async () => {
    const { el } = await mount({
      "dreame_control/settings/get": () => Promise.reject({ code: "offline", message: "hors ligne" }),
    });
    expect(root(el).querySelector('[role="status"].error')!.textContent).toBe(fr("error_offline"));
  });
});

describe("notifications : changements", () => {
  it("bascule : réglages complets envoyés, seuil d'usure oublié (relu par les autres vues)", async () => {
    const changed = vi.fn();
    window.addEventListener(WEAR_THRESHOLD_CHANGED, changed);
    const { el, callWS } = await mount({ "dreame_control/settings/get": payload(), "dreame_control/settings/set": (m: Record<string, unknown>) => m.settings });
    switchOf(el, fr("notify_error")).click();
    await settle(el);
    expect(sent(callWS)).toEqual([{ type: "dreame_control/settings/set", entry_id: "e1", settings: settings({ notify_error: true }) }]);
    expect(switchOf(el, fr("notify_error")).getAttribute("aria-checked")).toBe("true");
    expect(changed).toHaveBeenCalledTimes(1);
    expect((changed.mock.calls[0][0] as CustomEvent).detail).toBe("e1");
    window.removeEventListener(WEAR_THRESHOLD_CHANGED, changed);
  });

  it("téléphone ajouté puis retiré de la liste d'envoi", async () => {
    const { el, callWS } = await mount({ "dreame_control/settings/get": payload(), "dreame_control/settings/set": (m: Record<string, unknown>) => m.settings });
    switchOf(el, "ipad salon").click();
    await settle(el);
    switchOf(el, "pixel 7").click();
    await settle(el);
    expect(sent(callWS).map((m) => (m.settings as { notify_targets: string[] }).notify_targets)).toEqual([
      ["mobile_app_pixel_7", "mobile_app_ipad_salon"],
      ["mobile_app_ipad_salon"],
    ]);
  });

  it("dernier téléphone retiré : les types de notification disparaissent", async () => {
    const { el } = await mount({ "dreame_control/settings/get": payload(), "dreame_control/settings/set": (m: Record<string, unknown>) => m.settings });
    switchOf(el, "pixel 7").click();
    await settle(el);
    expect(switchOf(el, fr("notify_finished"))).toBeNull();
  });

  it("liste « À faire » et seuil : valeur envoyée (aucune liste → null), valeur du serveur affichée", async () => {
    const { el, callWS } = await mount({
      "dreame_control/settings/get": payload({ todo_entity: "todo.courses" }),
      // Le serveur borne le seuil : sa valeur l'emporte sur celle demandée.
      "dreame_control/settings/set": (m: Record<string, unknown>) => ({ ...(m.settings as object), consumable_threshold: 20 }),
    });
    const todo = selectOf(el, fr("todo_list"));
    expect(todo.value).toBe("todo.courses");
    todo.value = "";
    todo.dispatchEvent(new Event("change"));
    await settle(el);
    expect((sent(callWS)[0].settings as { todo_entity: unknown }).todo_entity).toBeNull();
    const threshold = selectOf(el, fr("wear_threshold"));
    threshold.value = "30";
    threshold.dispatchEvent(new Event("change"));
    await settle(el);
    expect((sent(callWS)[1].settings as { consumable_threshold: unknown }).consumable_threshold).toBe(30);
    expect(selectOf(el, fr("wear_threshold")).value).toBe("20");
  });

  it("enregistrement refusé : erreur affichée, état relu au serveur", async () => {
    let reads = 0;
    const { el } = await mount({
      "dreame_control/settings/get": () => (++reads === 1 ? payload() : payload({ notify_finished: false })),
      "dreame_control/settings/set": () => Promise.reject({ code: "offline", message: "hors ligne" }),
    });
    switchOf(el, fr("notify_error")).click();
    await settle(el);
    expect(reads).toBe(2);
    expect(root(el).querySelector('[role="status"].error')!.textContent).toBe(fr("error_offline"));
    // Affichage = ce que le serveur a vraiment : le choix refusé est annulé, l'autre changement repris.
    expect(switchOf(el, fr("notify_error")).getAttribute("aria-checked")).toBe("false");
    expect(switchOf(el, fr("notify_finished")).getAttribute("aria-checked")).toBe("false");
  });

  it("refus puis relecture impossible : retour à l'état d'avant", async () => {
    let reads = 0;
    const { el } = await mount({
      "dreame_control/settings/get": () => (++reads === 1 ? payload() : Promise.reject(new Error("coupé"))),
      "dreame_control/settings/set": () => Promise.reject(new Error("refusé")),
    });
    switchOf(el, fr("notify_error")).click();
    await settle(el);
    expect(switchOf(el, fr("notify_error")).getAttribute("aria-checked")).toBe("false");
    expect(root(el).querySelector('[role="status"].error')!.textContent).toBe("refusé");
  });

  it("enregistrement réussi après un refus : l'erreur disparaît", async () => {
    let fail = true;
    const { el } = await mount({
      "dreame_control/settings/get": payload(),
      "dreame_control/settings/set": (m: Record<string, unknown>) => (fail ? Promise.reject(new Error("refusé")) : m.settings),
    });
    switchOf(el, fr("notify_error")).click();
    await settle(el);
    expect(root(el).querySelector('[role="status"].error')).not.toBeNull();
    fail = false;
    switchOf(el, fr("notify_error")).click();
    await settle(el);
    expect(root(el).querySelector('[role="status"].error')).toBeNull();
  });
});
