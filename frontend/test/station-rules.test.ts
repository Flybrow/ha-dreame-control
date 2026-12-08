// Alertes de la station : seuls les états qui demandent une intervention sont signalés.

import { describe, expect, it } from "vitest";
import { stationAlerts } from "../src/views/station-rules";

const sensors = {
  clean_water_tank_status: "sensor.clean",
  dirty_water_tank_status: "sensor.dirty",
  dust_bag_status: "sensor.bag",
  detergent_status: "sensor.detergent",
  low_water_warning: "sensor.low_water",
  battery_level: "sensor.battery",
};

const run = (states: Record<string, string>) => stationAlerts(sensors, (id) => states[id]);

describe("stationAlerts", () => {
  it("reports nothing when everything is installed", () => {
    expect(
      run({ "sensor.clean": "installed", "sensor.dirty": "installed", "sensor.bag": "installed", "sensor.detergent": "disabled", "sensor.low_water": "no_warning" }),
    ).toEqual([]);
  });

  it("reports each tank, bag or detergent problem", () => {
    expect(
      run({ "sensor.clean": "low_water", "sensor.dirty": "not_installed_or_full", "sensor.bag": "check", "sensor.detergent": "low_detergent", "sensor.low_water": "no_water_left" }),
    ).toEqual(["sensor.low_water", "sensor.clean", "sensor.dirty", "sensor.detergent", "sensor.bag"]);
    expect(run({ "sensor.clean": "not_installed", "sensor.bag": "not_installed" })).toEqual(["sensor.clean", "sensor.bag"]);
  });

  it("raises no low-water alert when the station refills itself, like the integration", () => {
    const states = { "sensor.low_water": "no_water_left", "sensor.bag": "check" };
    expect(stationAlerts(sensors, (id) => (states as Record<string, string>)[id], true)).toEqual(["sensor.bag"]);
  });

  it("ignores unknown or unavailable states and missing sensors", () => {
    expect(run({ "sensor.clean": "unavailable", "sensor.bag": "unknown" })).toEqual([]);
    expect(stationAlerts({}, () => "low_water")).toEqual([]);
  });
});
