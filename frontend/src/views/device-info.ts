// Fiche « Appareil » de l'onglet Réglages : modèle, micrologiciel, réseau Wi-Fi, signal,
// adresse IP, fuseau horaire et langue de la voix, en lecture seule. Données de
// l'intégration (appareil HA et attributs de l'aspirateur) : rien n'est demandé au robot.

import { html, nothing } from "lit";
import type { DeviceInfo } from "../api";
import type { HassEntity } from "../ha-types";
import type { StringKey } from "../i18n";

export type SignalLevel = "excellent" | "good" | "fair" | "weak";

export interface InfoRow {
  label: StringKey;
  value: string;
  /** Qualité du signal Wi-Fi (ligne du signal seulement). */
  level?: SignalLevel;
}

/** Qualité d'un signal Wi-Fi d'après sa puissance en dBm (seuils usuels). */
export const signalLevel = (rssi: number): SignalLevel =>
  rssi >= -50 ? "excellent" : rssi >= -60 ? "good" : rssi >= -70 ? "fair" : "weak";

const text = (value: unknown): string | undefined => {
  if (typeof value === "number" && Number.isFinite(value)) return String(value);
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
};

/** Lignes de la fiche, dans l'ordre d'affichage ; une donnée absente est omise. */
export function deviceInfoRows(device: DeviceInfo, vacuum?: HassEntity): InfoRow[] {
  const attrs = vacuum?.attributes ?? {};
  const ap = (attrs.ap && typeof attrs.ap === "object" ? attrs.ap : {}) as Record<string, unknown>;
  const rows: InfoRow[] = [];
  const add = (label: StringKey, value: unknown) => {
    const v = text(value);
    if (v) rows.push({ label, value: v });
  };
  add("info_model", device.model);
  // Version complète de l'appareil (l'attribut firmware_version n'a que le numéro de build).
  add("info_firmware", device.firmware);
  add("info_wifi", ap.ssid);
  const rssi = typeof ap.rssi === "number" ? ap.rssi : Number.parseInt(String(ap.rssi ?? ""), 10);
  if (Number.isFinite(rssi) && rssi < 0) rows.push({ label: "info_signal", value: `${rssi} dBm`, level: signalLevel(rssi) });
  add("info_ip", ap.ip);
  add("info_timezone", attrs.timezone);
  add("info_voice", attrs.voice_packet_id);
  return rows;
}

const LEVEL_LABEL: Record<SignalLevel, StringKey> = {
  excellent: "signal_excellent",
  good: "signal_good",
  fair: "signal_fair",
  weak: "signal_weak",
};

export const renderDeviceInfo = (device: DeviceInfo, vacuum: HassEntity | undefined, t: (key: StringKey) => string) => {
  const rows = deviceInfoRows(device, vacuum);
  if (!rows.length) return nothing;
  return html`<div class="block">
    <h3 class="block-title">${t("device_info_title")}</h3>
    <div class="list">
      ${rows.map(
        (r) => html`<div class="item">
          <div class="grow title">${t(r.label)}</div>
          <div class="sub">${r.value}${r.level ? ` · ${t(LEVEL_LABEL[r.level])}` : ""}</div>
        </div>`,
      )}
    </div>
  </div>`;
};
