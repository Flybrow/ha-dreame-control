// @vitest-environment happy-dom
// Planning : réglages du robot proposés dans l'éditeur (selon les entités du robot).

import { render } from "lit";
import { beforeAll, describe, expect, it } from "vitest";
import { newSchedule, type SimpleSchedule } from "../../src/views/automations";
import { renderScheduleSettings, type ScheduleEditorCtx } from "../../src/views/schedule-editor-parts";

interface Internals {
  hass: unknown;
  device: unknown;
  /** Contexte que la section prête aux rendus de l'éditeur (ses entités, ses traductions). */
  _editorCtx(): ScheduleEditorCtx;
}

const state = (entity_id: string, s: string, attributes: Record<string, unknown> = {}) => ({ entity_id, state: s, attributes, last_changed: "", last_updated: "" });

const section = (states: Record<string, ReturnType<typeof state>>) => {
  const el = document.createElement("dc-schedules-section") as unknown as Internals;
  el.hass = { states, language: "fr", locale: { language: "fr" } };
  el.device = {
    entry_id: "e",
    name: "Robot",
    entities: {
      select: { cleaning_mode: "select.robot_cleaning_mode", water_volume: "select.robot_water_volume" },
      switch: { carpet_boost: "switch.robot_carpet_boost", customized_cleaning: "switch.robot_customized_cleaning" },
    },
  };
  return el;
};

/** Libellés des lignes de réglage rendues. */
const rows = (el: Internals, d: SimpleSchedule) => {
  const div = document.createElement("div");
  render(renderScheduleSettings(el._editorCtx(), d, false), div);
  return [...div.querySelectorAll(".row")].map((r) => ({
    label: r.querySelector(".row-label")!.textContent!.trim(),
    choices: [...r.querySelectorAll("button")].map((b) => b.textContent!.trim()),
    on: r.querySelector("button.on")?.textContent?.trim(),
  }));
};

describe("réglages du robot (Planning)", () => {
  beforeAll(async () => {
    await import("../../src/views/schedules-section");
  });

  it("listes de choix et interrupteurs du robot, « Ne pas changer » par défaut", () => {
    const el = section({
      "select.robot_cleaning_mode": state("select.robot_cleaning_mode", "sweeping", { options: ["sweeping", "mopping"], friendly_name: "Robot Mode" }),
      "select.robot_water_volume": state("select.robot_water_volume", "low", { options: ["low"], friendly_name: "Robot Eau" }),
      "switch.robot_carpet_boost": state("switch.robot_carpet_boost", "on", { friendly_name: "Robot Tapis" }),
    });
    const r = rows(el, newSchedule());
    // Un seul choix possible (eau) : rien à régler ; interrupteur absent de HA : pas de ligne.
    expect(r.map((x) => x.label)).toEqual(["Mode", "Tapis"]);
    expect(r[0].choices).toHaveLength(3);
    expect(r.every((x) => x.on === r[0].choices[0])).toBe(true);
  });

  it("entité indisponible maintenant (CleanGenius actif, serpillière retirée) : réglage proposé quand même", () => {
    const el = section({
      "select.robot_cleaning_mode": state("select.robot_cleaning_mode", "unavailable", { options: ["sweeping", "mopping"], friendly_name: "Robot Mode" }),
      "switch.robot_carpet_boost": state("switch.robot_carpet_boost", "unavailable", { friendly_name: "Robot Tapis" }),
    });
    expect(rows(el, newSchedule()).map((x) => [x.label, x.choices.length])).toEqual([
      ["Mode", 3],
      ["Tapis", 3],
    ]);
  });

  it("réglage enregistré dont l'entité n'a pas d'état (désactivée) : visible, pour pouvoir le retirer", () => {
    const el = section({});
    const r = rows(el, { ...newSchedule(), settings: { customized_cleaning: true, cleaning_mode: "mopping" } });
    expect(r.map((x) => x.label)).toEqual(["cleaning_mode", "customized_cleaning"]);
    expect(r.map((x) => x.on)).toEqual(["mopping", "on"]);
  });
});
