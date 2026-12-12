// @vitest-environment happy-dom
// Gestion des cartes : aperçu d'une version (affiché, refermé, réponse périmée ignorée, liste
// relue si elle a changé), carte Wi-Fi, renommage, cartographies rapide et complète.

import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { loadLanguage } from "../../src/i18n";
import "../../src/views/maps-panel";
import type { MapModel } from "../../src/map/model";
import { settle } from "./helpers";
import { FR, buttonText, entity, fakeDevice, fakeHass, fr } from "./fake-hass";

type Panel = HTMLElement & { updateComplete: Promise<boolean> };
/** Aperçu retiré : événement sans détail (null). */
type Preview = { model: MapModel; label: string } | null;

const map = (map_id: number, selected: boolean) => ({
  map_id,
  map_index: map_id,
  custom_name: `Étage ${map_id}`,
  selected,
  recovery: [
    { index: 0, ts: null, type: "edited", name: "r0" },
    { index: 1, ts: null, type: "original", name: null },
  ],
});
const LIST = { maps: [map(3, true), map(4, false)], multi_map: true, can_recover: true, running: false };
const RAW = { size: [0, 0, 0, 0, 10, 10, 50, 0, [0, 0, 0, 0], null], data: {}, map_id: 3, segments: [] };

const mount = async (ws: Record<string, unknown>, opts: { wifi?: boolean; mapping?: boolean; callService?: () => Promise<unknown> } = {}) => {
  const fake = fakeHass({ states: [entity("vacuum.robot", "docked")], ws: { "dreame_control/maps/list": LIST, ...ws }, callService: opts.callService });
  const el = document.createElement("dc-maps-panel") as Panel;
  const previews: Preview[] = [];
  el.addEventListener("preview", (e) => previews.push((e as CustomEvent<Preview>).detail));
  Object.assign(el, {
    hass: fake.hass,
    device: fakeDevice(
      { vacuum: { vacuum: "vacuum.robot" }, ...(opts.mapping ? { button: { start_mapping: "button.robot_start_mapping" } } : {}) },
      { capabilities: { wifi_map: !!opts.wifi } },
    ),
  });
  document.body.append(el);
  await settle(el);
  return { el, previews, ...fake };
};
const root = (el: Panel) => el.shadowRoot!;
const versions = (el: Panel) => [...root(el).querySelectorAll<HTMLButtonElement>("button.row-button")];
const message = (el: Panel) => root(el).querySelector('[role="status"]');
const types = (callWS: ReturnType<typeof fakeHass>["callWS"]) => callWS.mock.calls.map(([m]) => m.type);

beforeAll(() => loadLanguage(FR));
afterEach(() => {
  document.body.innerHTML = "";
  vi.unstubAllGlobals();
});

