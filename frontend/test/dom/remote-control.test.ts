// @vitest-environment happy-dom
// Télécommande : une direction maintenue répète l'ordre de déplacement ; au relâchement, à la
// perte du focus, au retrait de l'élément ou au premier échec, la répétition s'arrête.

import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { loadLanguage } from "../../src/i18n";
import "../../src/views/remote-control";
import type { HomeAssistant } from "../../src/ha-types";

type Remote = HTMLElement & { updateComplete: Promise<boolean> };
type Call = [string, string, Record<string, unknown>];

const mount = async (callService: (...args: unknown[]) => Promise<unknown>) => {
  const hass = { language: "fr", locale: { language: "fr" }, states: {}, callService } as unknown as HomeAssistant;
  const el = document.createElement("dc-remote") as Remote;
  Object.assign(el, { hass, entityId: "vacuum.robot" });
  document.body.append(el);
  await el.updateComplete;
  return el;
};
const pad = (el: Remote) => el.shadowRoot!.querySelector<HTMLElement>(".pad")!;
/** Pavé de 180 × 180 px en (0, 0) ; la capture du pointeur n'existe pas dans happy-dom. */
const fakePad = (el: Remote) => {
  const p = pad(el);
  p.setPointerCapture = () => undefined;
  p.getBoundingClientRect = () => ({ left: 0, top: 0, width: 180, height: 180, right: 180, bottom: 180, x: 0, y: 0, toJSON: () => ({}) });
  return p;
};
const pointer = (type: string, clientX: number, clientY: number) => {
  const ev = new PointerEvent(type, { pointerId: 1, isPrimary: true, clientX, clientY, bubbles: true });
  // Doigt principal forcé (happy-dom ne le garantit pas).
  Object.defineProperty(ev, "isPrimary", { value: true });
  return ev;
};
const press = (el: Remote, key = "ArrowUp") => pad(el).dispatchEvent(new KeyboardEvent("keydown", { key, code: key, bubbles: true }));
/** Ordres de déplacement envoyés (hors arrêt : vitesse et rotation nulles). */
const moves = (fn: { mock: { calls: unknown[][] } }) =>
  (fn.mock.calls as Call[]).filter(([, , data]) => data.velocity !== 0 || data.rotation !== 0);
const stops = (fn: { mock: { calls: unknown[][] } }) =>
  (fn.mock.calls as Call[]).filter(([, , data]) => data.velocity === 0 && data.rotation === 0);

beforeAll(() => loadLanguage({ language: "fr", locale: { language: "fr" } } as unknown as HomeAssistant));
beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
  document.body.innerHTML = "";
});

