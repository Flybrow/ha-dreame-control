// @vitest-environment happy-dom
// Éditeur de la tuile : libellés des champs traduits, nom gardé quand il est rempli,
// boutons proposés avec leurs libellés traduits.

import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { loadLanguage } from "../../src/i18n";
import type { HomeAssistant } from "../../src/ha-types";
import "../../src/card/tile-card-editor";
import * as api from "../../src/api";
import { fr } from "./fake-hass";

type Editor = HTMLElement & { hass?: unknown; setConfig(c: object): void; updateComplete: Promise<boolean>; shadowRoot: ShadowRoot };
type Field = { name: string; selector: { select?: { options: Array<{ value: string; label: string }> } } };
type Form = HTMLElement & { schema: Field[]; computeLabel(f: { name: string }): string };

const hass = { language: "fr", locale: { language: "fr" }, states: {} } as unknown as HomeAssistant;

const mount = async () => {
  vi.spyOn(api, "loadDevices").mockResolvedValue([{ entry_id: "e0", name: "Robot", entities: {} }] as never);
  const el = document.createElement("dreame-control-tile-card-editor") as Editor;
  el.hass = hass;
  el.setConfig({ type: "custom:dreame-control-tile-card" });
  document.body.append(el);
  await vi.waitFor(async () => {
    await el.updateComplete;
    expect(el.shadowRoot.querySelector("ha-form")).not.toBeNull();
  });
  const form = el.shadowRoot.querySelector("ha-form") as Form;
  const sent: object[] = [];
  el.addEventListener("config-changed", (e) => sent.push((e as CustomEvent).detail.config));
  const change = (value: object) => form.dispatchEvent(new CustomEvent("value-changed", { detail: { value } }));
  return { form, sent, change };
};

beforeAll(() => loadLanguage(hass));
afterEach(() => {
  document.body.innerHTML = "";
  vi.restoreAllMocks();
});

describe("éditeur de la tuile : libellés et nom", () => {
  it("libellés traduits des champs « nom » et « boutons » ; champ inconnu : son nom", async () => {
    const { form } = await mount();
    expect(form.computeLabel({ name: "name" })).toBe(fr("editor_name"));
    expect(form.computeLabel({ name: "buttons" })).toBe(fr("editor_buttons"));
    expect(form.computeLabel({ name: "autre" })).toBe("autre");
  });

  it("boutons proposés avec leurs libellés traduits", async () => {
    const { form } = await mount();
    const buttons = form.schema.find((f) => f.name === "buttons")!;
    expect(buttons.selector.select!.options).toEqual([
      { value: "start_pause", label: fr("start") },
      { value: "stop", label: fr("stop") },
      { value: "dock", label: fr("dock") },
      { value: "locate", label: fr("locate_sound") },
    ]);
  });

  it("nom rempli : gardé dans la configuration envoyée", async () => {
    const { sent, change } = await mount();
    change({ type: "custom:dreame-control-tile-card", name: "Salon", buttons: ["dock"] });
    expect(sent).toEqual([{ type: "custom:dreame-control-tile-card", name: "Salon", buttons: ["dock"] }]);
  });
});