describe("cartes : aperçu d'une version", () => {
  it("appui : version demandée (par son fichier), aperçu nommé ; second appui : refermé", async () => {
    const { el, previews, callWS } = await mount({ "dreame_control/map/recovery": { map: RAW, names: {} } });
    versions(el)[0].click();
    await settle(el);
    expect(callWS).toHaveBeenCalledWith({ type: "dreame_control/map/recovery", entry_id: "e1", map_id: 3, index: 0, name: "r0" });
    expect(previews).toHaveLength(1);
    expect(previews[0]!.label).toBe("Étage 3 · —");
    expect(previews[0]!.model.floorId).toBe(3);
    expect(versions(el)[0].getAttribute("aria-pressed")).toBe("true");
    expect(buttonText(root(el), fr("restore"))).toBeDefined();
    versions(el)[0].click();
    await settle(el);
    expect(previews[1]).toBeNull();
    expect(versions(el)[0].getAttribute("aria-pressed")).toBe("false");
  });

  it("version sans fichier : demandée par sa position seule", async () => {
    const { el, callWS } = await mount({ "dreame_control/map/recovery": { map: RAW, names: {} } });
    versions(el)[1].click();
    await settle(el);
    expect(callWS).toHaveBeenCalledWith({ type: "dreame_control/map/recovery", entry_id: "e1", map_id: 3, index: 1 });
  });

  it("deux aperçus demandés coup sur coup : la réponse du premier, arrivée après, est ignorée", async () => {
    const pending: Record<number, () => void> = {};
    const { el, previews } = await mount({
      "dreame_control/map/recovery": (m: Record<string, unknown>) => new Promise((r) => (pending[m.index as number] = () => r({ map: { ...RAW, map_id: 10 + (m.index as number) }, names: {} }))),
    });
    versions(el)[0].click();
    await settle(el);
    versions(el)[1].click();
    await settle(el);
    pending[1]();
    await settle(el);
    pending[0]();
    await settle(el);
    expect(previews.map((p) => p?.model.floorId)).toEqual([11]);
    expect(versions(el)[1].getAttribute("aria-pressed")).toBe("true");
  });

  it("aperçu refusé : erreur ; liste des versions changée sur le robot : relue", async () => {
    const { el, previews, callWS } = await mount({ "dreame_control/map/recovery": () => Promise.reject({ code: "recovery_changed", message: "x" }) });
    versions(el)[0].click();
    await settle(el);
    expect(previews).toEqual([]);
    expect(message(el)!.textContent).toBe(fr("error_prefix", { error: fr("error_recovery_changed") }));
    expect(types(callWS).filter((t) => t === "dreame_control/maps/list")).toHaveLength(2);
    expect(versions(el)[0].getAttribute("aria-pressed")).toBe("false");
  });

  it("panneau fermé : l'aperçu affiché est retiré de la carte", async () => {
    const { el, previews } = await mount({ "dreame_control/map/recovery": { map: RAW, names: {} } });
    versions(el)[0].click();
    await settle(el);
    el.remove();
    expect(previews).toHaveLength(2);
    expect(previews[1]).toBeNull();
  });
});

describe("cartes : carte Wi-Fi", () => {
  it("robot sans carte Wi-Fi : pas de bouton", async () => {
    const { el } = await mount({});
    expect(buttonText(root(el), fr("wifi_map"))).toBeUndefined();
  });

  it("affichée avec sa légende, puis refermée", async () => {
    const { el, previews, callWS } = await mount({ "dreame_control/map/wifi": { map: RAW, names: {} } }, { wifi: true });
    buttonText(root(el), fr("wifi_map"))!.click();
    await settle(el);
    expect(callWS).toHaveBeenCalledWith({ type: "dreame_control/map/wifi", entry_id: "e1" });
    expect(previews[0]!.label).toBe(fr("wifi_map"));
    expect(root(el).textContent).toContain(fr("wifi_legend"));
    expect(buttonText(root(el), fr("wifi_map"))!.classList.contains("primary")).toBe(true);
    buttonText(root(el), fr("wifi_map"))!.click();
    await settle(el);
    expect(previews[1]).toBeNull();
    expect(root(el).textContent).not.toContain(fr("wifi_legend"));
  });

  it("refusée : erreur, pas d'aperçu", async () => {
    const { el, previews } = await mount({ "dreame_control/map/wifi": () => Promise.reject({ code: "offline", message: "x" }) }, { wifi: true });
    buttonText(root(el), fr("wifi_map"))!.click();
    await settle(el);
    expect(previews).toEqual([]);
    expect(message(el)!.textContent).toBe(fr("error_prefix", { error: fr("error_offline") }));
  });

  it("version choisie pendant le chargement de la carte Wi-Fi : la réponse Wi-Fi est ignorée", async () => {
    let finish!: () => void;
    const { el, previews } = await mount(
      {
        "dreame_control/map/wifi": () => new Promise((r) => (finish = () => r({ map: RAW, names: {} }))),
        "dreame_control/map/recovery": { map: { ...RAW, map_id: 7 }, names: {} },
      },
      { wifi: true },
    );
    buttonText(root(el), fr("wifi_map"))!.click();
    await settle(el);
    versions(el)[0].click();
    await settle(el);
    finish();
    await settle(el);
    expect(previews.map((p) => p?.label)).toEqual(["Étage 3 · —"]);
  });
});

