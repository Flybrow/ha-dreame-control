// @vitest-environment happy-dom
// Éditeurs visuels des cartes Lovelace : valeurs par défaut affichées, choix du robot proposé
// avec plusieurs robots, configuration nettoyée (YAML propre) avant envoi.

import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { loadLanguage } from "../../src/i18n";
import type { HomeAssistant } from "../../src/ha-types";
import "../../src/card/card-editor";
import "../../src/card/tile-card-editor";
import * as api from "../../src/api";

type Editor = HTMLElement & { hass?: unknown; setConfig(c: object): void; updateComplete: Promise<boolean>; shadowRoot: ShadowRoot };
type Form = HTMLElement & { data: Record<string, unknown>; schema: Array<{ name: string }>; computeLabel(f: { name: string }): string; computeHelper(f: { name: string }): string | undefined };

const hass = { language: "fr", locale: { language: "fr" }, states: {} } as unknown as HomeAssistant;

const mount = async (tag: string, config: object, robots = 2) => {
  vi.spyOn(api, "loadDevices").mockResolvedValue(
    Array.from({ length: robots }, (_, i) => ({ entry_id: `e${i}`, name: `Robot ${i}`, entities: {} })) as never,
  );
  const el = document.createElement(tag) as Editor;
  el.hass = hass;
  el.setConfig(config);
  document.body.append(el);
  await vi.waitFor(async () => {
    await el.updateComplete;
    expect(el.shadowRoot.querySelector("ha-form")).not.toBeNull();
  });
  await new Promise((r) => setTimeout(r, 0));
  await el.updateComplete;
  const form = el.shadowRoot.querySelector("ha-form") as Form;
  const sent: object[] = [];
  el.addEventListener("config-changed", (e) => sent.push((e as CustomEvent).detail.config));
  const change = (value: object) => form.dispatchEvent(new CustomEvent("value-changed", { detail: { value } }));
  return { el, form, sent, change };
};

beforeAll(() => loadLanguage(hass));
afterEach(() => {
  document.body.innerHTML = "";
  vi.restoreAllMocks();
});

describe("éditeur de la carte complète", () => {
  it("défauts, champs selon la variante, configuration nettoyée", async () => {
    const { form, sent, change } = await mount("dreame-control-card-editor", { type: "custom:dreame-control-card" });
    expect(form.data).toMatchObject({ variant: "full", selector: true });
    expect(form.schema.map((f) => f.name)).toEqual(["entry_id", "selector", "variant", "tabs", "height"]);
    expect(form.computeLabel({ name: "entry_id" })).toBe("Robot");
    expect(form.computeHelper({ name: "selector" })).toBeTruthy();
    change({ type: "custom:dreame-control-card", entry_id: "", selector: true, variant: "map", tabs: ["clean"], height: "" });
    expect(sent).toEqual([{ type: "custom:dreame-control-card", variant: "map" }]);
    change({ type: "custom:dreame-control-card", entry_id: "e1", selector: false, variant: "full", tabs: [], height: "500px" });
    expect(sent[1]).toEqual({ type: "custom:dreame-control-card", entry_id: "e1", selector: false, variant: "full", height: "500px" });
  });

  it("un seul robot : pas de choix du robot", async () => {
    const { form } = await mount("dreame-control-card-editor", { type: "custom:dreame-control-card", variant: "compact" }, 1);
    expect(form.schema.map((f) => f.name)).toEqual(["variant", "height"]);
  });
});

describe("éditeur de la tuile", () => {
  it("défauts, champs, configuration nettoyée", async () => {
    const { form, sent, change } = await mount("dreame-control-tile-card-editor", { type: "custom:dreame-control-tile-card" });
    expect(form.data).toMatchObject({ buttons: ["start_pause", "stop", "dock", "locate"], selector: true });
    expect(form.schema.map((f) => f.name)).toEqual(["entry_id", "selector", "name", "buttons"]);
    expect(form.computeHelper?.({ name: "selector" })).toBeUndefined();
    change({ type: "custom:dreame-control-tile-card", entry_id: "", name: "", selector: true, buttons: ["stop"] });
    expect(sent).toEqual([{ type: "custom:dreame-control-tile-card", buttons: ["stop"] }]);
  });
});
