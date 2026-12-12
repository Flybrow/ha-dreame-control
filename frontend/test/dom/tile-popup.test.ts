// @vitest-environment happy-dom
// Tuile <dreame-control-tile-card> : ligne d'état, boutons selon l'état du robot (commande
// envoyée, double appui bloqué), choix du robot sur le nom, ouverture de la fenêtre.
// Fenêtre <dc-popup> : fermeture (bouton, fond, Échap) avec confirmation des modifications
// non enregistrées, focus rendu, défilement de la page bloqué, robot relu après la bascule.
// La console de la fenêtre est factice.

import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

const stub = vi.hoisted(() => ({ leave: true }));
vi.mock("../../src/update-check", () => ({ watchUpdates: () => undefined }));
vi.mock("../../src/views/console-view", () => {
  class StubConsole extends HTMLElement {
    confirmLeave(): boolean {
      return stub.leave;
    }
  }
  customElements.define("dc-console-view", StubConsole);
  return {};
});

import { DEVICES_CHANGED, type DeviceInfo } from "../../src/api";
import { DreameControlTileCard } from "../../src/card/tile-card";
import { openPopup, type DcPopup } from "../../src/card/popup";
import type { TileConfig } from "../../src/card/tile-config";
import type { HassEntity, HomeAssistant } from "../../src/ha-types";
import { loadLanguage } from "../../src/i18n";
import { settle } from "./helpers";
import { FR, entity, fakeDevice, fakeHass, fr } from "./fake-hass";

const robot = (entry_id: string, name: string) =>
  fakeDevice({ vacuum: { vacuum: `vacuum.${entry_id}` }, sensor: { current_room: `sensor.${entry_id}_current_room` } }, { entry_id, name });

const mountTile = async (config: Partial<TileConfig>, states: HassEntity[], opts: { devices?: unknown; callService?: () => Promise<unknown> } = {}) => {
  const fake = fakeHass({ states, ws: { "dreame_control/devices": opts.devices ?? [robot("r1", "Salon")] }, callService: opts.callService });
  (fake.hass as { formatEntityState?: (s: HassEntity) => string }).formatEntityState = (s) => `«${s.state}»`;
  const tile = document.createElement("dreame-control-tile-card") as DreameControlTileCard;
  tile.setConfig({ type: "custom:dreame-control-tile-card", ...config });
  tile.hass = fake.hass;
  document.body.append(tile);
  await settle(tile);
  return { tile, ...fake };
};
const root = (tile: DreameControlTileCard) => tile.shadowRoot!;
const stateLine = (tile: DreameControlTileCard) => root(tile).querySelector(".state")!.textContent;
const actionButtons = (tile: DreameControlTileCard) => [...root(tile).querySelectorAll<HTMLButtonElement>(".buttons button")];
const popups = () => [...document.body.querySelectorAll("dc-popup")] as DcPopup[];

beforeAll(() => loadLanguage(FR));
afterEach(() => {
  for (const p of popups()) p.close();
  document.body.innerHTML = "";
  localStorage.clear();
  stub.leave = true;
  vi.useRealTimers();
});

describe("tuile : configuration", () => {
  it("configuration absente : erreur ; proposée à l'ajout : quatre boutons ; tailles fixes", () => {
    const tile = document.createElement("dreame-control-tile-card") as DreameControlTileCard;
    expect(() => tile.setConfig(undefined as unknown as TileConfig)).toThrow();
    expect(DreameControlTileCard.getStubConfig()).toEqual({ buttons: ["start_pause", "stop", "dock", "locate"] });
    expect(DreameControlTileCard.getConfigElement().tagName.toLowerCase()).toBe("dreame-control-tile-card-editor");
    expect(tile.getCardSize()).toBe(2);
    expect(tile.getGridOptions()).toEqual({ columns: 6, rows: 2, min_columns: 4, min_rows: 2 });
  });
});

