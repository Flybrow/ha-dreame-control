// @vitest-environment happy-dom
// Vue réelle (happy-dom) : abonnement à la carte en direct (erreur, nouvel essai espacé, carte
// gardée mais signalée non actualisée, rechargement de l'intégration, reconnexion, pause d'un
// onglet caché, autre robot) et menu d'appui long (actions envoyées, confirmation, clavier).

import { html } from "lit";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { loadLanguage } from "../../src/i18n";
import type { HomeAssistant } from "../../src/ha-types";
import { ViewBase } from "../../src/views/view-base";
import { mapLayerStyles } from "../../src/views/map-layer-styles";
import type { Section } from "../../src/views/sections";

class FeedView extends ViewBase {
  static styles = [mapLayerStyles];
  render() {
    return html`<div class="map">${this._renderMapLayer(false)}</div>`;
  }
}
customElements.define("dc-feed-test-view", FeedView);

/** Onglets limités (« sélectionner » / « réglages » du menu d'appui long). */
class TabsView extends FeedView {}
customElements.define("dc-feed-tabs-view", TabsView);

const RAW = {
  size: [0, 0, 0, 0, 100, 100, 50, 0, [0, 0, 0, 0], null],
  data: { "1": [0, 0, 100] },
  map_id: 3,
  segments: [[1, 0, 0, 0, null, 0, 1, [], 0, null, true]],
};
const EVENT = { map: RAW, names: { "1": "Salon" } };

type Callback = (ev: unknown) => void;
interface Sub {
  type: string;
  entry: string;
  cb: Callback;
  unsub: ReturnType<typeof vi.fn>;
}

/** Faux HA : chaque abonnement est noté ; `fail` fait échouer les abonnements à la carte. */
const fakeHass = (opts: { fail?: () => boolean; state?: string; admin?: boolean } = {}) => {
  const subs: Sub[] = [];
  const listeners = new Map<string, () => void>();
  const callService = vi.fn(async () => undefined);
  const hass = {
    language: "fr",
    locale: { language: "fr" },
    user: { is_admin: opts.admin ?? true },
    states: { "vacuum.robot": { entity_id: "vacuum.robot", state: opts.state ?? "docked", attributes: {} } },
    themes: { darkMode: false },
    connection: {
      subscribeMessage: (cb: Callback, msg: { type: string; entry_id: string }) => {
        const unsub = vi.fn(async () => undefined);
        subs.push({ type: msg.type, entry: msg.entry_id, cb, unsub });
        if (msg.type === "dreame_control/map/subscribe" && opts.fail?.()) return Promise.reject(new Error("down"));
        return Promise.resolve(unsub);
      },
      addEventListener: (name: string, fn: () => void) => listeners.set(name, fn),
      removeEventListener: (name: string) => listeners.delete(name),
    },
    callWS: async () => null,
    callService,
  } as unknown as HomeAssistant;
  return { hass, subs, listeners, callService };
};

const device = (entry = "e1", capabilities: Record<string, unknown> = {}) =>
  ({ entry_id: entry, name: "Robot", capabilities, entities: { vacuum: { vacuum: "vacuum.robot" } } }) as never;

const mapSubs = (subs: Sub[]) => subs.filter((s) => s.type === "dreame_control/map/subscribe");

const mount = async (hass: HomeAssistant, tag = "dc-feed-test-view", tabs?: Section[]) => {
  const view = document.createElement(tag) as FeedView;
  view.hass = hass;
  view.device = device();
  if (tabs) view.tabs = tabs;
  document.body.append(view);
  await view.updateComplete;
  return view;
};
const flush = async (view: FeedView) => {
  for (let i = 0; i < 4; i++) {
    await Promise.resolve();
    await view.updateComplete;
  }
};
const $ = <T extends Element = HTMLElement>(view: FeedView, sel: string) => view.shadowRoot!.querySelector<T>(sel);

beforeAll(() => loadLanguage({ language: "fr", locale: { language: "fr" } } as unknown as HomeAssistant));
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  document.body.innerHTML = "";
  Object.defineProperty(document, "hidden", { configurable: true, get: () => false });
});

