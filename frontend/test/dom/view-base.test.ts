// @vitest-environment happy-dom
// Vue réelle dans un DOM (happy-dom) : menu des boutons de la carte, squelette de
// chargement, onglets chargés à la demande.

import { html } from "lit";
import { afterEach, describe, expect, it, vi } from "vitest";
import { LAZY_SECTIONS, ViewBase } from "../../src/views/view-base";
import { mapLayerStyles } from "../../src/views/map-layer-styles";
import type { Section } from "../../src/views/sections";
import { MapModel, type RawMap } from "../../src/map/model";

class TestView extends ViewBase {
  static styles = [mapLayerStyles];
  render() {
    return html`<div class="map">${this._renderMapLayer(false)}</div>
      <div class="body">${this._renderSection()}</div>`;
  }
  show(section: Section): void {
    this._section = section;
  }
}
customElements.define("dc-test-view", TestView);

const mount = async (tabs?: Section[]) => {
  const view = document.createElement("dc-test-view") as TestView;
  if (tabs) view.tabs = tabs;
  document.body.append(view);
  await view.updateComplete;
  return view;
};
const $ = <T extends Element = HTMLElement>(view: TestView, sel: string) => view.shadowRoot!.querySelector<T>(sel);
const settle = async (view: TestView) => {
  for (let i = 0; i < 5; i++) {
    await new Promise((r) => setTimeout(r, 0));
    await view.updateComplete;
  }
};

afterEach(() => {
  document.body.innerHTML = "";
});

describe("menu des boutons de la carte (DOM)", () => {
  it("appui : déplié ; appui ailleurs dans la page : replié ; appui dedans : reste ouvert", async () => {
    const view = await mount();
    const menu = $<HTMLButtonElement>(view, ".tools .menu")!;
    expect(menu.getAttribute("aria-expanded")).toBe("false");
    expect($(view, ".tools-items")!.hasAttribute("inert")).toBe(true);
    menu.click();
    await view.updateComplete;
    expect(menu.getAttribute("aria-expanded")).toBe("true");
    expect($(view, ".tools-items")!.hasAttribute("inert")).toBe(false);
    // Appui sur un bouton du menu (dans l'ombre de la vue) : le menu reste ouvert.
    $(view, ".tools .lock")!.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, composed: true }));
    await view.updateComplete;
    expect(menu.getAttribute("aria-expanded")).toBe("true");
    document.body.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, composed: true }));
    await view.updateComplete;
    expect(menu.getAttribute("aria-expanded")).toBe("false");
  });

  it("Échap replie et rend le focus au bouton menu ; vue retirée : plus d'écoute", async () => {
    const view = await mount();
    const menu = $<HTMLButtonElement>(view, ".tools .menu")!;
    menu.click();
    await view.updateComplete;
    const lock = $<HTMLButtonElement>(view, ".tools .lock")!;
    lock.focus();
    lock.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, composed: true }));
    await view.updateComplete;
    expect(menu.getAttribute("aria-expanded")).toBe("false");
    expect(view.shadowRoot!.activeElement).toBe(menu);

    menu.click();
    await view.updateComplete;
    const remove = vi.spyOn(window, "removeEventListener");
    view.remove();
    expect(remove).toHaveBeenCalledWith("pointerdown", expect.any(Function), { capture: true });
    remove.mockRestore();
  });

  it("le bouton verrou du menu bascule le verrou de la carte", async () => {
    const view = await mount();
    $<HTMLButtonElement>(view, ".tools .menu")!.click();
    await view.updateComplete;
    const lock = $<HTMLButtonElement>(view, ".tools .lock")!;
    expect(lock.getAttribute("aria-pressed")).toBe("false");
    lock.click();
    await view.updateComplete;
    expect($(view, ".tools .lock")!.getAttribute("aria-pressed")).toBe("true");
    // Menu replié : la pastille signale le réglage actif.
    $<HTMLButtonElement>(view, ".tools .menu")!.click();
    await view.updateComplete;
    expect($(view, ".tools .dot")).not.toBeNull();
  });
});