describe("tuile : affichage", () => {
  it("liste pas encore reçue : squelette ; aucun robot ; robot configuré introuvable", async () => {
    const { tile: loading } = await mountTile({}, [], { devices: () => new Promise(() => undefined) });
    expect(root(loading).querySelector('[role="status"]')!.getAttribute("aria-label")).toBe(fr("loading"));
    const { tile: none } = await mountTile({}, [], { devices: [] });
    expect(root(none).querySelector(".empty")!.textContent).toBe(fr("no_device"));
    const { tile: gone } = await mountTile({ entry_id: "supprimé" }, [entity("vacuum.r1", "docked")]);
    expect(root(gone).querySelector(".empty")!.textContent).toBe(fr("device_not_found"));
  });

  it("à la base en charge : état, batterie avec ⚡ ; bouton Base masqué", async () => {
    const { tile } = await mountTile({}, [entity("vacuum.r1", "docked", { battery_level: 80, charging: true })]);
    expect(stateLine(tile)).toBe("«docked» · ⚡ 80 %");
    expect(actionButtons(tile).map((b) => b.title)).toEqual([fr("start"), fr("stop"), fr("locate_sound")]);
    expect(root(tile).querySelector("ha-card")!.className).toBe("");
  });

  it("nettoyage : pièce en cours et surface ; tuile marquée active", async () => {
    const { tile } = await mountTile({}, [
      entity("vacuum.r1", "cleaning", { battery_level: 50, status: "cleaning", cleaned_area: 12 }),
      entity("sensor.r1_current_room", "Cuisine"),
    ]);
    expect(stateLine(tile)).toBe("«cleaning» · Cuisine · 12 m² · 50 %");
    expect(root(tile).querySelector("ha-card")!.classList.contains("active")).toBe(true);
    expect(actionButtons(tile).map((b) => b.title)).toEqual([fr("pause"), fr("stop"), fr("dock"), fr("locate_sound")]);
  });

  it("pièce inconnue ignorée ; batterie absente : non affichée ; erreur : tuile marquée", async () => {
    const { tile } = await mountTile({}, [entity("vacuum.r1", "cleaning"), entity("sensor.r1_current_room", "unknown")]);
    expect(stateLine(tile)).toBe("«cleaning»");
    const { tile: err } = await mountTile({}, [entity("vacuum.r1", "error", { battery_level: 5 })]);
    expect(stateLine(err)).toBe("«error» · 5 %");
    expect(root(err).querySelector("ha-card")!.classList.contains("error")).toBe(true);
  });

  it("boutons choisis : seulement ceux-là ; aucun : pas de rangée", async () => {
    const { tile } = await mountTile({ buttons: ["locate"] }, [entity("vacuum.r1", "docked")]);
    expect(actionButtons(tile).map((b) => b.title)).toEqual([fr("locate_sound")]);
    const { tile: bare } = await mountTile({ buttons: [] }, [entity("vacuum.r1", "docked")]);
    expect(root(bare).querySelector(".buttons")).toBeNull();
  });
});

describe("tuile : commandes", () => {
  it("appui : commande envoyée, fenêtre non ouverte, boutons bloqués 1,5 s", async () => {
    const { tile, callService } = await mountTile({}, [entity("vacuum.r1", "paused")]);
    vi.useFakeTimers({ toFake: ["setTimeout"] });
    actionButtons(tile)[0].click();
    await tile.updateComplete;
    expect(callService).toHaveBeenCalledWith("vacuum", "start", { entity_id: "vacuum.r1" });
    expect(popups()).toHaveLength(0);
    expect(actionButtons(tile).every((b) => b.disabled)).toBe(true);
    vi.advanceTimersByTime(1500);
    await tile.updateComplete;
    expect(actionButtons(tile).some((b) => !b.disabled)).toBe(true);
  });

  it("Arrêter, Base, Localiser : services de l'aspirateur", async () => {
    const { tile, callService } = await mountTile({}, [entity("vacuum.r1", "cleaning")]);
    vi.useFakeTimers({ toFake: ["setTimeout"] });
    for (const i of [1, 2, 3]) {
      actionButtons(tile)[i].click();
      vi.advanceTimersByTime(1500);
      await tile.updateComplete;
    }
    expect(callService.mock.calls.map((c) => c[1])).toEqual(["stop", "return_to_base", "locate"]);
  });

  it("commande refusée : pas de rejet non géré", async () => {
    const { tile, callService } = await mountTile({}, [entity("vacuum.r1", "docked")], { callService: () => Promise.reject(new Error("refusé")) });
    actionButtons(tile)[0].click();
    await settle(tile);
    expect(callService).toHaveBeenCalledTimes(1);
  });
});

