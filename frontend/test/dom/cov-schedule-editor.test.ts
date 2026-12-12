// @vitest-environment happy-dom
// Éditeur de programmation du Planning, rendus autonomes : base de « maison vide » (zone Maison,
// entités choisies, condition modifiée dans HA), réglages du robot, blocs « Quand » et
// « Conditions » (heures, jours, déclencheurs et conditions ajoutés, attente, pas deux fois par jour).

import { render } from "lit";
import { beforeAll, describe, expect, it, vi } from "vitest";
import type { DeviceInfo } from "../../src/api";
import type { HassEntity, HomeAssistant } from "../../src/ha-types";
import { loadLanguage } from "../../src/i18n";
import { newSchedule, type SimpleSchedule } from "../../src/views/automations";
import { renderConditionsBlock, renderWhenBlock } from "../../src/views/schedule-editor-blocks";
import { renderPresenceBasis, renderScheduleSettings, type ScheduleEditorCtx } from "../../src/views/schedule-editor-parts";
import { entity, fr } from "./fake-hass";

/** Contexte de l'éditeur : entités « <domaine>.robot_<clé> », brouillon modifié par `patch` (espionné). */
const makeCtx = (states: HassEntity[] = [], extra: { config?: Record<string, unknown>; device?: Partial<DeviceInfo> } = {}) => {
  const hass = {
    language: "fr",
    locale: { language: "fr" },
    config: extra.config,
    states: Object.fromEntries(states.map((s) => [s.entity_id, s])),
  } as unknown as HomeAssistant;
  const patch = vi.fn((_p: Partial<SimpleSchedule>) => undefined);
  const ctx: ScheduleEditorCtx = {
    hass,
    device: { entry_id: "e1", name: "Robot", entities: {}, ...extra.device } as unknown as DeviceInfo,
    t: (key, vars) => fr(key, vars),
    format: (obj, state) => state ?? obj.state,
    entity: (platform, key) => hass.states[`${platform}.robot_${key}`],
    patch: (p) => patch(p),
  };
  return { ctx, patch };
};

const draw = (tpl: unknown) => {
  const div = document.createElement("div");
  render(tpl, div);
  return div;
};
const byText = (root: ParentNode, text: string) =>
  [...root.querySelectorAll<HTMLButtonElement>("button")].find((b) => b.textContent!.trim() === text)!;
const change = (el: HTMLInputElement | HTMLSelectElement, value: string, type = "change") => {
  el.value = value;
  el.dispatchEvent(new Event(type));
};

beforeAll(() => loadLanguage({ language: "fr", locale: { language: "fr" } } as unknown as HomeAssistant));

