// @vitest-environment happy-dom
// Image de fond enregistrée : opacité (en direct, enregistrée au relâchement), réglage (cadre,
// rotation, taille, ajustement) enregistré ou annulé, retrait confirmé ; échecs de l'envoi
// d'une image (illisible, trop lourde, refus de HA) dits clairement, image inutile supprimée.

import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

const prepared = vi.hoisted(() => ({ fail: undefined as unknown }));
vi.mock("../../src/views/background-image", async (original) => {
  const actual = await original<typeof import("../../src/views/background-image")>();
  return {
    ...actual,
    prepareImage: async () => {
      if (prepared.fail) throw prepared.fail;
      return { blob: new Blob(["x"]), width: 1000, height: 500, name: "plan.png" };
    },
  };
});

import { loadLanguage } from "../../src/i18n";
import type { Background } from "../../src/map/local-map";
import { MapModel, type RawMap } from "../../src/map/model";
import type { Shape } from "../../src/map/shapes";
import { ImageTooLarge, UnreadableImage } from "../../src/views/background-image";
import "../../src/views/background-editor";
import type { DcBackgroundEditor } from "../../src/views/background-editor";
import { settle } from "./helpers";
import { FR, buttonText, fakeHass, fr } from "./fake-hass";

const model = (floor: number) =>
  new MapModel(
    { size: [0, 0, 0, 0, 100, 100, 50, 0, [0, 0, 0, 0], null], data: { "1": [0, 0, 100] }, map_id: 17, saved_map_id: floor, segments: [] } as unknown as RawMap,
    {},
  );
const SAVED: Background = { image_id: "img", width: 1000, height: 500, x: 2500, y: 2500, scale: 5, angle: 0, opacity: 0.4 };

const mount = async (opts: { saved?: Background; ws?: Record<string, unknown>; upload?: () => Promise<Response> } = {}) => {
  const fake = fakeHass({ ws: opts.ws });
  (fake.hass as { fetchWithAuth?: unknown }).fetchWithAuth = opts.upload ?? (async () => new Response(JSON.stringify({ id: "nouvelle" }), { status: 200 }));
  const el = document.createElement("dc-background-editor") as DcBackgroundEditor;
  el.hass = fake.hass;
  el.device = { entry_id: "e1" } as DcBackgroundEditor["device"];
  el.model = model(3);
  el.floor = opts.saved ? { background: opts.saved } : {};
  const changes = vi.fn();
  el.addEventListener("background-change", changes);
  document.body.append(el);
  await settle(el);
  return { el, changes, ...fake };
};
const root = (el: DcBackgroundEditor) => el.shadowRoot!;
const message = (el: DcBackgroundEditor) => root(el).querySelector('[role="status"]');
const byLabel = (el: DcBackgroundEditor, label: string) => root(el).querySelector<HTMLElement>(`[aria-label="${label}"]`)!;
const saves = (callWS: ReturnType<typeof fakeHass>["callWS"]) =>
  callWS.mock.calls.map(([m]) => m).filter((m) => m.type === "dreame_control/local_map/background");
const slide = async (el: DcBackgroundEditor, label: string, value: string, type: "input" | "change") => {
  const input = byLabel(el, label) as HTMLInputElement;
  input.value = value;
  input.dispatchEvent(new Event(type));
  await settle(el);
};
const choose = async (el: DcBackgroundEditor) => {
  const input = root(el).querySelector<HTMLInputElement>("input[type=file]")!;
  Object.defineProperty(input, "files", { value: [new File(["x"], "plan.png", { type: "image/png" })], configurable: true });
  input.dispatchEvent(new Event("change"));
  await settle(el, 10);
};

beforeAll(() => loadLanguage(FR));
afterEach(() => {
  document.body.innerHTML = "";
  prepared.fail = undefined;
  vi.unstubAllGlobals();
});

describe("image de fond : sans image", () => {
  it("« Choisir une image » ; carte pas encore reçue : grisé", async () => {
    const { el } = await mount();
    expect(buttonText(root(el), fr("bg_choose"))!.disabled).toBe(false);
    expect(el.mapPart()).toEqual({ shapes: [] });
    el.model = undefined;
    await settle(el);
    expect(buttonText(root(el), fr("bg_choose"))!.disabled).toBe(true);
  });
});

