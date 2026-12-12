// @vitest-environment happy-dom
// Carte Lovelace <dreame-control-card> : configuration validée, tailles proposées au tableau
// de bord, chargement, robot absent, sélecteur de robot (choix mémorisé, modifications non
// enregistrées confirmées). La vue elle-même est remplacée par un élément factice.

import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

const stub = vi.hoisted(() => ({ leave: true }));
vi.mock("../../src/update-check", () => ({ watchUpdates: () => undefined }));
vi.mock("../../src/views/vacuum-view", () => {
  class StubView extends HTMLElement {
    confirmLeave(): boolean {
      return stub.leave;
    }
  }
  customElements.define("dc-vacuum-view", StubView);
  return {};
});

import { DreameControlCard, registerCard, type CardConfig } from "../../src/card/card";
import { loadLanguage } from "../../src/i18n";
import { settle } from "./helpers";
import { FR, entity, fakeDevice, fakeHass, fr } from "./fake-hass";

type View = HTMLElement & { device: { entry_id: string }; variant: string; tabs?: string[]; autoHeight: boolean; cooperative: boolean };

const robot = (entry_id: string, name: string) => fakeDevice({ vacuum: { vacuum: `vacuum.${entry_id}` } }, { entry_id, name });
const STATES = [entity("vacuum.r1", "docked"), entity("vacuum.r2", "docked")];

const mount = async (config: Partial<CardConfig>, devices: unknown = [robot("r1", "Salon"), robot("r2", "Étage")]) => {
  const fake = fakeHass({ states: STATES, ws: { "dreame_control/devices": devices } });
  const card = document.createElement("dreame-control-card") as DreameControlCard;
  card.setConfig({ type: "custom:dreame-control-card", ...config });
  card.hass = fake.hass;
  document.body.append(card);
  await settle(card);
  return { card, ...fake };
};
const root = (card: DreameControlCard) => card.shadowRoot!;
const view = (card: DreameControlCard) => root(card).querySelector("dc-vacuum-view") as View | null;
const tabs = (card: DreameControlCard) => [...root(card).querySelectorAll<HTMLButtonElement>('[role="tab"]')];

beforeAll(() => loadLanguage(FR));
afterEach(() => {
  document.body.innerHTML = "";
  localStorage.clear();
  stub.leave = true;
});

describe("carte : configuration", () => {
  it("configuration absente ou variante inconnue : erreur (affichée par le tableau de bord)", () => {
    const card = document.createElement("dreame-control-card") as DreameControlCard;
    expect(() => card.setConfig(undefined as unknown as CardConfig)).toThrow();
    expect(() => card.setConfig({ type: "x", variant: "mini" as CardConfig["variant"] })).toThrow(/variant/);
    expect(() => card.setConfig({ type: "x", variant: "compact" })).not.toThrow();
  });

  it("carte proposée à l'ajout : variante complète, éditeur visuel", () => {
    expect(DreameControlCard.getStubConfig()).toEqual({ variant: "full" });
    expect(DreameControlCard.getConfigElement().tagName.toLowerCase()).toBe("dreame-control-card-editor");
  });

  it("tailles : carte seule plus petite ; grille selon la variante et la hauteur fixée", () => {
    const card = document.createElement("dreame-control-card") as DreameControlCard;
    card.setConfig({ type: "x", variant: "map" });
    expect(card.getCardSize()).toBe(5);
    expect(card.getGridOptions()).toEqual({ columns: 6, rows: "auto", min_columns: 3 });
    card.setConfig({ type: "x", variant: "map", height: "400px" });
    expect(card.getGridOptions()).toEqual({ columns: 6, rows: 4, min_columns: 3, min_rows: 3 });
    card.setConfig({ type: "x", variant: "compact", height: "400px" });
    expect(card.getGridOptions()).toEqual({ columns: 6, rows: 5, min_columns: 3, min_rows: 3 });
    card.setConfig({ type: "x", height: "400px" });
    expect(card.getCardSize()).toBe(8);
    expect(card.getGridOptions()).toEqual({ columns: 12, rows: 8, min_columns: 6, min_rows: 5 });
    card.setConfig({ type: "x" });
    expect(card.getGridOptions()).toEqual({ columns: 12, rows: "auto", min_columns: 3 });
  });

  it("registerCard : les deux cartes ajoutées une seule fois au sélecteur de cartes", () => {
    const w = window as unknown as { customCards?: Array<{ type: string; preview: boolean }> };
    delete w.customCards;
    registerCard();
    registerCard();
    expect(w.customCards!.map((c) => c.type)).toEqual(["dreame-control-card", "dreame-control-tile-card"]);
    expect(w.customCards!.every((c) => c.preview === false)).toBe(true);
  });
});