describe("base de « maison vide »", () => {
  it("condition modifiée dans HA : dit tel quel, « revenir à la zone Maison » remet la base par défaut", () => {
    const { ctx, patch } = makeCtx();
    const div = draw(renderPresenceBasis(ctx, { ...newSchedule(), presenceEntities: null }));
    expect(div.querySelector(".hint")!.textContent).toBe(fr("presence_custom"));
    div.querySelector<HTMLButtonElement>("button.btn")!.click();
    expect(patch).toHaveBeenCalledWith({ presenceEntities: [] });
  });

  it("zone Maison : personnes présentes nommées, entités proposées (domaines retenus seulement), ajout par la liste", () => {
    const { ctx, patch } = makeCtx([
      entity("person.alice", "home", { friendly_name: "Alice" }),
      entity("person.bob", "not_home", { friendly_name: "Bob" }),
      entity("binary_sensor.salon", "off", { friendly_name: "Mouvement salon", device_class: "motion" }),
      entity("binary_sensor.porte", "off", { friendly_name: "Porte", device_class: "door" }),
    ]);
    const div = draw(renderPresenceBasis(ctx, newSchedule()));
    const hints = [...div.querySelectorAll(".hint")].map((h) => h.textContent!.trim());
    expect(hints).toEqual([fr("presence_basis_zone"), fr("presence_now_present", { names: "Alice" })]);
    // Aucune entité choisie : pas de puces.
    expect(div.querySelector(".chips")).toBeNull();
    const select = div.querySelector("select")!;
    expect([...select.options].map((o) => o.value)).toEqual(["", "person.alice", "person.bob", "binary_sensor.salon"]);
    expect(select.options[0].textContent).toBe(fr("presence_choose"));
    change(select, "binary_sensor.salon");
    expect(patch).toHaveBeenCalledWith({ presenceEntities: ["binary_sensor.salon"] });
    // La liste revient sur son invite après l'ajout.
    expect(select.value).toBe("");
  });

  it("entités choisies : puces nommées (identifiant si l'entité a disparu), retrait, liste sans les déjà choisies", () => {
    const { ctx, patch } = makeCtx([
      entity("person.alice", "not_home", { friendly_name: "Alice" }),
      entity("person.bob", "not_home", { friendly_name: "Bob" }),
    ]);
    const d = { ...newSchedule(), presence: "skip" as const, presenceEntities: ["person.alice", "device_tracker.vieux"] };
    const div = draw(renderPresenceBasis(ctx, d));
    expect(div.querySelector(".hint")!.textContent).toBe(fr("presence_basis_entities"));
    // Entité disparue : comptée présente (dans le doute, pas de nettoyage).
    expect(div.querySelector(".hint.now")!.textContent).toBe(fr("presence_now_present", { names: "device_tracker.vieux" }));
    const chips = [...div.querySelectorAll(".chip")].map((c) => c.textContent!.trim());
    expect(chips).toEqual(["Alice", "device_tracker.vieux"]);
    div.querySelector<HTMLButtonElement>(`.chip button[aria-label="${fr("label_value", { label: fr("delete"), value: "Alice" })}"]`)!.click();
    expect(patch).toHaveBeenLastCalledWith({ presenceEntities: ["device_tracker.vieux"] });
    const select = div.querySelector("select")!;
    expect([...select.options].map((o) => o.value)).toEqual(["", "person.bob"]);
    expect(select.options[0].textContent).toBe(fr("presence_add"));
    // Invite choisie (valeur vide) : rien n'est ajouté.
    patch.mockClear();
    change(select, "");
    expect(patch).not.toHaveBeenCalled();
  });

  it("personne à la maison et aucune entité proposable : « maison vide maintenant », pas de liste", () => {
    const { ctx } = makeCtx();
    const div = draw(renderPresenceBasis(ctx, newSchedule()));
    expect(div.querySelector(".hint.now")!.textContent).toBe(fr("presence_now_empty"));
    expect(div.querySelector("select")).toBeNull();
  });
});

describe("réglages du robot de la programmation", () => {
  const robot = () =>
    makeCtx([
      entity("select.robot_cleaning_mode", "sweeping", { options: ["sweeping", "mopping"], friendly_name: "Robot Mode" }),
      entity("switch.robot_carpet_boost", "on", { friendly_name: "Robot Tapis" }),
    ]);
  const row = (div: HTMLElement, label: string) => [...div.querySelectorAll(".row")].find((r) => r.querySelector(".row-label")!.textContent!.trim() === label)!;

  it("choix d'une option, puis « Ne pas changer » : le réglage est ajouté puis retiré (les autres gardés)", () => {
    const { ctx, patch } = robot();
    const d = { ...newSchedule(), settings: { carpet_boost: true } };
    const div = draw(renderScheduleSettings(ctx, d, true));
    // Programmation avec des réglages : dépliée d'office.
    expect(div.querySelector("details")!.open).toBe(true);
    byText(row(div, "Mode"), "mopping").click();
    expect(patch).toHaveBeenLastCalledWith({ settings: { carpet_boost: true, cleaning_mode: "mopping" } });
    byText(row(div, "Tapis"), fr("keep_setting")).click();
    expect(patch).toHaveBeenLastCalledWith({ settings: {} });
  });

  it("interrupteur : marche et arrêt enregistrés comme booléens", () => {
    const { ctx, patch } = robot();
    const div = draw(renderScheduleSettings(ctx, newSchedule(), false));
    expect(div.querySelector("details")!.open).toBe(false);
    byText(row(div, "Tapis"), "on").click();
    expect(patch).toHaveBeenLastCalledWith({ settings: { carpet_boost: true } });
    byText(row(div, "Tapis"), "off").click();
    expect(patch).toHaveBeenLastCalledWith({ settings: { carpet_boost: false } });
  });

  it("aucun réglage proposé par le robot : rien d'affiché", () => {
    const { ctx } = makeCtx();
    expect(draw(renderScheduleSettings(ctx, newSchedule(), false)).querySelector("details")).toBeNull();
  });
});

