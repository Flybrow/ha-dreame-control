// @vitest-environment happy-dom
// Planning : programmations enregistrées dans le robot (liste, bascule, édition, carte).

import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import type { HomeAssistant } from "../../src/ha-types";
import { loadLanguage } from "../../src/i18n";
import { MapModel, type RawMap } from "../../src/map/model";

const raw = {
  size: [0, 0, 0, 0, 100, 100, 50, 0, [0, 0, 0, 0], null],
  data: { "1": [0, 0, 100] },
  map_id: 3,
  segments: [],
} as unknown as RawMap;

const SCHEDULE = [
  { id: 2, enabled: true, invalid: false, time: "10:30", repeats: "0000001", once: false, map_id: "3", suction_level: 3, water_volume: 3, options: ["1", "2"] },
  { id: 1, enabled: true, invalid: false, time: "20:09", repeats: "1111111", once: false, map_id: "0", suction_level: 3, water_volume: 3, options: null },
];

interface Block extends HTMLElement {
  hass: unknown;
  device: unknown;
  model?: MapModel;
  updateComplete: Promise<boolean>;
  shadowRoot: ShadowRoot;
  editing: boolean;
  isDirty(): boolean;
  mapState(): { selected: ReadonlySet<number> };
  onMapTap(detail: { room: number; mm: [number, number] }): void;
}

const setup = async (schedule: unknown = SCHEDULE, admin = true, open = true) => {
  const callWS = vi.fn(async () => ({ id: 9 }));
  const el = document.createElement("dc-robot-schedules") as Block;
  el.hass = {
    states: {
      "vacuum.robot": { entity_id: "vacuum.robot", state: "docked", attributes: { schedule, timezone: "Europe/Paris" } },
      "select.robot_suction_level": { entity_id: "select.robot_suction_level", state: "strong", attributes: { options: ["quiet", "standard", "strong", "turbo"] } },
    },
    language: "fr",
    locale: { language: "fr" },
    config: { time_zone: "Europe/Paris" },
    user: { is_admin: admin },
    callWS,
  };
  el.device = { entry_id: "e1", name: "Robot", entities: { vacuum: { vacuum: "vacuum.robot" }, select: { suction_level: "select.robot_suction_level" } } };
  el.model = new MapModel(raw, {});
  document.body.append(el);
  await el.updateComplete;
  // Liste repliée à l'ouverture de l'onglet : dépliée par son titre.
  const fold = el.shadowRoot.querySelector<HTMLButtonElement>("button.fold");
  if (open && fold) {
    fold.click();
    await el.updateComplete;
  }
  return { el, callWS };
};

const $ = (el: Block, sel: string) => el.shadowRoot.querySelector(sel) as HTMLElement | null;
const $$ = (el: Block, sel: string) => [...el.shadowRoot.querySelectorAll(sel)] as HTMLElement[];
const button = (el: Block, text: string) => $$(el, "button").find((b) => b.textContent!.trim() === text)!;