describe("tuile : choix du robot", () => {
  const two = [robot("r1", "Salon"), robot("r2", "Étage")];
  const states = [entity("vacuum.r1", "docked", { battery_level: 10 }), entity("vacuum.r2", "docked", { battery_level: 90 })];

  it("un seul robot : nom de la configuration ; plusieurs : menu sur le nom, choix mémorisé", async () => {
    const { tile: one } = await mountTile({ name: "Mon robot" }, states);
    expect(root(one).querySelector(".name")!.textContent).toBe("Mon robot");
    expect(root(one).querySelector("select")).toBeNull();
    const { tile } = await mountTile({ name: "Mon robot" }, states, { devices: two });
    const select = root(tile).querySelector("select")!;
    expect(select.getAttribute("aria-label")).toBe(fr("device"));
    // Plusieurs robots : le nom affiché est celui du robot choisi.
    expect(root(tile).querySelector(".name span")!.textContent).toBe("Salon");
    select.value = "r2";
    select.dispatchEvent(new Event("change"));
    await settle(tile);
    expect(stateLine(tile)).toBe("«docked» · 90 %");
    const { tile: again } = await mountTile({}, states, { devices: two });
    expect(stateLine(again)).toBe("«docked» · 90 %");
  });

  it("appui sur le menu du nom : la fenêtre ne s'ouvre pas", async () => {
    const { tile } = await mountTile({}, states, { devices: two });
    root(tile).querySelector<HTMLElement>(".name.pick")!.click();
    expect(popups()).toHaveLength(0);
  });

  it("menu désactivé : nom seul", async () => {
    const { tile } = await mountTile({ selector: false }, states, { devices: two });
    expect(root(tile).querySelector("select")).toBeNull();
  });
});

describe("tuile : fenêtre", () => {
  it("appui sur la tuile : fenêtre titrée avec le nom configuré, une seule ; suit l'état de HA ; refermée → nouvelle possible", async () => {
    const { tile, hass } = await mountTile({ name: "Mon robot" }, [entity("vacuum.r1", "docked")]);
    root(tile).querySelector<HTMLElement>("ha-card")!.click();
    root(tile).querySelector<HTMLElement>("ha-card")!.click();
    expect(popups()).toHaveLength(1);
    const popup = popups()[0];
    expect(popup.heading).toBe("Mon robot");
    expect(popup.device!.entry_id).toBe("r1");
    expect(popup.opener).toBe(root(tile).querySelector("button.badge"));
    const next = { ...hass, states: { ...hass.states } } as HomeAssistant;
    tile.hass = next;
    await settle(tile);
    expect(popup.hass).toBe(next);
    popup.close();
    root(tile).querySelector<HTMLElement>("ha-card")!.click();
    expect(popups()).toHaveLength(1);
    expect(popups()[0]).not.toBe(popup);
  });
});