describe("chargement (DOM)", () => {
  it("carte pas encore reçue : squelette annoncé aux lecteurs d'écran, pas de texte seul", async () => {
    const view = await mount();
    const skeleton = $(view, ".skeleton-map")!;
    expect(skeleton.getAttribute("role")).toBe("status");
    expect(skeleton.getAttribute("aria-label")).toBe("Loading map…");
    expect(skeleton.querySelectorAll(".skeleton-block").length).toBeGreaterThan(3);
  });
});

describe("onglets à la demande (DOM)", () => {
  it("onglet à la demande : squelette pendant le chargement, puis l'onglet", async () => {
    const original = LAZY_SECTIONS["dc-history-section"];
    let release!: () => void;
    const gate = new Promise<void>((r) => (release = r));
    LAZY_SECTIONS["dc-history-section"] = () => gate.then(original);
    try {
      const view = await mount(["clean", "history"]);
      view.show("history");
      await settle(view);
      expect($(view, ".body .skeleton-lines")).not.toBeNull();
      expect($(view, ".body dc-history-section")).toBeNull();
      release();
      await customElements.whenDefined("dc-history-section");
      await settle(view);
      expect($(view, ".body dc-history-section")).not.toBeNull();
      expect($(view, ".body .skeleton-lines")).toBeNull();
    } finally {
      LAZY_SECTIONS["dc-history-section"] = original;
    }
  });

  it("action sur un onglet à la demande (appui long → réglages de la pièce) : faite une fois l'onglet chargé", async () => {
    const original = LAZY_SECTIONS["dc-editor-section"];
    let release!: () => void;
    const gate = new Promise<void>((r) => (release = r));
    LAZY_SECTIONS["dc-editor-section"] = () => gate.then(original);
    try {
      const view = await mount(["clean", "edit"]);
      const opened: unknown[] = [];
      const done = (view as unknown as { _withSection(s: string, a: (el: unknown) => void): Promise<void> })._withSection("edit", (el) =>
        opened.push(el),
      );
      await settle(view);
      expect(opened).toEqual([]);
      release();
      await done;
      expect(opened).toHaveLength(1);
      expect((opened[0] as Element).tagName.toLowerCase()).toBe("dc-editor-section");
    } finally {
      LAZY_SECTIONS["dc-editor-section"] = original;
    }
  });

  it("chargement en échec (connexion, ancienne version) : message et proposition de recharger", async () => {
    const original = LAZY_SECTIONS["dc-schedules-section"];
    LAZY_SECTIONS["dc-schedules-section"] = () => Promise.reject(new Error("404"));
    try {
      const view = await mount(["clean", "schedules"]);
      view.show("schedules");
      await settle(view);
      const failed = $(view, ".body .section-failed")!;
      expect(failed.getAttribute("role")).toBe("alert");
      expect(failed.querySelector("button")).not.toBeNull();
    } finally {
      LAZY_SECTIONS["dc-schedules-section"] = original;
    }
  });

  it("Nettoyage (dans le bundle) : affiché tout de suite", async () => {
    const view = await mount();
    expect($(view, ".body dc-clean-section")).not.toBeNull();
  });
});

/** Carte minimale (vraie, 100 × 100 cases) de l'étage `mapId`. */
const floor = (mapId: number) =>
  new MapModel({ size: [0, 0, 0, 0, 100, 100, 50, 0, [0, 0, 0, 0], null], data: { "1": [0, 0, 100] }, map_id: mapId, segments: [] } as unknown as RawMap, {});

describe("changement d'étage", () => {
  it("menu d'appui long et fiche d'obstacle de l'ancien étage fermés", async () => {
    const view = await mount();
    const internals = view as unknown as { _model?: MapModel; _hold?: unknown; _obstacle?: unknown };
    internals._model = floor(3);
    await view.updateComplete;
    internals._hold = { room: 1, mm: [0, 0], x: 10, y: 10 };
    internals._obstacle = { key: "o1", x: 0, y: 0, type: 1, hasPicture: false, ignoreStatus: 0 };
    internals._model = floor(3);
    await view.updateComplete;
    // Même étage (carte relue) : rien ne se ferme.
    expect(internals._hold).toBeDefined();
    internals._model = floor(4);
    await view.updateComplete;
    expect(internals._hold).toBeUndefined();
    expect(internals._obstacle).toBeUndefined();
  });
});