describe("programmations du robot", () => {
  // Date.now et confirm simulés : toujours rétablis, même si un test échoue.
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });
  beforeAll(async () => {
    await loadLanguage({ language: "fr", locale: { language: "fr" } } as HomeAssistant);
    await import("../../src/views/robot-schedules-block");
  });

  it("liste : heure, jours, pièces de la carte, aspiration", async () => {
    const { el } = await setup();
    expect($$(el, ".item .title").map((t) => t.textContent)).toEqual(["10:30", "20:09"]);
    const subs = $$(el, ".item .sub").map((t) => t.textContent);
    expect(subs[0]).toMatch(/^sam\..*#1, #2 · turbo$/);
    expect(subs[1]).toMatch(/^Tous les jours · /);
    // Bascule nommée par l'heure et le résumé : deux programmations à la même heure se distinguent.
    expect($$(el, ".switch")[0].getAttribute("aria-label")).toBe(`10:30 · ${subs[0]}`);
  });

  it("bascule : seul l'état change (la programmation n'est pas réécrite)", async () => {
    const { el, callWS } = await setup();
    $$(el, ".switch")[0].click();
    expect(callWS).toHaveBeenCalledWith({ type: "dreame_control/robot_schedule/toggle", entry_id: "e1", schedule_id: 2, enabled: false });
  });

  it("autre étage affiché pendant l'édition : pièces choisies oubliées", async () => {
    const { el } = await setup([]);
    button(el, "Nouvelle programmation du robot").click();
    await el.updateComplete;
    button(el, "Pièces").click();
    await el.updateComplete;
    el.onMapTap({ room: 4, mm: [0, 0] });
    expect(el.mapState().selected.size).toBe(1);
    el.model = new MapModel({ ...raw, map_id: 8 } as RawMap, {});
    await el.updateComplete;
    expect(el.mapState().selected.size).toBe(0);
    expect((button(el, "Enregistrer") as HTMLButtonElement).disabled).toBe(true);
    // Retour sur l'étage des pièces choisies : elles sont toujours là.
    el.model = new MapModel(raw, {});
    await el.updateComplete;
    expect([...el.mapState().selected]).toEqual([4]);
  });

  it("programmation d'une autre carte : ses pièces reviennent quand sa carte est affichée", async () => {
    const { el, callWS } = await setup([{ ...SCHEDULE[0], map_id: "5" }]);
    $(el, ".item .icon-button")!.click();
    await el.updateComplete;
    el.model = new MapModel({ ...raw, map_id: 5 } as RawMap, {});
    await el.updateComplete;
    expect([...el.mapState().selected]).toEqual([1, 2]);
    el.onMapTap({ room: 3, mm: [0, 0] });
    el.model = new MapModel(raw, {});
    await el.updateComplete;
    el.model = new MapModel({ ...raw, map_id: 5 } as RawMap, {});
    await el.updateComplete;
    expect([...el.mapState().selected]).toEqual([1, 2, 3]);
    button(el, "Enregistrer").click();
    await vi.waitFor(() => expect(callWS).toHaveBeenCalledWith(expect.objectContaining({ task: expect.objectContaining({ id: 2, map_id: 5, rooms: [1, 2, 3] }) })));
  });

  it("nouvelle : pièces touchées sur la carte, aspiration actuelle, envoi", async () => {
    const { el, callWS } = await setup([]);
    expect($(el, ".hint.center")!.textContent).toContain("Aucune programmation");
    button(el, "Nouvelle programmation du robot").click();
    await el.updateComplete;
    expect(el.editing).toBe(true);
    // Mode complet : la carte n'est pas sélectionnable.
    el.onMapTap({ room: 4, mm: [0, 0] });
    expect(el.mapState().selected.size).toBe(0);
    button(el, "Pièces").click();
    await el.updateComplete;
    el.onMapTap({ room: 4, mm: [0, 0] });
    expect([...el.mapState().selected]).toEqual([4]);
    expect(el.isDirty()).toBe(true);
    await el.updateComplete;
    button(el, "Enregistrer").click();
    await vi.waitFor(() => expect(callWS).toHaveBeenCalled());
    expect(callWS).toHaveBeenCalledWith({
      type: "dreame_control/robot_schedule/save",
      entry_id: "e1",
      task: { enabled: true, time: "10:00", days: "0111110", once: false, map_id: 3, suction: 2, water: 2, rooms: [4] },
    });
    await vi.waitFor(() => expect(el.editing).toBe(false));
  });

  it("eau : proposée même si son réglage est indisponible (réservoir retiré), envoyée au robot", async () => {
    const { el, callWS } = await setup();
    const hass = el.hass as { states: Record<string, unknown> };
    hass.states["select.robot_water_volume"] = { entity_id: "select.robot_water_volume", state: "unavailable", attributes: { options: ["unavailable"], friendly_name: "Robot Débit d'eau" } };
    (el.device as { entities: { select: Record<string, string> } }).entities.select.water_volume = "select.robot_water_volume";
    el.hass = { ...hass };
    await el.updateComplete;
    button(el, "Nouvelle programmation du robot").click();
    await el.updateComplete;
    const group = $$(el, ".segmented").find((g) => g.getAttribute("aria-label") === "Débit d'eau");
    expect(group).toBeDefined();
    [...group!.querySelectorAll("button")][2].click();
    await el.updateComplete;
    button(el, "Enregistrer").click();
    await vi.waitFor(() => expect(callWS).toHaveBeenCalled());
    expect((callWS.mock.calls[0] as unknown[])[0]).toMatchObject({ type: "dreame_control/robot_schedule/save", task: { water: 3 } });
  });

  it("eau : pas proposée pour une entité orpheline (restaurée, plus créée par le modèle)", async () => {
    const { el } = await setup();
    const hass = el.hass as { states: Record<string, unknown> };
    hass.states["select.robot_water_volume"] = { entity_id: "select.robot_water_volume", state: "unavailable", attributes: { restored: true, friendly_name: "Robot Débit d'eau" } };
    (el.device as { entities: { select: Record<string, string> } }).entities.select.water_volume = "select.robot_water_volume";
    el.hass = { ...hass };
    await el.updateComplete;
    button(el, "Nouvelle programmation du robot").click();
    await el.updateComplete;
    expect($$(el, ".segmented").some((g) => g.getAttribute("aria-label") === "Débit d'eau")).toBe(false);
  });

  it("une fois : plus de jours à choisir, enregistrable sans jour", async () => {
    const { el } = await setup([]);
    button(el, "Nouvelle programmation du robot").click();
    await el.updateComplete;
    const days = () => $$(el, ".segmented").find((s) => s.querySelectorAll("button").length === 7);
    expect(days()).toBeTruthy();
    button(el, "Une fois").click();
    await el.updateComplete;
    expect(days()).toBeUndefined();
    expect((button(el, "Enregistrer") as HTMLButtonElement).disabled).toBe(false);
  });

  it("pièces d'une autre carte : non modifiables, carte et pièces gardées", async () => {
    const other = [{ ...SCHEDULE[0], map_id: "5" }];
    const { el, callWS } = await setup(other);
    $(el, ".item .icon-button")!.click();
    await el.updateComplete;
    expect($(el, ".message")!.textContent).toBeTruthy();
    el.onMapTap({ room: 4, mm: [0, 0] });
    expect(el.mapState().selected.size).toBe(0);
    button(el, "Enregistrer").click();
    await vi.waitFor(() => expect(callWS).toHaveBeenCalled());
    expect(callWS).toHaveBeenCalledWith(expect.objectContaining({ task: expect.objectContaining({ id: 2, map_id: 5, rooms: [1, 2] }) }));
  });

  it("suppression après confirmation", async () => {
    const { el, callWS } = await setup();
    $(el, ".item .icon-button")!.click();
    await el.updateComplete;
    vi.stubGlobal("confirm", () => true);
    button(el, "Supprimer").click();
    await vi.waitFor(() => expect(callWS).toHaveBeenCalledWith({ type: "dreame_control/robot_schedule/delete", entry_id: "e1", schedule_id: 2 }));
    vi.unstubAllGlobals();
  });

  it("relecture en retard du robot : l'effet attendu l'emporte 30 s, puis l'attribut refait foi", async () => {
    const now = vi.spyOn(Date, "now").mockReturnValue(1_000_000);
    const { el, callWS } = await setup();
    const titles = () => $$(el, ".item .title").map((t) => t.textContent);
    const setSchedule = async (schedule: unknown) => {
      const hass = el.hass as { states: Record<string, { attributes: Record<string, unknown> }> };
      const vac = hass.states["vacuum.robot"];
      el.hass = { ...hass, states: { ...hass.states, "vacuum.robot": { ...vac, attributes: { ...vac.attributes, schedule } } } };
      await el.updateComplete;
    };
    // Suppression de 10:30 : l'attribut renvoie encore l'ancienne liste.
    $$(el, ".item .icon-button")[0].click();
    await el.updateComplete;
    vi.stubGlobal("confirm", () => true);
    button(el, "Supprimer").click();
    await vi.waitFor(() => expect(callWS).toHaveBeenCalled());
    await vi.waitFor(() => expect(el.editing).toBe(false));
    await setSchedule(SCHEDULE);
    expect(titles()).toEqual(["20:09"]);
    // Bascule de 20:09 : relecture en retard (encore activée) ignorée.
    $$(el, ".switch")[0].click();
    await vi.waitFor(() => expect(callWS).toHaveBeenCalledTimes(2));
    await vi.waitFor(() => expect($$(el, ".switch")[0].getAttribute("aria-checked")).toBe("false"));
    await setSchedule(SCHEDULE);
    expect($$(el, ".switch")[0].getAttribute("aria-checked")).toBe("false");
    // Délai passé : l'attribut fait foi (un vrai refus redevient visible).
    now.mockReturnValue(1_000_000 + 31_000);
    await setSchedule(SCHEDULE);
    expect(titles()).toEqual(["10:30", "20:09"]);
    expect($$(el, ".switch")[1].getAttribute("aria-checked")).toBe("true");
  });

  it("création : affichée tout de suite même si une relecture renvoie l'ancienne liste", async () => {
    const { el } = await setup([]);
    button(el, "Nouvelle programmation du robot").click();
    await el.updateComplete;
    button(el, "Enregistrer").click();
    await vi.waitFor(() => expect(el.editing).toBe(false));
    await el.updateComplete;
    expect($$(el, ".item .title").map((t) => t.textContent)).toEqual(["10:00"]);
  });

  it("non administrateur : lecture seule ; modèle sans programmations : rien", async () => {
    const { el } = await setup(SCHEDULE, false);
    expect($$(el, ".switch")).toHaveLength(0);
    expect($$(el, ".item .icon-button")).toHaveLength(0);
    // Attribut absent (modèle sans programmations).
    const none = await setup(null);
    expect($(none.el, ".block")).toBeNull();
  });
});