describe("cartes : renommage", () => {
  it("champ prérempli ; vide : « Appliquer » grisé ; « Annuler » revient à la liste", async () => {
    const { el } = await mount({});
    buttonText(root(el), fr("rename"))!.click();
    await settle(el);
    const input = root(el).querySelector<HTMLInputElement>(`input[aria-label="${fr("rename")}"]`)!;
    expect(input.value).toBe("Étage 3");
    input.value = "   ";
    input.dispatchEvent(new Event("input"));
    await settle(el);
    expect(buttonText(root(el), fr("apply"))!.disabled).toBe(true);
    buttonText(root(el), fr("cancel"))!.click();
    await settle(el);
    expect(root(el).querySelector("input")).toBeNull();
  });

  it("nouveau nom envoyé (sans espaces autour) ; robot sans accusé de réception : dit", async () => {
    const { el, callWS } = await mount({ "dreame_control/maps/action": { confirmed: false } });
    buttonText(root(el), fr("rename"))!.click();
    await settle(el);
    const input = root(el).querySelector<HTMLInputElement>("input")!;
    input.value = "  Grenier ";
    input.dispatchEvent(new Event("input"));
    await settle(el);
    buttonText(root(el), fr("apply"))!.click();
    await settle(el);
    expect(callWS).toHaveBeenCalledWith({ type: "dreame_control/maps/action", entry_id: "e1", op: "rename", map_id: 3, name: "Grenier" });
    expect(message(el)!.textContent).toBe(fr("saved_unconfirmed"));
    expect(root(el).querySelector("input")).toBeNull();
  });
});

describe("cartes : cartographie", () => {
  it("rapide : confirmée, envoyée, message ; liste relue", async () => {
    const confirm = vi.fn(() => true);
    vi.stubGlobal("confirm", confirm);
    const { el, callWS } = await mount({ "dreame_control/maps/action": { confirmed: true } });
    buttonText(root(el), fr("fast_mapping"))!.click();
    await settle(el);
    expect(confirm).toHaveBeenCalledWith(fr("fast_mapping_confirm"));
    expect(callWS).toHaveBeenCalledWith({ type: "dreame_control/maps/action", entry_id: "e1", op: "fast_mapping" });
    expect(message(el)!.textContent).toBe(fr("fast_mapping_started"));
    expect(types(callWS).filter((t) => t === "dreame_control/maps/list")).toHaveLength(2);
  });

  it("action refusée car les versions ont changé : aperçu retiré, liste relue", async () => {
    vi.stubGlobal("confirm", () => true);
    const { el, previews, callWS } = await mount({
      "dreame_control/map/recovery": { map: RAW, names: {} },
      "dreame_control/maps/action": () => Promise.reject({ code: "recovery_changed", message: "x" }),
    });
    versions(el)[0].click();
    await settle(el);
    buttonText(root(el), fr("restore"))!.click();
    await settle(el);
    expect(previews[previews.length - 1]).toBeNull();
    expect(types(callWS).filter((t) => t === "dreame_control/maps/list")).toHaveLength(2);
    expect(message(el)!.classList.contains("error")).toBe(true);
  });

  it("complète : seulement si le robot la propose ; refusée à la confirmation → rien", async () => {
    const confirm = vi.fn(() => false);
    vi.stubGlobal("confirm", confirm);
    const { el: without } = await mount({});
    expect(buttonText(root(without), fr("full_mapping"))).toBeUndefined();
    const { el, callService } = await mount({}, { mapping: true });
    buttonText(root(el), fr("full_mapping"))!.click();
    await settle(el);
    expect(confirm).toHaveBeenCalledWith(fr("full_mapping_confirm"));
    expect(callService).not.toHaveBeenCalled();
  });

  it("complète confirmée : bouton du robot pressé, message ; refus de HA : erreur", async () => {
    vi.stubGlobal("confirm", () => true);
    const { el, callService } = await mount({}, { mapping: true });
    buttonText(root(el), fr("full_mapping"))!.click();
    await settle(el);
    expect(callService).toHaveBeenCalledWith("button", "press", { entity_id: "button.robot_start_mapping" });
    expect(message(el)!.textContent).toBe(fr("full_mapping_started"));
    const { el: refused } = await mount({}, { mapping: true, callService: () => Promise.reject({ message: "indisponible" }) });
    buttonText(root(refused), fr("full_mapping"))!.click();
    await settle(refused);
    expect(message(refused)!.textContent).toBe(fr("error_prefix", { error: "indisponible" }));
  });
});