describe("image de fond : opacité", () => {
  it("curseur : suit en direct sur la carte, enregistré au relâchement", async () => {
    const { el, changes, callWS } = await mount({ saved: SAVED });
    expect((byLabel(el, fr("bg_opacity")) as HTMLInputElement).value).toBe("40");
    await slide(el, fr("bg_opacity"), "70", "input");
    expect(el.mapPart().background!.opacity).toBe(0.7);
    expect(changes).toHaveBeenCalled();
    expect(saves(callWS)).toEqual([]);
    await slide(el, fr("bg_opacity"), "70", "change");
    expect(saves(callWS)).toEqual([{ type: "dreame_control/local_map/background", entry_id: "e1", floor: 3, background: { ...SAVED, opacity: 0.7 } }]);
    // Enregistrée : plus de brouillon, l'image enregistrée (relue par HA) sert.
    expect(el.mapPart().background).toBeUndefined();
  });

  it("enregistrement refusé : erreur affichée", async () => {
    const { el } = await mount({ saved: SAVED, ws: { "dreame_control/local_map/background": () => Promise.reject({ code: "offline", message: "x" }) } });
    await slide(el, fr("bg_opacity"), "70", "change");
    expect(message(el)!.textContent).toBe(fr("error_prefix", { error: fr("error_offline") }));
  });
});

describe("image de fond : réglage", () => {
  const adjust = async (el: DcBackgroundEditor) => {
    buttonText(root(el), fr("bg_adjust"))!.click();
    await settle(el);
  };

  it("« Régler » : cadre sur la carte, rien à enregistrer tant que rien ne change", async () => {
    const { el } = await mount({ saved: SAVED });
    await adjust(el);
    expect(el.mapPart().shapes).toHaveLength(1);
    expect(el.mapPart().shapes[0].style).toBe("background");
    // Même objet tant que le placement ne change pas (pas de redessin de la carte).
    expect(el.mapPart().shapes).toBe(el.mapPart().shapes);
    expect(el.isDirty()).toBe(false);
    expect(buttonText(root(el), fr("save"))!.disabled).toBe(true);
  });

  it("quarts de tour, rotation fine, taille, ajustement à la carte", async () => {
    const { el } = await mount({ saved: SAVED });
    await adjust(el);
    byLabel(el, fr("bg_rotate_left")).click();
    await settle(el);
    expect(el.mapPart().background!.angle).toBe(90);
    byLabel(el, fr("bg_rotate_right")).click();
    byLabel(el, fr("bg_rotate_right")).click();
    await settle(el);
    expect(el.mapPart().background!.angle).toBe(-90);
    await slide(el, fr("bg_rotation"), "-170.5", "input");
    expect(el.mapPart().background!.angle).toBe(-170.5);
    byLabel(el, fr("bg_larger")).click();
    await settle(el);
    expect(el.mapPart().background!.scale).toBe(5.1);
    byLabel(el, fr("bg_smaller")).click();
    await settle(el);
    expect(el.mapPart().background!.scale).toBe(5);
    buttonText(root(el), fr("bg_fit"))!.click();
    await settle(el);
    const fitted = el.mapPart().background!;
    // Ajustée : toute la carte (100 cases de 50 mm), sans rotation, opacité gardée — soit
    // exactement le placement enregistré ici : plus rien à enregistrer.
    expect([fitted.angle, fitted.opacity, fitted.scale]).toEqual([0, 0.4, 5]);
    expect(fitted).toEqual(SAVED);
    expect(el.isDirty()).toBe(false);
  });

  it("cadre déplacé sur la carte : position suivie ; hors réglage : ignoré", async () => {
    const { el } = await mount({ saved: SAVED });
    const frame = (dx: number): Shape => ({ id: "background", kind: "rect", style: "background", points: [dx, 0, dx + 5000, 2500] });
    el.onFrameChange(frame(1000));
    expect(el.mapPart().background).toBeUndefined();
    await adjust(el);
    el.onFrameChange(frame(1000));
    expect(el.mapPart().background).toMatchObject({ x: 3500, y: 1250, scale: 5 });
  });

  it("enregistré : placement envoyé, message, fin du réglage", async () => {
    const { el, callWS } = await mount({ saved: SAVED });
    await adjust(el);
    byLabel(el, fr("bg_rotate_left")).click();
    await settle(el);
    buttonText(root(el), fr("save"))!.click();
    await settle(el);
    expect(saves(callWS).map((m) => m.background)).toEqual([{ ...SAVED, angle: 90 }]);
    expect(message(el)!.textContent).toBe(fr("bg_saved"));
    expect(el.isDirty()).toBe(false);
    expect(el.mapPart()).toEqual({ shapes: [] });
  });

  it("enregistrement refusé : erreur, le réglage reste (rien de perdu)", async () => {
    const { el } = await mount({ saved: SAVED, ws: { "dreame_control/local_map/background": () => Promise.reject({ message: "refusé" }) } });
    await adjust(el);
    byLabel(el, fr("bg_rotate_left")).click();
    await settle(el);
    buttonText(root(el), fr("save"))!.click();
    await settle(el);
    expect(message(el)!.textContent).toBe(fr("error_prefix", { error: "refusé" }));
    expect(el.isDirty()).toBe(true);
  });

  it("annulé : réglage abandonné, image enregistrée affichée", async () => {
    const { el } = await mount({ saved: SAVED });
    await adjust(el);
    byLabel(el, fr("bg_rotate_left")).click();
    await settle(el);
    byLabel(el, fr("cancel")).click();
    await settle(el);
    expect(el.isDirty()).toBe(false);
    expect(el.mapPart()).toEqual({ shapes: [] });
    expect(buttonText(root(el), fr("bg_adjust"))).toBeDefined();
  });

  it("autre étage affiché pendant un réglage modifié : abandonné, et dit", async () => {
    const { el } = await mount({ saved: SAVED });
    await adjust(el);
    byLabel(el, fr("bg_rotate_left")).click();
    await settle(el);
    el.model = model(4);
    await settle(el);
    expect(el.isDirty()).toBe(false);
    expect(message(el)!.textContent).toBe(fr("edit_map_changed"));
  });

  it("nouvelle image choisie pendant un réglage modifié : confirmation ; refusée → rien envoyé", async () => {
    const confirm = vi.fn(() => false);
    vi.stubGlobal("confirm", confirm);
    const upload = vi.fn(async () => new Response(JSON.stringify({ id: "x" })));
    const { el } = await mount({ saved: SAVED, upload });
    await adjust(el);
    byLabel(el, fr("bg_rotate_left")).click();
    await settle(el);
    await choose(el);
    expect(confirm).toHaveBeenCalledWith(fr("bg_discard_confirm"));
    expect(upload).not.toHaveBeenCalled();
    expect(el.isDirty()).toBe(true);
  });
});

