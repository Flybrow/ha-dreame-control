// Une demande de rechargement reçue pendant un chargement n'est pas perdue.

import { describe, expect, it, vi } from "vitest";

const calls: Array<(list: unknown[]) => void> = [];
vi.mock("../src/api", () => ({
  DEVICES_CHANGED: "dc-devices-changed",
  devicesStale: () => false,
  loadDevices: () => new Promise((resolve) => calls.push(resolve)),
}));
vi.mock("../src/update-check", () => ({ watchUpdates: () => undefined }));

const { DevicesController } = await import("../src/devices-controller");

const host = () => {
  const listeners = new Map<string, () => void>();
  return {
    hass: { connection: { addEventListener: () => undefined, removeEventListener: () => undefined } },
    isConnected: true,
    addController: () => undefined,
    requestUpdate: () => undefined,
    addEventListener: (type: string, fn: () => void) => listeners.set(type, fn),
    removeEventListener: () => undefined,
    fire: (type: string) => listeners.get(type)?.(),
  };
};

describe("DevicesController", () => {
  it("demande explicite pendant un chargement : la liste est relue ensuite", async () => {
    const h = host();
    const ctrl = new DevicesController(h as never);
    ctrl.hostConnected();
    ctrl.hostUpdate(); // premier chargement
    expect(calls).toHaveLength(1);
    h.fire("dc-devices-changed"); // la bascule a renommé les entités pendant ce chargement
    expect(calls).toHaveLength(1);
    calls[0](["ancienne liste"]);
    await vi.waitFor(() => expect(calls).toHaveLength(2));
    calls[1](["nouvelle liste"]);
    await vi.waitFor(() => expect(ctrl.devices).toEqual(["nouvelle liste"]));
  });
});