describe("bloc « Quand »", () => {
  it("nom, heure, heures en plus (modifier, retirer) et jours modifient le brouillon", () => {
    const { ctx, patch } = makeCtx();
    const d = { ...newSchedule(), extraTimes: ["12:00", "15:00"] };
    const div = draw(renderWhenBlock(ctx, d, undefined));
    change(div.querySelector<HTMLInputElement>('input[type="text"]')!, "Matin", "input");
    expect(patch).toHaveBeenLastCalledWith({ name: "Matin" });
    const times = [...div.querySelectorAll<HTMLInputElement>('input[type="time"]')];
    expect(times).toHaveLength(3);
    change(times[0], "09:30");
    expect(patch).toHaveBeenLastCalledWith({ time: "09:30" });
    change(times[2], "16:45");
    expect(patch).toHaveBeenLastCalledWith({ extraTimes: ["12:00", "16:45"] });
    div.querySelector<HTMLButtonElement>(`.extra-time button[aria-label="${fr("label_value", { label: fr("delete"), value: "12:00" })}"]`)!.click();
    expect(patch).toHaveBeenLastCalledWith({ extraTimes: ["15:00"] });
    // Premier jour (lundi) décoché.
    div.querySelector<HTMLButtonElement>(`.segmented[aria-label="${fr("days")}"] button`)!.click();
    expect(patch).toHaveBeenLastCalledWith({ days: [1, 2, 3, 4] });
  });

  it("fuseau du serveur différent de celui du navigateur : dit sous les heures ; même fuseau : rien", () => {
    const browser = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const other = browser === "Pacific/Kiritimati" ? "Europe/Paris" : "Pacific/Kiritimati";
    const hint = fr("schedule_time_server", { zone: other });
    expect(draw(renderWhenBlock(makeCtx([], { config: { time_zone: other } }).ctx, newSchedule(), undefined)).textContent).toContain(hint);
    const same = draw(renderWhenBlock(makeCtx([], { config: { time_zone: browser } }).ctx, newSchedule(), undefined));
    expect(same.textContent).not.toContain(fr("schedule_time_server", { zone: browser }));
  });

  it("déclencheur ajouté : modifié puis retiré ; ajout HA désactivé dit « désactivé »", () => {
    const { ctx, patch } = makeCtx();
    const d: SimpleSchedule = { ...newSchedule(), triggers: [{ kind: "away", minutes: 10 }] };
    const foreign = { triggers: [{ trigger: "sun", event: "sunset", enabled: false }], conditions: [] };
    const div = draw(renderWhenBlock(ctx, d, foreign));
    change(div.querySelector<HTMLInputElement>('.extra input[type="number"]')!, "25");
    expect(patch).toHaveBeenLastCalledWith({ triggers: [{ kind: "away", minutes: 25 }] });
    div.querySelector<HTMLButtonElement>(".extra-head button")!.click();
    expect(patch).toHaveBeenLastCalledWith({ triggers: [] });
    const added = div.querySelector(".hint.foreign")!.textContent!;
    expect(added.endsWith(` · ${fr("extra_off")}`)).toBe(true);
  });

  it("ajout HA actif : pas de mention « désactivé »", () => {
    const { ctx } = makeCtx();
    const foreign = { triggers: [{ trigger: "sun", event: "sunset" }], conditions: [] };
    const div = draw(renderWhenBlock(ctx, newSchedule(), foreign));
    expect(div.querySelector(".hint.foreign")!.textContent).not.toContain(fr("extra_off"));
  });
});

