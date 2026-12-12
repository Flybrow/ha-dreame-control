// @vitest-environment happy-dom
// Lignes « déclencheur / condition supplémentaire » d'une programmation, rendues seules : champs
// selon le type, valeurs renvoyées à chaque modification, retrait, suggestions d'entités et
// d'états, mentions « désactivé dans HA » et « à compléter ».

import { render } from "lit";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import type { HassEntity } from "../../src/ha-types";
import { loadLanguage } from "../../src/i18n";
import { renderCondition, renderEntityLists, renderTrigger, type ExtrasContext } from "../../src/views/schedule-extras";
import type { ExtraCondition, ExtraTrigger } from "../../src/views/schedule-rules";
import { FR, entity, fakeHass, fr } from "./fake-hass";

const STATES = [
  entity("light.salon", "off", { friendly_name: "Lampe salon" }),
  entity("sensor.temperature", "21.5", { friendly_name: "Température", unit_of_measurement: "°C" }),
  entity("sensor.texte", "abc", { friendly_name: "Texte" }),
  entity("calendar.travail", "off", { friendly_name: "Travail" }),
  entity("binary_sensor.jour_ouvre", "on", { friendly_name: "Jour ouvré", workdays: ["mon"] }),
  entity("input_select.mode", "nuit", { friendly_name: "Mode", options: ["jour", "nuit", 3] }),
  entity("alarm_control_panel.maison", "unavailable", { friendly_name: "Alarme" }),
];

const context = (states: HassEntity[] = STATES): ExtrasContext => ({
  hass: fakeHass({ states }).hass,
  t: fr,
  format: (_obj, state) => `«${state}»`,
  uid: "x",
});
const draw = (tpl: unknown) => {
  const host = document.createElement("div");
  document.body.append(host);
  render(tpl, host);
  return host;
};
const change = (input: HTMLInputElement | HTMLSelectElement, value: string) => {
  input.value = value;
  input.dispatchEvent(new Event("change"));
};
const fieldInput = (host: HTMLElement, label: string) =>
  [...host.querySelectorAll("label.field")].find((l) => l.querySelector("span")!.textContent === label)!.querySelector("input")!;

beforeAll(() => loadLanguage(FR));
afterEach(() => {
  document.body.innerHTML = "";
});

describe("suggestions d'entités", () => {
  it("une liste par usage, triée par nom : toutes, numériques, calendriers, jours ouvrés", () => {
    const host = draw(renderEntityLists(context()));
    const list = (key: string) => [...host.querySelectorAll(`datalist#x-${key} option`)].map((o) => o.getAttribute("value"));
    expect(list("all")).toEqual([
      "alarm_control_panel.maison",
      "binary_sensor.jour_ouvre",
      "light.salon",
      "input_select.mode",
      "sensor.temperature",
      "sensor.texte",
      "calendar.travail",
    ]);
    expect(list("numeric")).toEqual(["sensor.temperature"]);
    expect(list("calendar")).toEqual(["calendar.travail"]);
    expect(list("workday")).toEqual(["binary_sensor.jour_ouvre"]);
  });
});

describe("déclencheurs", () => {
  it("entité qui change d'état : entité, état visé (suggestions traduites), durée arrondie et jamais négative", () => {
    const onChange = vi.fn();
    const trig: ExtraTrigger = { kind: "state", entity: "input_select.mode", to: "jour", minutes: 5 };
    const host = draw(renderTrigger(context(), trig, 0, true, onChange));
    expect(host.querySelector('[role="group"]')!.getAttribute("aria-label")).toBe(fr("trigger_kind_state"));
    // Options de la liste, puis l'état actuel ; valeurs non textuelles écartées.
    expect([...host.querySelectorAll("datalist#x-tstate-0 option")].map((o) => [o.getAttribute("value"), o.textContent])).toEqual([
      ["jour", "«jour»"],
      ["nuit", "«nuit»"],
    ]);
    change(fieldInput(host, fr("field_entity")), "  light.salon ");
    change(fieldInput(host, fr("field_to")), " on ");
    change(fieldInput(host, fr("field_for_minutes")), "2.6");
    change(fieldInput(host, fr("field_for_minutes")), "-4");
    change(fieldInput(host, fr("field_for_minutes")), "");
    expect(onChange.mock.calls.map(([t]) => t)).toEqual([
      { ...trig, entity: "light.salon" },
      { ...trig, to: "on" },
      { ...trig, minutes: 3 },
      { ...trig, minutes: 0 },
      { ...trig, minutes: 0 },
    ]);
  });

  it("retirer : null ; bouton nommé avec le type et le rang", () => {
    const onChange = vi.fn();
    const host = draw(renderTrigger(context(), { kind: "away", minutes: 10 }, 2, true, onChange));
    const remove = host.querySelector<HTMLButtonElement>(".icon-button")!;
    expect(remove.getAttribute("aria-label")).toBe(fr("label_value", { label: fr("delete"), value: `${fr("trigger_kind_away")} 3` }));
    remove.click();
    expect(onChange).toHaveBeenCalledWith(null);
  });

  it("désactivé dans HA et incomplet : dit en clair", () => {
    const host = draw(renderTrigger(context(), { kind: "state", entity: "", to: "", minutes: 0, off: true }, 0, false, () => undefined));
    expect(host.textContent).toContain(fr("extra_off"));
    expect(host.textContent).toContain(fr("extra_incomplete"));
    expect(host.querySelector(".extra")!.classList.contains("invalid")).toBe(true);
  });

  it("entité inconnue : états usuels de son domaine, sans « unavailable »", () => {
    const host = draw(renderTrigger(context(), { kind: "state", entity: "lock.porte", to: "", minutes: 0 }, 1, true, () => undefined));
    expect([...host.querySelectorAll("datalist#x-tstate-1 option")].map((o) => o.textContent)).toEqual(["locked", "unlocked"]);
    const alarm = draw(renderTrigger(context(), { kind: "state", entity: "alarm_control_panel.maison", to: "", minutes: 0 }, 2, true, () => undefined));
    expect([...alarm.querySelectorAll("datalist#x-tstate-2 option")].map((o) => o.getAttribute("value"))).not.toContain("unavailable");
  });
});

