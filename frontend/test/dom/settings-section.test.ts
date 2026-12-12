// @vitest-environment happy-dom
// Onglet Réglages : réglages regroupés par thème (clés internes et entités inutilisables
// écartées), recherche sans accents, actions dangereuses confirmées, cartes réservées aux
// administrateurs, et contrôles génériques (bascule, liste, curseur, heure, bouton).

import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { loadLanguage } from "../../src/i18n";
import "../../src/views/settings-section";
import type { HassEntity } from "../../src/ha-types";
import { settle } from "./helpers";
import { FR, buttonText, entity, fakeDevice, fakeHass, fr } from "./fake-hass";

type Section = HTMLElement & { updateComplete: Promise<boolean> };

const ENTITIES = {
  vacuum: { vacuum: "vacuum.robot" },
  switch: {
    dnd: "switch.robot_dnd",
    self_clean: "switch.robot_self_clean",
    child_lock: "switch.robot_child_lock",
    // Réglage de pièce : géré par l'onglet Carte, absent ici.
    room_1_cleaning: "switch.robot_room_1_cleaning",
  },
  select: {
    suction_level: "select.robot_suction_level",
    cleaning_route: "select.robot_cleaning_route",
    // Une seule option : rien à choisir.
    mop_pad: "select.robot_mop_pad",
  },
  number: { volume: "number.robot_volume" },
  time: { dnd_start: "time.robot_dnd_start" },
  button: {
    reset_main_brush: "button.robot_reset_main_brush",
    water_tank_draining: "button.robot_water_tank_draining",
    mystery_action: "button.robot_mystery_action",
  },
};

const STATES: HassEntity[] = [
  entity("vacuum.robot", "docked", { friendly_name: "Robot" }),
  entity("switch.robot_dnd", "off", { friendly_name: "Robot ne pas déranger" }),
  entity("switch.robot_self_clean", "on", { friendly_name: "Robot autonettoyage" }),
  entity("switch.robot_child_lock", "unavailable", { friendly_name: "Robot verrouillage enfant" }),
  entity("switch.robot_room_1_cleaning", "on", { friendly_name: "Robot salon" }),
  entity("select.robot_suction_level", "quiet", { friendly_name: "Robot puissance", options: ["quiet", "strong"] }),
  entity("select.robot_cleaning_route", "standard", { friendly_name: "Robot trajet", options: ["quick", "standard", "intensive", "deep", "edge"] }),
  entity("select.robot_mop_pad", "low", { friendly_name: "Robot serpillière", options: ["low"] }),
  entity("number.robot_volume", "40", { friendly_name: "Robot volume", min: 0, max: 100, step: 10, unit_of_measurement: "%" }),
  entity("time.robot_dnd_start", "22:00:00", { friendly_name: "Robot début" }),
  entity("button.robot_reset_main_brush", "unknown", { friendly_name: "Robot réinitialiser la brosse" }),
  entity("button.robot_water_tank_draining", "unknown", { friendly_name: "Robot vidange" }),
  entity("button.robot_mystery_action", "unknown", { friendly_name: "Robot action mystère" }),
];

const WS = {
  "dreame_control/migration/plan": { available: false },
  "dreame_control/settings/get": {
    settings: { notify_targets: [], notify_finished: true, notify_error: true, notify_consumable: true, todo_entity: null, consumable_threshold: 10 },
    notify_services: [],
    todo_entities: [],
  },
};

const mount = async (opts: { admin?: boolean; callService?: (...args: unknown[]) => Promise<unknown> } = {}) => {
  const fake = fakeHass({ states: STATES, admin: opts.admin, ws: WS, callService: opts.callService });
  const el = document.createElement("dc-settings-section") as Section;
  Object.assign(el, { hass: fake.hass, device: fakeDevice(ENTITIES, { model: "dreame.vacuum.r2205", firmware: "4.3.9_1234" }) });
  document.body.append(el);
  await settle(el);
  return { el, ...fake };
};
const root = (el: Section) => el.shadowRoot!;
const titles = (el: Section) => [...root(el).querySelectorAll("h3.block-title")].map((h) => h.textContent!.trim());
const search = async (el: Section, text: string) => {
  const input = root(el).querySelector<HTMLInputElement>("input.search")!;
  input.value = text;
  input.dispatchEvent(new Event("input"));
  await settle(el);
};

