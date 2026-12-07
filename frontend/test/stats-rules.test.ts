// Statistiques : historique Dreame Vacuum repris d'après le plan de bascule.

import { describe, expect, it } from "vitest";
import { legacyStatIds } from "../src/views/stats-rules";

describe("legacyStatIds", () => {
  it("clés du plan « sensor.<clé> » → clé de l'entité (comme device.entities.sensor)", () => {
    const ids = legacyStatIds([
      { key: "sensor.total_cleaned_area", to: "sensor.robot_total_cleaned_area" },
      { key: "select.suction_level", to: "select.robot_suction_level" },
      { key: "sensor.cleaning_count", to: "sensor.robot_cleaning_count" },
    ]);
    expect(ids).toEqual({ total_cleaned_area: "sensor.robot_total_cleaned_area", cleaning_count: "sensor.robot_cleaning_count" });
    expect(ids["total_cleaned_area"]).toBe("sensor.robot_total_cleaned_area");
  });

  it("plan vide ou absent : rien", () => {
    expect(legacyStatIds(undefined)).toEqual({});
    expect(legacyStatIds([])).toEqual({});
  });
});