describe("onglet Planning : la carte suit la programmation du robot ouverte", () => {
  beforeAll(async () => {
    await import("../../src/views/schedules-section");
  });

  it("bloc Home Assistant masqué et carte confiée pendant l'édition", async () => {
    const section = document.createElement("dc-schedules-section") as Block;
    const { el: probe } = await setup([]);
    section.hass = { ...(probe.hass as object), callWS: vi.fn(async () => ({ automation: [] })) };
    section.device = probe.device;
    section.model = probe.model;
    document.body.append(section);
    await section.updateComplete;
    const robot = section.shadowRoot.querySelector("dc-robot-schedules") as Block;
    await robot.updateComplete;
    robot.shadowRoot.querySelector<HTMLButtonElement>("button.fold")!.click();
    await robot.updateComplete;
    button(robot, "Nouvelle programmation du robot").click();
    await robot.updateComplete;
    await section.updateComplete;
    expect((section.shadowRoot.querySelector(".block") as HTMLElement).hidden).toBe(true);
    button(robot, "Pièces").click();
    await robot.updateComplete;
    section.onMapTap({ room: 7, mm: [0, 0] });
    expect([...section.mapState().selected]).toEqual([7]);
    expect(section.isDirty()).toBe(true);
    // Présentation en cartes posée par la vue après coup : suivie par le bloc du robot.
    section.toggleAttribute("console", true);
    await section.updateComplete;
    expect(robot.hasAttribute("console")).toBe(true);
  });

  it("sections repliées à l'ouverture : titre avec le nombre, description, dépliées par le titre", async () => {
    const { el: probe } = await setup(SCHEDULE, true, false);
    const section = document.createElement("dc-schedules-section") as Block;
    section.hass = { ...(probe.hass as object), callWS: vi.fn(async () => ({ automation: [] })) };
    section.device = probe.device;
    document.body.append(section);
    await vi.waitFor(async () => {
      await section.updateComplete;
      expect(section.shadowRoot.querySelector("button.fold")!.textContent!.trim()).toBe("Programmations Home Assistant (0)");
    });
    const robot = section.shadowRoot.querySelector("dc-robot-schedules") as Block;
    await robot.updateComplete;
    const robotFold = robot.shadowRoot.querySelector<HTMLButtonElement>("button.fold")!;
    expect(robotFold.textContent!.trim()).toBe("Programmations du robot (2)");
    expect(robotFold.getAttribute("aria-expanded")).toBe("false");
    // Descriptions sous les titres, plus de texte de comparaison en haut.
    expect(section.shadowRoot.querySelector(".fold-desc")!.textContent).toMatch(/^Automatisation HA native, .*HA doit être allumé\.$/);
    expect(robot.shadowRoot.querySelector(".fold-desc")!.textContent).toBe(
      "Programmation enregistrée dans le robot : elle fonctionne même si Home Assistant est arrêté, avec les options de base (heure, pièces, aspiration, eau).",
    );
    expect(section.shadowRoot.querySelector(".compare")).toBeNull();
    // Repliées : contenu inerte (gardé pour l'animation) ; dépliée par le titre.
    expect($(robot, ".fold-body")!.hasAttribute("inert")).toBe(true);
    expect($(section as unknown as Block, ".fold-body")!.hasAttribute("inert")).toBe(true);
    robotFold.click();
    await robot.updateComplete;
    expect(robotFold.getAttribute("aria-expanded")).toBe("true");
    expect($(robot, ".fold-body")!.hasAttribute("inert")).toBe(false);
    expect($$(robot, ".item")).toHaveLength(2);
    // Onglet rouvert (section retirée puis remise) : de nouveau repliée.
    document.body.replaceChildren();
    document.body.append(section);
    await section.updateComplete;
    await robot.updateComplete;
    expect(robot.shadowRoot.querySelector("button.fold")!.getAttribute("aria-expanded")).toBe("false");
  });
});