beforeAll(() => loadLanguage(FR));
afterEach(() => {
  document.body.innerHTML = "";
  vi.unstubAllGlobals();
});

describe("réglages : regroupement", () => {
  it("groupes dans l'ordre, clés internes, entités indisponibles et listes à un choix écartées", async () => {
    const { el } = await mount();
    expect(titles(el)).toEqual([fr("group_dnd"), fr("group_station"), fr("group_cleaning"), fr("group_sound"), fr("group_other"), fr("device")]);
    const text = root(el).textContent!;
    // Nom de l'appareil retiré du libellé, première lettre en majuscule.
    expect(text).toContain("Ne pas déranger");
    expect(text).toContain("Action mystère");
    for (const hidden of ["Verrouillage enfant", "Salon", "Serpillière", "Réinitialiser la brosse"]) expect(text).not.toContain(hidden);
    expect(titles(el)).not.toContain(fr("group_security"));
  });

  it("fiche de l'appareil (modèle, micrologiciel) affichée hors recherche", async () => {
    const { el } = await mount();
    expect(titles(el)).toContain(fr("device"));
    expect(root(el).textContent).toContain("dreame.vacuum.r2205");
    await search(el, "volume");
    expect(titles(el)).not.toContain(fr("device"));
  });
});

describe("réglages : recherche", () => {
  it("par libellé : seul le groupe concerné reste", async () => {
    const { el } = await mount();
    await search(el, "VOLU");
    expect(titles(el)).toEqual([fr("group_sound")]);
  });

  it("sans accents ni majuscules", async () => {
    const { el } = await mount();
    // « Ne pas déranger » trouvé par « DERANGE ».
    await search(el, "DERANGE");
    expect(titles(el)).toEqual([fr("group_dnd")]);
  });

  it("sur le nom du groupe aussi : « station » montre l'autonettoyage", async () => {
    const { el } = await mount();
    await search(el, "station");
    expect(titles(el)).toEqual([fr("group_station")]);
    expect(root(el).querySelector('button[role="switch"]')!.getAttribute("aria-label")).toBe("Autonettoyage");
  });

  it("aucun résultat : le texte cherché est rappelé", async () => {
    const { el } = await mount();
    await search(el, "  zzz  ");
    expect(root(el).querySelector(".hint")!.textContent).toBe(fr("settings_no_match", { text: "zzz" }));
  });
});