describe("abonnement à la carte", () => {
  it("un abonnement à la carte et un aux ajouts gardés par HA ; la carte reçue est affichée", async () => {
    const { hass, subs } = fakeHass();
    const view = await mount(hass);
    await flush(view);
    expect(mapSubs(subs)).toHaveLength(1);
    expect(subs.filter((s) => s.type === "dreame_control/local_map/subscribe")).toHaveLength(1);
    expect(subs[0].entry).toBe("e1");
    mapSubs(subs)[0].cb(EVENT);
    await flush(view);
    expect($(view, "dc-map-view")).not.toBeNull();
    // Nouvel état de HA : pas de nouvel abonnement.
    view.hass = { ...hass } as HomeAssistant;
    await flush(view);
    expect(mapSubs(subs)).toHaveLength(1);
  });

  it("échec sans carte : message d'erreur, nouvel essai après 2 s puis 4 s", async () => {
    vi.useFakeTimers();
    const { hass, subs } = fakeHass({ fail: () => true });
    const view = await mount(hass);
    await flush(view);
    expect($(view, ".message")?.textContent).toContain("Impossible de charger la carte");
    expect(mapSubs(subs)).toHaveLength(1);
    await vi.advanceTimersByTimeAsync(1999);
    expect(mapSubs(subs)).toHaveLength(1);
    await vi.advanceTimersByTimeAsync(1);
    expect(mapSubs(subs)).toHaveLength(2);
    await vi.advanceTimersByTimeAsync(3999);
    expect(mapSubs(subs)).toHaveLength(2);
    await vi.advanceTimersByTimeAsync(1);
    expect(mapSubs(subs)).toHaveLength(3);
  });

  it("échec avec une carte déjà affichée : carte gardée, signalée non actualisée ; carte reçue : signal retiré", async () => {
    vi.useFakeTimers();
    let fail = false;
    const { hass, subs } = fakeHass({ fail: () => fail });
    const view = await mount(hass);
    await flush(view);
    mapSubs(subs)[0].cb(EVENT);
    await flush(view);
    fail = true;
    // Rechargement de l'intégration : réabonnement 1 s plus tard (qui échoue).
    mapSubs(subs)[0].cb({ reload: true });
    await vi.advanceTimersByTimeAsync(1000);
    await flush(view);
    expect(mapSubs(subs)).toHaveLength(2);
    expect(mapSubs(subs)[0].unsub).toHaveBeenCalled();
    expect($(view, "dc-map-view")).not.toBeNull();
    expect($(view, ".chip.stale")?.textContent).toContain("Carte non actualisée");
    fail = false;
    await vi.advanceTimersByTimeAsync(2000);
    mapSubs(subs)[2].cb(EVENT);
    await flush(view);
    expect($(view, ".chip.stale")).toBeNull();
    // Message d'un ancien abonnement : ignoré (pas d'erreur, pas de nouvel abonnement).
    mapSubs(subs)[0].cb({ reload: true });
    await vi.advanceTimersByTimeAsync(5000);
    expect(mapSubs(subs)).toHaveLength(3);
  });

  it("reconnexion à HA : réabonnement 1 s plus tard", async () => {
    vi.useFakeTimers();
    const { hass, subs, listeners } = fakeHass();
    const view = await mount(hass);
    await flush(view);
    listeners.get("ready")!();
    await vi.advanceTimersByTimeAsync(999);
    expect(mapSubs(subs)).toHaveLength(1);
    await vi.advanceTimersByTimeAsync(1);
    expect(mapSubs(subs)).toHaveLength(2);
    expect(mapSubs(subs)[0].unsub).toHaveBeenCalled();
  });

  it("onglet caché 30 s : abonnements coupés ; de retour : repris (un aller-retour rapide ne coupe rien)", async () => {
    vi.useFakeTimers();
    let hidden = false;
    Object.defineProperty(document, "hidden", { configurable: true, get: () => hidden });
    const { hass, subs } = fakeHass();
    const view = await mount(hass);
    await flush(view);
    hidden = true;
    document.dispatchEvent(new Event("visibilitychange"));
    await vi.advanceTimersByTimeAsync(10_000);
    hidden = false;
    document.dispatchEvent(new Event("visibilitychange"));
    await vi.advanceTimersByTimeAsync(30_000);
    expect(mapSubs(subs)[0].unsub).not.toHaveBeenCalled();
    hidden = true;
    document.dispatchEvent(new Event("visibilitychange"));
    await vi.advanceTimersByTimeAsync(30_000);
    expect(mapSubs(subs)[0].unsub).toHaveBeenCalled();
    expect(subs.find((s) => s.type === "dreame_control/local_map/subscribe")!.unsub).toHaveBeenCalled();
    // Caché : un nouvel état de HA ne relance pas l'abonnement.
    view.hass = { ...hass } as HomeAssistant;
    await flush(view);
    expect(mapSubs(subs)).toHaveLength(1);
    hidden = false;
    document.dispatchEvent(new Event("visibilitychange"));
    await flush(view);
    expect(mapSubs(subs)).toHaveLength(2);
  });

  it("autre robot : ancien flux coupé, carte effacée, choix d'affichage du nouveau robot relus", async () => {
    localStorage.setItem("dreame_control.lock.e2", "1");
    const { hass, subs } = fakeHass();
    const view = await mount(hass);
    await flush(view);
    mapSubs(subs)[0].cb(EVENT);
    await flush(view);
    expect($(view, "dc-map-view")).not.toBeNull();
    expect($(view, ".lock.on")).toBeNull();
    view.device = device("e2");
    await flush(view);
    expect(mapSubs(subs)[0].unsub).toHaveBeenCalled();
    expect(mapSubs(subs)[1].entry).toBe("e2");
    expect($(view, "dc-map-view")).toBeNull();
    expect($(view, ".lock.on")).not.toBeNull();
    localStorage.removeItem("dreame_control.lock.e2");
  });

  it("vue retirée : abonnements coupés, plus d'écoute de la reconnexion", async () => {
    const { hass, subs, listeners } = fakeHass();
    const view = await mount(hass);
    await flush(view);
    expect(listeners.has("ready")).toBe(true);
    view.remove();
    await flush(view);
    expect(mapSubs(subs)[0].unsub).toHaveBeenCalled();
    expect(listeners.has("ready")).toBe(false);
  });
});