describe("télécommande : répétition des ordres", () => {
  it("flèche haut maintenue : avance répétée toutes les 400 ms ; relâchée : un arrêt, puis plus rien", async () => {
    const callService = vi.fn(async () => undefined);
    const el = await mount(callService);
    press(el);
    await vi.advanceTimersByTimeAsync(0);
    expect(moves(callService)).toHaveLength(1);
    const [domain, service, data] = callService.mock.calls[0] as unknown as Call;
    expect(domain).toBe("dreame_control");
    expect(service).toBe("vacuum_remote_control_move_step");
    expect(data.entity_id).toBe("vacuum.robot");
    expect(data.velocity).toBe(300);
    expect(Math.abs(data.rotation as number)).toBe(0);
    await vi.advanceTimersByTimeAsync(1200);
    expect(moves(callService)).toHaveLength(4);
    pad(el).dispatchEvent(new KeyboardEvent("keyup", { key: "ArrowUp", code: "ArrowUp", bubbles: true }));
    await vi.advanceTimersByTimeAsync(0);
    expect(stops(callService)).toHaveLength(1);
    const total = callService.mock.calls.length;
    await vi.advanceTimersByTimeAsync(2000);
    expect(callService.mock.calls.length).toBe(total);
  });

  // Ancien bogue : la position du doigt posé était ignorée (calculée avant l'activation) ; le
  // robot recevait « vitesse 0, rotation 0 » tant que le doigt ne glissait pas.
  it("doigt posé au-dessus du centre, sans glisser : le premier ordre fait avancer", async () => {
    const callService = vi.fn(async () => undefined);
    const el = await mount(callService);
    const p = fakePad(el);
    p.dispatchEvent(pointer("pointerdown", 90, 20));
    await vi.advanceTimersByTimeAsync(0);
    expect(callService).toHaveBeenCalledTimes(1);
    expect((callService.mock.calls[0] as unknown as Call)[2].velocity).toBe(300);
  });

  it("doigt posé puis glissé vers le haut : avance répétée ; pointerup : un arrêt, puis plus rien", async () => {
    const callService = vi.fn(async () => undefined);
    const el = await mount(callService);
    const p = fakePad(el);
    p.dispatchEvent(pointer("pointerdown", 90, 20));
    p.dispatchEvent(pointer("pointermove", 90, 20));
    await vi.advanceTimersByTimeAsync(800);
    // Trois ordres de déplacement : au contact (le doigt est déjà au-dessus du centre), puis à
    // 400 ms et 800 ms.
    expect(moves(callService)).toHaveLength(3);
    expect(moves(callService).every(([, service, data]) => service === "vacuum_remote_control_move_step" && data.velocity === 300)).toBe(true);
    const before = callService.mock.calls.length;
    p.dispatchEvent(pointer("pointerup", 90, 20));
    await vi.advanceTimersByTimeAsync(0);
    // Un seul ordre de plus : l'arrêt.
    expect(callService.mock.calls.length).toBe(before + 1);
    const last = callService.mock.calls[callService.mock.calls.length - 1] as unknown as Call;
    expect([last[2].velocity, last[2].rotation].map((v) => Math.abs(v as number))).toEqual([0, 0]);
    await vi.advanceTimersByTimeAsync(2000);
    expect(callService.mock.calls.length).toBe(before + 1);
  });

  it("perte du focus pendant l'appui : arrêt, plus aucun ordre", async () => {
    const callService = vi.fn(async () => undefined);
    const el = await mount(callService);
    press(el);
    await vi.advanceTimersByTimeAsync(400);
    expect(moves(callService)).toHaveLength(2);
    pad(el).dispatchEvent(new FocusEvent("blur"));
    await vi.advanceTimersByTimeAsync(0);
    expect(stops(callService)).toHaveLength(1);
    const total = callService.mock.calls.length;
    await vi.advanceTimersByTimeAsync(2000);
    expect(callService.mock.calls.length).toBe(total);
  });

  it("élément retiré de la page pendant l'appui : arrêt envoyé, plus aucun ordre", async () => {
    const callService = vi.fn(async () => undefined);
    const el = await mount(callService);
    press(el);
    await vi.advanceTimersByTimeAsync(400);
    expect(moves(callService)).toHaveLength(2);
    el.remove();
    await vi.advanceTimersByTimeAsync(0);
    expect(stops(callService)).toHaveLength(1);
    const total = callService.mock.calls.length;
    await vi.advanceTimersByTimeAsync(2000);
    expect(callService.mock.calls.length).toBe(total);
  });

  it("échec d'un ordre : répétition arrêtée et erreur affichée", async () => {
    const callService = vi.fn(async () => Promise.reject({ message: "robot injoignable" }));
    const el = await mount(callService);
    press(el);
    await vi.advanceTimersByTimeAsync(0);
    expect(moves(callService)).toHaveLength(1);
    const total = callService.mock.calls.length;
    await vi.advanceTimersByTimeAsync(2000);
    // Seul l'arrêt (s'il est envoyé) s'ajoute : aucun nouveau déplacement.
    expect(moves(callService)).toHaveLength(1);
    expect(callService.mock.calls.length).toBeLessThanOrEqual(total + 1);
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector(".error")!.textContent).toContain("robot injoignable");
  });
});
