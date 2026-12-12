// @vitest-environment happy-dom
// Panneau latéral <dreame-control-panel> : chargement, aucun robot, robot mémorisé, choix
// d'un autre robot (modifications non enregistrées confirmées). La console est factice.

import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

const stub = vi.hoisted(() => ({ leave: true }));
vi.mock("../../src/update-check", () => ({ watchUpdates: () => undefined }));
vi.mock("../../src/views/console-view", () => {
  class StubConsole extends HTMLElement {
    confirmLeave(): boolean {
      return stub.leave;
    }
  }
  customElements.define("dc-console-view", StubConsole);
  return {};
});

import type { DreameControlPanel } from "../../src/panel/panel";
import "../../src/panel/panel";
import { loadLanguage } from "../../src/i18n";
import { settle } from "./helpers";
import { FR, entity, fakeDevice, fakeHass, fr } from "./fake-hass";

const KEY = "dreame_control.panel.device";
const robot = (entry_id: string, name: string) => fakeDevice({ vacuum: { vacuum: `vacuum.${entry_id}` } }, { entry_id, name });
const TWO = [robot("r1", "Salon"), robot("r2", "Étage")];

const mount = async (devices: unknown = TWO) => {
  const fake = fakeHass({ states: [entity("vacuum.r1", "docked"), entity("vacuum.r2", "docked")], ws: { "dreame_control/devices": devices } });
  const panel = document.createElement("dreame-control-panel") as DreameControlPanel;
  panel.hass = fake.hass;
  document.body.append(panel);
  await settle(panel);
  return { panel, ...fake };
};
const root = (panel: DreameControlPanel) => panel.shadowRoot!;
const shown = (panel: DreameControlPanel) => (root(panel).querySelector("dc-console-view") as (HTMLElement & { device: { entry_id: string } }) | null)?.device.entry_id;
const title = (panel: DreameControlPanel) => root(panel).querySelector(".title")!.textContent;
const choose = async (panel: DreameControlPanel, entry: string) => {
  const select = root(panel).querySelector("select")!;
  select.value = entry;
  select.dispatchEvent(new Event("change"));
  await settle(panel);
  return select;
};

beforeAll(() => loadLanguage(FR));
afterEach(() => {
  document.body.innerHTML = "";
  localStorage.clear();
  stub.leave = true;
});

describe("panneau", () => {
  it("liste des robots pas encore reçue : titre par défaut et squelette", async () => {
    const { panel } = await mount(() => new Promise(() => undefined));
    expect(title(panel)).toBe(fr("title"));
    expect(root(panel).querySelector('.content [role="status"]')!.getAttribute("aria-label")).toBe(fr("loading"));
    expect(shown(panel)).toBeUndefined();
  });

  it("aucun robot : message", async () => {
    const { panel } = await mount([]);
    expect(root(panel).querySelector(".message")!.textContent).toBe(fr("no_device"));
    expect(root(panel).querySelector("select")).toBeNull();
  });

  it("un seul robot : affiché, son nom en titre, pas de liste de choix", async () => {
    const { panel } = await mount([robot("r1", "Salon")]);
    expect(shown(panel)).toBe("r1");
    expect(title(panel)).toBe("Salon");
    expect(root(panel).querySelector("select")).toBeNull();
  });

  it("plusieurs robots : le premier par défaut, le robot mémorisé sinon", async () => {
    const { panel } = await mount();
    expect(shown(panel)).toBe("r1");
    document.body.innerHTML = "";
    localStorage.setItem(KEY, "r2");
    const { panel: again } = await mount();
    expect(shown(again)).toBe("r2");
    expect(title(again)).toBe("Étage");
    expect([...root(again).querySelectorAll("option")].map((o) => o.hasAttribute("selected"))).toEqual([false, true]);
  });

  it("robot mémorisé supprimé depuis : le premier", async () => {
    localStorage.setItem(KEY, "ancien");
    const { panel } = await mount();
    expect(shown(panel)).toBe("r1");
  });

  it("choix d'un autre robot : affiché et mémorisé", async () => {
    const { panel } = await mount();
    await choose(panel, "r2");
    expect(shown(panel)).toBe("r2");
    expect(localStorage.getItem(KEY)).toBe("r2");
  });

  it("modifications non enregistrées et refus : la liste revient sur le robot affiché", async () => {
    const { panel } = await mount();
    stub.leave = false;
    const select = await choose(panel, "r2");
    expect(shown(panel)).toBe("r1");
    expect(select.value).toBe("r1");
    expect(localStorage.getItem(KEY)).toBeNull();
  });

  it("étroit : attribut reflété pour la mise en page", async () => {
    const { panel } = await mount();
    panel.narrow = true;
    await settle(panel);
    expect(panel.hasAttribute("narrow")).toBe(true);
  });
});