describe("carte : affichage", () => {
  it("liste des robots pas encore reçue : squelette annoncé « Chargement… »", async () => {
    const card = document.createElement("dreame-control-card") as DreameControlCard;
    card.setConfig({ type: "x" });
    card.hass = fakeHass({ ws: { "dreame_control/devices": () => new Promise(() => undefined) } }).hass;
    document.body.append(card);
    await settle(card);
    expect(root(card).querySelector('[role="status"]')!.getAttribute("aria-label")).toBe(fr("loading"));
    expect(view(card)).toBeNull();
  });

  it("aucun robot : message ; robot configuré introuvable : autre message", async () => {
    const { card: none } = await mount({}, []);
    expect(root(none).querySelector(".missing")!.textContent).toBe(fr("no_device"));
    const { card: gone } = await mount({ entry_id: "supprimé" });
    expect(root(gone).querySelector(".missing")!.textContent).toBe(fr("device_not_found"));
  });

  it("un robot configuré : la vue le reçoit avec la variante et les onglets ; pas de sélecteur s'il est désactivé", async () => {
    const { card } = await mount({ entry_id: "r2", variant: "compact", tabs: ["clean", "history"], selector: false });
    const v = view(card)!;
    expect(v.device.entry_id).toBe("r2");
    expect(v.variant).toBe("compact");
    expect(v.tabs).toEqual(["clean", "history"]);
    expect(v.cooperative).toBe(true);
    // Sans hauteur fixée : la vue prend la hauteur de son contenu.
    expect(v.autoHeight).toBe(true);
    expect(tabs(card)).toHaveLength(0);
  });

  it("hauteur fixée : appliquée à la carte, vue sans hauteur automatique", async () => {
    const { card } = await mount({ height: "520px" });
    expect(root(card).querySelector("ha-card")!.getAttribute("style")).toBe("height:520px");
    expect(view(card)!.autoHeight).toBe(false);
    expect(view(card)!.variant).toBe("full");
  });
});

describe("carte : sélecteur de robot", () => {
  it("plusieurs robots : un onglet chacun, celui affiché sélectionné", async () => {
    const { card } = await mount({});
    expect(tabs(card).map((t) => t.textContent!.trim())).toEqual(["Salon", "Étage"]);
    expect(tabs(card).map((t) => t.getAttribute("aria-selected"))).toEqual(["true", "false"]);
    expect(view(card)!.getAttribute("role")).toBe("tabpanel");
  });

  it("choix d'un autre robot : affiché et mémorisé (retrouvé par une nouvelle carte)", async () => {
    const { card } = await mount({});
    tabs(card)[1].click();
    await settle(card);
    expect(view(card)!.device.entry_id).toBe("r2");
    expect(tabs(card)[1].getAttribute("aria-selected")).toBe("true");
    const { card: again } = await mount({});
    expect(view(again)!.device.entry_id).toBe("r2");
  });

  it("modifications non enregistrées et refus de quitter : on reste sur le robot affiché", async () => {
    const { card } = await mount({});
    stub.leave = false;
    tabs(card)[1].click();
    await settle(card);
    expect(view(card)!.device.entry_id).toBe("r1");
  });

  it("flèche droite : passe au robot suivant (onglets au clavier)", async () => {
    const { card } = await mount({});
    tabs(card)[0].dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    await settle(card);
    expect(view(card)!.device.entry_id).toBe("r2");
  });
});