describe("menu d'appui long", () => {
  const open = async (opts: Parameters<typeof fakeHass>[0] = {}, tag?: string, tabs?: Section[]) => {
    const fake = fakeHass(opts);
    const view = await mount(fake.hass, tag, tabs);
    await flush(view);
    mapSubs(fake.subs)[0].cb(EVENT);
    await flush(view);
    $(view, "dc-map-view")!.dispatchEvent(new CustomEvent("map-hold", { detail: { room: 1, mm: [1200, -300], x: 40, y: 50 }, bubbles: true, composed: true }));
    await flush(view);
    return { view, ...fake };
  };
  const items = (view: FeedView) => [...view.shadowRoot!.querySelectorAll<HTMLButtonElement>(".hold-menu button")];
  const labels = (view: FeedView) => items(view).map((b) => b.textContent!.trim());
  const click = async (view: FeedView, label: string) => {
    items(view).find((b) => b.textContent!.includes(label))!.click();
    await flush(view);
  };

  it("pièce touchée : son nom et ses actions, puis celles du point", async () => {
    const { view } = await open();
    expect($(view, ".hold-title")?.textContent).toBe("Salon");
    expect(labels(view)).toEqual(["Nettoyer cette pièce", "Ajouter à la sélection", "Réglages de la pièce", "Aller ici", "Nettoyer autour"]);
  });

  it("« Nettoyer cette pièce », « Aller ici », « Nettoyer autour » : actions envoyées, menu fermé", async () => {
    const { view, callService } = await open();
    await click(view, "Nettoyer cette pièce");
    expect(callService).toHaveBeenLastCalledWith("dreame_control", "vacuum_clean_segment", { entity_id: "vacuum.robot", segments: [1] });
    expect($(view, ".hold-menu")).toBeNull();
    $(view, "dc-map-view")!.dispatchEvent(new CustomEvent("map-hold", { detail: { room: 1, mm: [1200, -300], x: 40, y: 50 } }));
    await flush(view);
    await click(view, "Aller ici");
    expect(callService).toHaveBeenLastCalledWith("dreame_control", "vacuum_goto", { entity_id: "vacuum.robot", x: 1200, y: -300 });
    $(view, "dc-map-view")!.dispatchEvent(new CustomEvent("map-hold", { detail: { room: 1, mm: [1200, -300], x: 40, y: 50 } }));
    await flush(view);
    await click(view, "Nettoyer autour");
    expect(callService).toHaveBeenLastCalledWith("dreame_control", "vacuum_clean_spot", { entity_id: "vacuum.robot", points: [[1200, -300]], repeats: 1 });
  });

  it("« Ajouter à la sélection » / « Réglages de la pièce » : onglet ouvert, puis la pièce y est choisie", async () => {
    const { view, callService } = await open();
    const withSection = vi.spyOn(view as unknown as { _withSection(s: string, a: (el: unknown) => void): Promise<void> }, "_withSection").mockResolvedValue();
    await click(view, "Ajouter à la sélection");
    expect(withSection).toHaveBeenLastCalledWith("clean", expect.any(Function));
    const clean = { selectRoom: vi.fn() };
    withSection.mock.lastCall![1](clean);
    expect(clean.selectRoom).toHaveBeenCalledWith(1);
    $(view, "dc-map-view")!.dispatchEvent(new CustomEvent("map-hold", { detail: { room: 1, mm: [1200, -300], x: 40, y: 50 } }));
    await flush(view);
    await click(view, "Réglages de la pièce");
    expect(withSection).toHaveBeenLastCalledWith("edit", expect.any(Function));
    const edit = { openRoom: vi.fn() };
    withSection.mock.lastCall![1](edit);
    expect(edit.openRoom).toHaveBeenCalledWith(1);
    expect(callService).not.toHaveBeenCalled();
  });

  it("tâche en cours : confirmation ; refusée : rien n'est envoyé", async () => {
    const confirm = vi.fn(() => false);
    vi.stubGlobal("confirm", confirm);
    const { view, callService } = await open({ state: "cleaning" });
    await click(view, "Aller ici");
    expect(confirm).toHaveBeenCalledOnce();
    expect(callService).not.toHaveBeenCalled();
    expect($(view, ".hold-menu")).toBeNull();
  });

  it("robot indisponible : actions désactivées", async () => {
    const { view } = await open({ state: "unavailable" });
    expect(items(view).every((b) => b.disabled)).toBe(true);
  });

  it("robot avec carte Wi-Fi, administrateur : « Placer le routeur ici » ; sinon absent", async () => {
    const fake = fakeHass();
    const view = await mount(fake.hass);
    view.device = { ...(device() as object), capabilities: { wifi_map: true } } as never;
    await flush(view);
    mapSubs(fake.subs)[0].cb(EVENT);
    await flush(view);
    $(view, "dc-map-view")!.dispatchEvent(new CustomEvent("map-hold", { detail: { room: 0, mm: [5, 6], x: 40, y: 50 } }));
    await flush(view);
    expect($(view, ".hold-title")).toBeNull();
    const router = items(view).find((b) => b.textContent!.includes("routeur"))!;
    router.click();
    await flush(view);
    expect(fake.callService).toHaveBeenLastCalledWith("dreame_control", "vacuum_set_router_position", { entity_id: "vacuum.robot", x: 5, y: 6 });
    const { view: other } = await open({ admin: false });
    expect(labels(other).some((l) => l.includes("routeur"))).toBe(false);
  });

  it("onglets limités : pas de « Ajouter à la sélection » ni de « Réglages de la pièce »", async () => {
    const { view } = await open({}, "dc-feed-tabs-view", ["schedules"]);
    expect(labels(view)).toEqual(["Nettoyer cette pièce", "Aller ici", "Nettoyer autour"]);
  });

  it("clavier : flèche bas passe à l'action suivante (en boucle), Échap ferme", async () => {
    const { view } = await open();
    const menu = $(view, ".hold-menu")!;
    const list = items(view);
    list[0].focus();
    menu.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
    expect(view.shadowRoot!.activeElement).toBe(list[1]);
    list[0].focus();
    menu.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowUp", bubbles: true }));
    expect(view.shadowRoot!.activeElement).toBe(list[list.length - 1]);
    menu.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    await flush(view);
    expect($(view, ".hold-menu")).toBeNull();
  });

  it("appui hors du menu : fermé sans rien envoyer", async () => {
    const { view, callService } = await open();
    $(view, ".hold-backdrop")!.click();
    await flush(view);
    expect($(view, ".hold-menu")).toBeNull();
    expect(callService).not.toHaveBeenCalled();
  });
});