describe("image de fond : retrait", () => {
  it("confirmation refusée : rien ; acceptée : retirée de l'étage", async () => {
    const confirm = vi.fn(() => false);
    vi.stubGlobal("confirm", confirm);
    const { el, callWS } = await mount({ saved: SAVED });
    byLabel(el, fr("bg_remove")).click();
    await settle(el);
    expect(confirm).toHaveBeenCalledWith(fr("bg_remove_confirm"));
    expect(saves(callWS)).toEqual([]);
    confirm.mockReturnValue(true);
    byLabel(el, fr("bg_remove")).click();
    await settle(el);
    expect(saves(callWS).map((m) => m.background)).toEqual([null]);
  });
});

describe("image de fond : échecs de l'envoi", () => {
  it("image illisible : message dédié, rien envoyé", async () => {
    prepared.fail = new UnreadableImage("plan.png");
    const upload = vi.fn();
    const { el } = await mount({ upload });
    await choose(el);
    expect(message(el)!.textContent).toBe(fr("bg_unreadable"));
    expect(upload).not.toHaveBeenCalled();
  });

  it("trop lourde (même réduite, ou refusée par HA) : message dédié", async () => {
    prepared.fail = new ImageTooLarge();
    const { el } = await mount();
    await choose(el);
    expect(message(el)!.textContent).toBe(fr("bg_too_large"));
    prepared.fail = undefined;
    const { el: refused } = await mount({ upload: async () => new Response("", { status: 413 }) });
    await choose(refused);
    expect(message(refused)!.textContent).toBe(fr("bg_too_large"));
  });

  it("envoyée mais pas enregistrée : erreur, image supprimée de HA", async () => {
    const { el, callWS } = await mount({ ws: { "dreame_control/local_map/background": () => Promise.reject({ code: "offline", message: "x" }) } });
    await choose(el);
    expect(message(el)!.textContent).toBe(fr("error_prefix", { error: fr("error_offline") }));
    expect(callWS).toHaveBeenCalledWith({ type: "image/delete", image_id: "nouvelle" });
  });

  it("ajoutée : message, réglage ouvert sur l'image posée sur toute la carte", async () => {
    const { el } = await mount();
    await choose(el);
    expect(message(el)!.textContent).toBe(fr("bg_added"));
    expect(el.mapPart().background).toMatchObject({ image_id: "nouvelle", width: 1000, height: 500, angle: 0 });
    expect(el.mapPart().shapes).toHaveLength(1);
  });
});
