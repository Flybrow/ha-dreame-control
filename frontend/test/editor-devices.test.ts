// Éditeur de carte ouvert pendant que HA ne répond pas : la liste des robots doit
// finir par arriver (avant, un premier échec laissait le choix du robot vide pour toujours).

import { describe, expect, it, vi } from "vitest";

const calls: Array<(list: unknown[] | undefined) => void> = [];
vi.mock("../src/api", () => ({
  loadDevices: () => new Promise((resolve) => calls.push(resolve)),
}));

const { EditorDevices } = await import("../src/card/editor-devices");

const hass = {} as never;
const flush = () => new Promise((r) => setTimeout(r, 0));

describe("EditorDevices", () => {
  it("chargé une seule fois, puis affiché", async () => {
    calls.length = 0;
    let updates = 0;
    const list = new EditorDevices({ isConnected: true, requestUpdate: () => updates++ });
    list.ensure(undefined);
    expect(calls.length).toBe(0);
    list.ensure(hass);
    list.ensure(hass);
    expect(calls.length).toBe(1);
    calls[0]([{ entry_id: "a", name: "Robot" }]);
    await flush();
    expect(list.devices).toEqual([{ entry_id: "a", name: "Robot" }]);
    expect(updates).toBe(1);
    list.ensure(hass);
    expect(calls.length).toBe(1);
  });

  it("chargement abandonné : redemandé à la mise à jour suivante", async () => {
    calls.length = 0;
    const list = new EditorDevices({ isConnected: true, requestUpdate: () => undefined });
    list.ensure(hass);
    calls[0](undefined);
    await flush();
    expect(list.devices).toEqual([]);
    list.ensure(hass);
    expect(calls.length).toBe(2);
    calls[1]([{ entry_id: "b", name: "R2" }]);
    await flush();
    expect(list.devices).toHaveLength(1);
  });
});