describe("conditions", () => {
  it("état : entité, comparaison (= / ≠), état", () => {
    const onChange = vi.fn();
    const cond: ExtraCondition = { kind: "state", entity: "light.salon", state: "on", not: false };
    const host = draw(renderCondition(context(), cond, 0, true, onChange));
    expect(host.querySelector('[role="group"]')!.getAttribute("aria-label")).toBe(fr("cond_kind_state"));
    expect([...host.querySelectorAll("datalist#x-cstate-0 option")].map((o) => o.getAttribute("value"))).toEqual(["on", "off"]);
    change(host.querySelector<HTMLSelectElement>(`select[aria-label="${fr("field_operator")}"]`)!, "ne");
    change(fieldInput(host, fr("field_state")), " off ");
    change(fieldInput(host, fr("field_entity")), "switch.prise");
    expect(onChange.mock.calls.map(([c]) => c)).toEqual([
      { ...cond, not: true },
      { ...cond, state: "off" },
      { ...cond, entity: "switch.prise" },
    ]);
  });

  it("valeur numérique : entités numériques proposées ; bornes vides ou illisibles → null", () => {
    const onChange = vi.fn();
    const cond: ExtraCondition = { kind: "numeric", entity: "sensor.temperature", above: 18, below: null };
    const host = draw(renderCondition(context(), cond, 0, true, onChange));
    expect(fieldInput(host, fr("field_entity")).getAttribute("list")).toBe("x-numeric");
    expect(fieldInput(host, fr("field_above")).value).toBe("18");
    expect(fieldInput(host, fr("field_below")).value).toBe("");
    change(fieldInput(host, fr("field_above")), "");
    change(fieldInput(host, fr("field_below")), "25.5");
    expect(onChange.mock.calls.map(([c]) => c)).toEqual([
      { ...cond, above: null },
      { ...cond, below: 25.5 },
    ]);
  });

  it("plage horaire : après / avant", () => {
    const onChange = vi.fn();
    const cond: ExtraCondition = { kind: "time", after: "08:00", before: "" };
    const host = draw(renderCondition(context(), cond, 0, true, onChange));
    change(fieldInput(host, fr("field_after")), "09:30");
    change(fieldInput(host, fr("field_before")), "18:00");
    expect(onChange.mock.calls.map(([c]) => c)).toEqual([
      { ...cond, after: "09:30" },
      { ...cond, before: "18:00" },
    ]);
  });

  it("jour ouvré, calendrier : capteurs adaptés proposés ; aucun dans HA : conseil", () => {
    const onChange = vi.fn();
    const workday = draw(renderCondition(context(), { kind: "workday", entity: "" }, 0, true, onChange));
    expect(fieldInput(workday, fr("field_entity")).getAttribute("list")).toBe("x-workday");
    expect(workday.textContent).not.toContain(fr("no_workday_sensor"));
    change(fieldInput(workday, fr("field_entity")), "binary_sensor.jour_ouvre");
    expect(onChange).toHaveBeenCalledWith({ kind: "workday", entity: "binary_sensor.jour_ouvre" });
    const bare = context([entity("light.salon", "on")]);
    expect(draw(renderCondition(bare, { kind: "workday", entity: "" }, 0, true, () => undefined)).textContent).toContain(fr("no_workday_sensor"));
    expect(draw(renderCondition(bare, { kind: "calendar", entity: "" }, 0, true, () => undefined)).textContent).toContain(fr("no_calendar"));
  });

  it("retirer une condition : null", () => {
    const onChange = vi.fn();
    const host = draw(renderCondition(context(), { kind: "time", after: "", before: "" }, 0, false, onChange));
    host.querySelector<HTMLButtonElement>(".icon-button")!.click();
    expect(onChange).toHaveBeenCalledWith(null);
  });
});