describe("bloc « Conditions »", () => {
  it("attente « maison vide » : durée enregistrée proposée dans l'ordre, nouvelle durée enregistrée en nombre", () => {
    const { ctx, patch } = makeCtx();
    const d = { ...newSchedule(), presence: "wait" as const, waitHours: 5 };
    const div = draw(renderConditionsBlock(ctx, d, undefined, undefined));
    const select = [...div.querySelectorAll("select")].find((s) => s.closest("label.check"))!;
    expect([...select.options].map((o) => Number(o.value))).toEqual([1, 2, 3, 4, 5, 6, 8, 12]);
    expect([...select.options].filter((o) => o.hasAttribute("selected")).map((o) => o.value)).toEqual(["5"]);
    change(select, "8");
    expect(patch).toHaveBeenLastCalledWith({ waitHours: 8 });
  });

  it("présence : le mode actuel ne change rien, un autre mode passe à la zone Maison", () => {
    const { ctx, patch } = makeCtx();
    const div = draw(renderConditionsBlock(ctx, { ...newSchedule(), presence: "wait" }, undefined, undefined));
    byText(div, fr("presence_wait")).click();
    expect(patch).not.toHaveBeenCalled();
    byText(div, fr("presence_skip")).click();
    expect(patch).toHaveBeenLastCalledWith({ presence: "skip", presenceEntities: [] });
  });

  it("« pas deux fois par jour » seulement avec l'historique du robot ; basculé par son interrupteur", () => {
    const without = makeCtx();
    const bare = draw(renderConditionsBlock(without.ctx, newSchedule(), undefined, undefined));
    expect(bare.querySelector(`button[aria-label="${fr("not_today")}"]`)).toBeNull();
    const { ctx, patch } = makeCtx([], { device: { entities: { sensor: { cleaning_history: "sensor.robot_history" } } } });
    const div = draw(renderConditionsBlock(ctx, newSchedule(), undefined, undefined));
    div.querySelector<HTMLButtonElement>(`button[aria-label="${fr("not_today")}"]`)!.click();
    expect(patch).toHaveBeenLastCalledWith({ notToday: true });
  });

  it("condition ajoutée : modifiée puis retirée", () => {
    const { ctx, patch } = makeCtx();
    const d: SimpleSchedule = { ...newSchedule(), conditions: [{ kind: "time", after: "08:00", before: "20:00" }] };
    const div = draw(renderConditionsBlock(ctx, d, undefined, undefined));
    change(div.querySelector<HTMLInputElement>('.extra input[type="time"]')!, "09:00");
    expect(patch).toHaveBeenLastCalledWith({ conditions: [{ kind: "time", after: "09:00", before: "20:00" }] });
    div.querySelector<HTMLButtonElement>(".extra-head button")!.click();
    expect(patch).toHaveBeenLastCalledWith({ conditions: [] });
  });

  it("« quand tout le monde part » sans condition de présence : la base de « maison vide » est montrée", () => {
    const { ctx } = makeCtx();
    const d: SimpleSchedule = { ...newSchedule(), triggers: [{ kind: "away", minutes: 10 }] };
    expect(draw(renderConditionsBlock(ctx, d, undefined, undefined)).querySelector(".presence")).not.toBeNull();
    expect(draw(renderConditionsBlock(ctx, newSchedule(), undefined, undefined)).querySelector(".presence")).toBeNull();
  });
});
