// @vitest-environment happy-dom
// Image de fond : envoi puis enregistrement sur le bon étage ; image supprimée si elle ne sert pas.

import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { MapModel, type RawMap } from "../../src/map/model";
import type { HomeAssistant } from "../../src/ha-types";
import type { DcBackgroundEditor } from "../../src/views/background-editor";

vi.mock("../../src/views/background-image", async (original) => ({
  ...(await original<typeof import("../../src/views/background-image")>()),
  prepareImage: async () => ({ blob: new Blob(["x"]), width: 1000, height: 500, name: "plan.png" }),
}));

const model = (floor: number) =>
  new MapModel(
    { size: [0, 0, 0, 0, 100, 100, 50, 0, [0, 0, 0, 0], null], data: { "1": [0, 0, 100] }, map_id: 17, saved_map_id: floor, segments: [] } as unknown as RawMap,
    {},
  );

const setup = async (duringUpload?: (el: DcBackgroundEditor) => Promise<void>, duringSave?: (el: DcBackgroundEditor) => Promise<void>) => {
  const sent: Record<string, unknown>[] = [];
  const el = document.createElement("dc-background-editor") as DcBackgroundEditor;
  el.hass = {
    language: "fr",
    states: {},
    callWS: async (msg: Record<string, unknown>) => {
      sent.push(msg);
      if (msg.type === "dreame_control/local_map/background") await duringSave?.(el);
      return null;
    },
    fetchWithAuth: async () => {
      await duringUpload?.(el);
      return new Response(JSON.stringify({ id: "f".repeat(32) }), { status: 200 });
    },
  } as unknown as HomeAssistant;
  el.device = { entry_id: "e" } as DcBackgroundEditor["device"];
  el.model = model(3);
  document.body.append(el);
  await el.updateComplete;
  const input = el.shadowRoot!.querySelector<HTMLInputElement>("input[type=file]")!;
  Object.defineProperty(input, "files", { value: [new File(["x"], "plan.png", { type: "image/png" })], configurable: true });
  return { el, sent, input };
};

beforeAll(async () => {
  await import("../../src/views/background-editor");
});
afterEach(() => {
  document.body.innerHTML = "";
});

describe("image de fond (DOM)", () => {
  it("image choisie : envoyée puis posée sur l'étage affiché", async () => {
    const { el, sent, input } = await setup();
    input.dispatchEvent(new Event("change"));
    await vi.waitFor(() => expect(sent).toHaveLength(1));
    expect(sent[0]).toMatchObject({ type: "dreame_control/local_map/background", floor: 3, background: { image_id: "f".repeat(32), width: 1000, height: 500 } });
    expect(el.mapPart().shapes).toHaveLength(1);
  });

  it("étage changé pendant l'enregistrement : pas de réglage de cette image sur l'autre étage", async () => {
    const { el, sent, input } = await setup(undefined, async (view) => {
      view.model = model(4);
      await view.updateComplete;
    });
    input.dispatchEvent(new Event("change"));
    await vi.waitFor(() => expect(sent).toHaveLength(1));
    await new Promise((r) => setTimeout(r, 0));
    expect(sent[0]).toMatchObject({ floor: 3 });
    expect(el.mapPart().shapes).toHaveLength(0);
    expect(el.isDirty()).toBe(false);
  });

  it("nom de l'image envoyée : préfixe de Dreame Control (seules ces images sont supprimables)", async () => {
    const append = vi.spyOn(FormData.prototype, "append");
    const { input, sent } = await setup();
    input.dispatchEvent(new Event("change"));
    await vi.waitFor(() => expect(sent).toHaveLength(1));
    expect(append).toHaveBeenCalledWith("file", expect.anything(), "dreame_control_plan.png");
    append.mockRestore();
  });

  it("étage changé pendant l'envoi : rien n'est posé sur l'autre étage, l'image est supprimée", async () => {
    const { sent, input } = await setup(async (el) => {
      el.model = model(4);
      await el.updateComplete;
    });
    input.dispatchEvent(new Event("change"));
    await vi.waitFor(() => expect(sent).toHaveLength(1));
    expect(sent[0]).toEqual({ type: "image/delete", image_id: "f".repeat(32) });
  });
});
