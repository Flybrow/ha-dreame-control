// @vitest-environment happy-dom
// Vue classique <dc-vacuum-view> (carte Lovelace) : variantes carte seule, compacte (boutons
// principaux selon l'état du robot, commandes envoyées) et complète (onglets), hauteur
// automatique qui suit la forme du logement.

import { afterEach, beforeAll, describe, expect, it } from "vitest";
import { loadLanguage } from "../../src/i18n";
import "../../src/views/vacuum-view";
import type { DcVacuumView } from "../../src/views/vacuum-view";
import type { Section, Variant } from "../../src/views/sections";
import { settle } from "./helpers";
import { FR, entity, fakeDevice, fakeHass, fr } from "./fake-hass";

const DEVICE = fakeDevice({ vacuum: { vacuum: "vacuum.robot" } });

const mount = async (opts: { state?: string; variant?: Variant; tabs?: Section[]; autoHeight?: boolean; callService?: () => Promise<unknown>; vacuum?: boolean } = {}) => {
  const states = opts.vacuum === false ? [] : [entity("vacuum.robot", opts.state ?? "docked", { started: false })];
  const fake = fakeHass({ states, callService: opts.callService });
  const el = document.createElement("dc-vacuum-view") as DcVacuumView;
  Object.assign(el, { hass: fake.hass, device: DEVICE, variant: opts.variant ?? "full", tabs: opts.tabs, autoHeight: !!opts.autoHeight });
  document.body.append(el);
  await settle(el);
  return { el, ...fake };
};
const root = (el: DcVacuumView) => el.shadowRoot!;
const compact = (el: DcVacuumView) => [...root(el).querySelectorAll<HTMLButtonElement>(".compact .cbtn")];
/** Envoie une carte par l'abonnement de la vue. */
const sendMap = async (el: DcVacuumView, subscribeMessage: ReturnType<typeof fakeHass>["subscribeMessage"], size: number[]) => {
  const call = subscribeMessage.mock.calls.find(([, msg]) => msg.type === "dreame_control/map/subscribe")!;
  call[0]({ map: { size: [0, 0, 0, 0, ...size, [0, 0, 0, 0], null], data: { "1": [0, 0, 100] }, map_id: 3, segments: [] }, names: {} });
  await settle(el);
};

beforeAll(() => loadLanguage(FR));
afterEach(() => {
  document.body.innerHTML = "";
});

describe("vue classique : variantes", () => {
  it("sans appareil (liste pas encore reçue) : squelette « Chargement… »", async () => {
    const el = document.createElement("dc-vacuum-view") as DcVacuumView;
    el.hass = fakeHass().hass;
    document.body.append(el);
    await settle(el);
    expect(root(el).querySelector('[role="status"]')!.getAttribute("aria-label")).toBe(fr("loading"));
    expect(root(el).querySelector(".layout")).toBeNull();
  });

  it("carte seule : ni boutons ni onglets", async () => {
    const { el } = await mount({ variant: "map" });
    expect(root(el).querySelector(".map-area")).not.toBeNull();
    expect(root(el).querySelector(".compact, .controls")).toBeNull();
  });

  it("compacte, robot à la base : « Démarrer », Arrêter grisé, pas de bouton Base", async () => {
    const { el, callService } = await mount({ variant: "compact" });
    const [main, stop, ...rest] = compact(el);
    expect(main.textContent!.trim()).toBe(fr("start"));
    expect(stop.disabled).toBe(true);
    expect(stop.getAttribute("aria-label")).toBe(fr("stop"));
    expect(rest).toHaveLength(0);
    main.click();
    expect(callService).toHaveBeenCalledWith("vacuum", "start", { entity_id: "vacuum.robot" });
  });

  it("compacte, nettoyage en cours : Pause, Arrêter et Base envoyés au robot", async () => {
    const { el, callService } = await mount({ variant: "compact", state: "cleaning" });
    const [main, stop, dock] = compact(el);
    expect(main.textContent!.trim()).toBe(fr("pause"));
    expect(dock.getAttribute("aria-label")).toBe(fr("dock"));
    for (const b of [main, stop, dock]) b.click();
    expect(callService.mock.calls).toEqual([
      ["vacuum", "pause", { entity_id: "vacuum.robot" }],
      ["vacuum", "stop", { entity_id: "vacuum.robot" }],
      ["vacuum", "return_to_base", { entity_id: "vacuum.robot" }],
    ]);
  });

  it("compacte, commande refusée : pas de rejet non géré (HA l'affiche déjà)", async () => {
    const { el, callService } = await mount({ variant: "compact", callService: () => Promise.reject(new Error("refusé")) });
    compact(el)[0].click();
    await settle(el);
    expect(callService).toHaveBeenCalledTimes(1);
  });

  it("compacte, robot introuvable dans HA : pas de boutons", async () => {
    const { el } = await mount({ variant: "compact", vacuum: false });
    expect(root(el).querySelector(".compact")).toBeNull();
  });

  it("compacte, robot hors ligne : tout grisé", async () => {
    const { el } = await mount({ variant: "compact", state: "unavailable" });
    expect(compact(el).map((b) => b.disabled)).toEqual([true, true, true]);
  });
});

describe("vue classique : onglets", () => {
  it("onglets choisis : un bouton chacun, le premier actif ; appui → l'autre actif", async () => {
    const { el } = await mount({ tabs: ["clean", "history"] });
    const tabs = () => [...root(el).querySelectorAll<HTMLButtonElement>('[role="tab"]')];
    expect(tabs().map((t) => t.textContent!.trim())).toEqual([fr("section_clean"), fr("history")]);
    expect(tabs().map((t) => t.getAttribute("aria-selected"))).toEqual(["true", "false"]);
    tabs()[1].click();
    await settle(el);
    expect(tabs().map((t) => t.getAttribute("aria-selected"))).toEqual(["false", "true"]);
    expect(tabs()[1].tabIndex).toBe(0);
  });

  it("un seul onglet : pas de barre d'onglets, son contenu affiché", async () => {
    const { el } = await mount({ tabs: ["clean"] });
    expect(root(el).querySelector('[role="tablist"]')).toBeNull();
    expect(root(el).querySelector("#panel dc-clean-section")).not.toBeNull();
  });

  it("robot introuvable : onglets sans contenu", async () => {
    const { el } = await mount({ vacuum: false });
    expect(root(el).querySelector('[role="tablist"]')).not.toBeNull();
    expect(root(el).querySelector("#panel")!.children).toHaveLength(0);
  });
});

describe("vue classique : hauteur automatique", () => {
  it("carte reçue : la zone de carte prend les proportions du logement (place des puces en plus)", async () => {
    const { el, subscribeMessage } = await mount({ autoHeight: true });
    expect(el.hasAttribute("auto-height")).toBe(true);
    await sendMap(el, subscribeMessage, [100, 60, 50, 0]);
    expect(root(el).querySelector(".map-area")!.getAttribute("style")).toBe("aspect-ratio:100 / 72");
  });

  it("carte tournée d'un quart de tour : largeur et hauteur échangées", async () => {
    const { el, subscribeMessage } = await mount({ autoHeight: true });
    await sendMap(el, subscribeMessage, [100, 60, 50, 90]);
    expect(root(el).querySelector(".map-area")!.getAttribute("style")).toBe("aspect-ratio:60 / 112");
  });

  it("hauteur fixée par la carte Lovelace : pas de proportions imposées", async () => {
    const { el, subscribeMessage } = await mount();
    await sendMap(el, subscribeMessage, [100, 60, 50, 0]);
    expect(root(el).querySelector(".map-area")!.getAttribute("style")).toBe("");
  });
});