describe("réglages : actions", () => {
  it("vidange (dangereuse) : confirmée d'abord ; refus → rien envoyé, accord → bouton pressé", async () => {
    const confirm = vi.fn(() => false);
    vi.stubGlobal("confirm", confirm);
    const { el, callService } = await mount();
    buttonText(root(el), "Vidange")!.click();
    expect(confirm).toHaveBeenCalledWith(fr("confirm_action", { action: "Vidange" }));
    expect(callService).not.toHaveBeenCalled();
    confirm.mockReturnValue(true);
    buttonText(root(el), "Vidange")!.click();
    expect(callService).toHaveBeenCalledWith("button", "press", { entity_id: "button.robot_water_tank_draining" });
  });

  it("bouton ordinaire : pressé sans confirmation", async () => {
    const confirm = vi.fn(() => false);
    vi.stubGlobal("confirm", confirm);
    const { el, callService } = await mount();
    buttonText(root(el), "Action mystère")!.click();
    expect(confirm).not.toHaveBeenCalled();
    expect(callService).toHaveBeenCalledWith("button", "press", { entity_id: "button.robot_mystery_action" });
  });

  it("bascule : switch.toggle sur l'entité", async () => {
    const { el, callService } = await mount();
    const toggle = root(el).querySelector<HTMLButtonElement>('button[role="switch"][aria-label="Ne pas déranger"]')!;
    expect(toggle.getAttribute("aria-checked")).toBe("false");
    toggle.click();
    expect(callService).toHaveBeenCalledWith("switch", "toggle", { entity_id: "switch.robot_dnd" });
  });

  it("liste courte (boutons) : select_option avec la valeur choisie", async () => {
    const { el, callService } = await mount();
    const group = root(el).querySelector('[role="group"][aria-label="Puissance"]')!;
    const pressed = [...group.querySelectorAll("button")].map((b) => b.getAttribute("aria-pressed"));
    expect(pressed).toEqual(["true", "false"]);
    group.querySelectorAll("button")[1].click();
    expect(callService).toHaveBeenCalledWith("select", "select_option", { entity_id: "select.robot_suction_level", option: "strong" });
  });

  it("liste longue (menu) : choix envoyé ; refusé → le menu reprend la valeur réelle", async () => {
    let reject!: (err: unknown) => void;
    const { el, callService } = await mount({ callService: () => new Promise((_r, j) => (reject = j)) });
    const select = root(el).querySelector<HTMLSelectElement>('select[aria-label="Trajet"]')!;
    expect(select.value).toBe("standard");
    select.value = "deep";
    select.dispatchEvent(new Event("change"));
    expect(callService).toHaveBeenCalledWith("select", "select_option", { entity_id: "select.robot_cleaning_route", option: "deep" });
    reject(new Error("refusé"));
    await settle(el);
    expect(select.value).toBe("standard");
  });

  it("curseur : valeur numérique envoyée, unité affichée ; refusé → valeur réelle reprise", async () => {
    let reject!: (err: unknown) => void;
    const { el, callService } = await mount({ callService: () => new Promise((_r, j) => (reject = j)) });
    expect(root(el).textContent).toContain("40 %");
    const range = root(el).querySelector<HTMLInputElement>('input[type="range"][aria-label="Volume"]')!;
    expect([range.min, range.max, range.step]).toEqual(["0", "100", "10"]);
    range.value = "70";
    range.dispatchEvent(new Event("change"));
    expect(callService).toHaveBeenCalledWith("number", "set_value", { entity_id: "number.robot_volume", value: 70 });
    reject(new Error("refusé"));
    await settle(el);
    expect(range.value).toBe("40");
  });

  it("heure : affichée en HH:MM, envoyée avec les secondes", async () => {
    const { el, callService } = await mount();
    const time = root(el).querySelector<HTMLInputElement>('input[type="time"]')!;
    expect(time.value).toBe("22:00");
    time.value = "23:30";
    time.dispatchEvent(new Event("change"));
    expect(callService).toHaveBeenCalledWith("time", "set_value", { entity_id: "time.robot_dnd_start", time: "23:30:00" });
  });
});

describe("réglages : administrateur", () => {
  it("administrateur : notifications et sauvegarde proposées", async () => {
    const { el } = await mount();
    expect(root(el).querySelector("dc-notifications-card")).not.toBeNull();
    expect(root(el).querySelector("dc-backup-card")).not.toBeNull();
    expect(root(el).textContent).not.toContain(fr("admin_only_settings"));
  });

  it("autre utilisateur : message, pas de cartes réservées (ni lecture des réglages)", async () => {
    const { el, callWS } = await mount({ admin: false });
    expect(root(el).querySelector("dc-notifications-card")).toBeNull();
    expect(root(el).querySelector("dc-backup-card")).toBeNull();
    expect(root(el).textContent).toContain(fr("admin_only_settings"));
    expect(callWS.mock.calls.map(([m]) => m.type)).not.toContain("dreame_control/settings/get");
  });
});
