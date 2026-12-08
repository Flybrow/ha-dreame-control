// Fiche « Appareil » : lignes affichées d'après l'appareil HA et les attributs de l'aspirateur.

import { describe, expect, it } from "vitest";
import type { DeviceInfo } from "../src/api";
import type { HassEntity } from "../src/ha-types";
import { deviceInfoRows, signalLevel } from "../src/views/device-info";

const device: DeviceInfo = { entry_id: "e", name: "Robot", model: "dreame.vacuum.p2259", firmware: "4.3.9_1453", entities: {} };
const vacuum = (attributes: Record<string, unknown>) => ({ entity_id: "vacuum.robot", state: "docked", attributes }) as unknown as HassEntity;

describe("deviceInfoRows", () => {
  it("lists model, firmware, network, signal, address, time zone and voice in this order", () => {
    const rows = deviceInfoRows(
      device,
      vacuum({ ap: { ssid: "Maison", bssid: "aa", ip: "192.168.1.20", rssi: -57 }, timezone: "Europe/Paris", voice_packet_id: "FR" }),
    );
    expect(rows).toEqual([
      { label: "info_model", value: "dreame.vacuum.p2259" },
      { label: "info_firmware", value: "4.3.9_1453" },
      { label: "info_wifi", value: "Maison" },
      { label: "info_signal", value: "-57 dBm", level: "good" },
      { label: "info_ip", value: "192.168.1.20" },
      { label: "info_timezone", value: "Europe/Paris" },
      { label: "info_voice", value: "FR" },
    ]);
  });

  it("leaves out what the robot does not report", () => {
    const rows = deviceInfoRows({ ...device, model: null, firmware: null }, vacuum({ ap: { ssid: " ", rssi: "x" } }));
    expect(rows).toEqual([]);
  });

  it("reads a signal given as text and never shows the bare build number as firmware", () => {
    // L'attribut firmware_version de l'aspirateur n'a que le numéro de build (« 1453 »).
    const rows = deviceInfoRows({ ...device, model: null, firmware: null }, vacuum({ firmware_version: "1453", ap: { rssi: "-71" } }));
    expect(rows).toEqual([{ label: "info_signal", value: "-71 dBm", level: "weak" }]);
  });

  it("works without the vacuum entity", () => {
    expect(deviceInfoRows(device).map((r) => r.label)).toEqual(["info_model", "info_firmware"]);
  });
});

describe("signalLevel", () => {
  it("uses the usual thresholds", () => {
    expect([-40, -50, -51, -60, -61, -70, -71].map(signalLevel)).toEqual(["excellent", "excellent", "good", "good", "fair", "fair", "weak"]);
  });
});