describe("fenêtre", () => {
  const device = { entry_id: "e1", name: "Robot", entities: {} } as unknown as DeviceInfo;
  const open = async (hass: HomeAssistant = fakeHass().hass) => {
    const opener = document.createElement("button");
    document.body.append(opener);
    const popup = openPopup(hass, device, "Robot", opener);
    await settle(popup);
    return { popup, opener, closed: vi.fn(() => undefined) };
  };
  const pr = (popup: DcPopup) => popup.shadowRoot!;
  /** Touche pressée là où est le focus (dans la fenêtre : son bouton Fermer). */
  const escape = (from: EventTarget, init: KeyboardEventInit = {}) => {
    const ev = new KeyboardEvent("keydown", { key: "Escape", cancelable: true, bubbles: true, composed: true, ...init });
    from.dispatchEvent(ev);
    return ev;
  };
  const closeButton = (popup: DcPopup) => pr(popup).querySelector<HTMLButtonElement>(".close")!;

  it("ouverte : boîte de dialogue nommée, focus sur « Fermer », page bloquée", async () => {
    const { popup } = await open();
    const dialog = pr(popup).querySelector('[role="dialog"]')!;
    expect(dialog.getAttribute("aria-label")).toBe("Robot");
    expect(dialog.getAttribute("aria-modal")).toBe("true");
    expect(pr(popup).activeElement).toBe(pr(popup).querySelector(".close"));
    expect(document.documentElement.style.overflow).toBe("hidden");
  });

  it("bouton Fermer : fermée, événement « closed », focus rendu, page débloquée", async () => {
    const { popup, opener } = await open();
    const closed = vi.fn();
    popup.addEventListener("closed", closed);
    pr(popup).querySelector<HTMLButtonElement>(".close")!.click();
    expect(popup.isConnected).toBe(false);
    expect(closed).toHaveBeenCalledTimes(1);
    expect(document.activeElement).toBe(opener);
    expect(document.documentElement.style.overflow).toBe("");
  });

  it("deux fenêtres : la page reste bloquée tant qu'une reste ouverte", async () => {
    const { popup } = await open();
    const other = openPopup(fakeHass().hass, { ...device, entry_id: "e2" }, "Autre");
    await settle(other);
    popup.close();
    expect(document.documentElement.style.overflow).toBe("hidden");
    other.close();
    expect(document.documentElement.style.overflow).toBe("");
  });

  it("appui sur le fond ou Échap : fermée ; modifications non enregistrées refusées : reste ouverte", async () => {
    const { popup } = await open();
    stub.leave = false;
    pr(popup).querySelector<HTMLElement>(".backdrop")!.click();
    escape(closeButton(popup));
    expect(popup.isConnected).toBe(true);
    stub.leave = true;
    pr(popup).querySelector<HTMLElement>(".backdrop")!.click();
    expect(popup.isConnected).toBe(false);
    const { popup: second } = await open();
    escape(closeButton(second));
    expect(second.isConnected).toBe(false);
  });

  it("Échap déjà traité, ou destiné à une boîte de dialogue ouverte par-dessus : ignoré", async () => {
    const { popup } = await open();
    // Traité plus bas (ex. un menu de la fenêtre qui se referme).
    closeButton(popup).addEventListener("keydown", (e) => e.preventDefault(), { once: true });
    escape(closeButton(popup));
    expect(popup.isConnected).toBe(true);
    // Focus dans une autre boîte de dialogue, hors de la fenêtre.
    const other = document.createElement("input");
    document.body.append(other);
    other.focus();
    escape(other);
    expect(popup.isConnected).toBe(true);
    escape(closeButton(popup), { key: "Enter" });
    expect(popup.isConnected).toBe(true);
  });

  it("Tab au-delà du dernier élément : retour au bouton Fermer ; Maj+Tab avant le premier : dernier élément", async () => {
    const { popup } = await open();
    const [first, last] = [...pr(popup).querySelectorAll<HTMLElement>(".sentinel")];
    (document.activeElement as HTMLElement | null)?.blur();
    last.dispatchEvent(new FocusEvent("focus"));
    expect(pr(popup).activeElement).toBe(pr(popup).querySelector(".close"));
    // Aucun autre élément mesurable (DOM de test) : le bouton Fermer.
    first.dispatchEvent(new FocusEvent("focus"));
    expect(pr(popup).activeElement).toBe(pr(popup).querySelector(".close"));
  });

  it("entités renommées depuis la fenêtre (bascule) : robot relu", async () => {
    const fresh = { ...device, entities: { vacuum: { vacuum: "vacuum.nouveau" } } };
    const { hass, callWS } = fakeHass({ ws: { "dreame_control/devices": [{ ...device, entry_id: "autre" }, fresh] } });
    const { popup } = await open(hass);
    pr(popup).querySelector("dc-console-view")!.dispatchEvent(new CustomEvent(DEVICES_CHANGED, { bubbles: true, composed: true }));
    await settle(popup);
    expect(callWS).toHaveBeenCalledWith({ type: "dreame_control/devices" });
    expect(popup.device).toEqual(fresh);
  });

  it("robot disparu de la liste relue : la fenêtre garde le sien", async () => {
    const { hass } = fakeHass({ ws: { "dreame_control/devices": [] } });
    const { popup } = await open(hass);
    popup.dispatchEvent(new CustomEvent(DEVICES_CHANGED));
    await settle(popup);
    expect(popup.device).toBe(device);
  });

  it("fermée : n'écoute plus Échap", async () => {
    const { popup } = await open();
    popup.close();
    const remove = vi.spyOn(window, "removeEventListener");
    popup.close();
    expect(remove).not.toHaveBeenCalled();
    escape(document.body);
    expect(popup.isConnected).toBe(false);
    remove.mockRestore();
  });
});
