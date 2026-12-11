// @vitest-environment happy-dom
// Modifications non enregistrées : page rechargée ou fermée (le navigateur demande), fenêtre
// de la tuile fermée parce que la tuile est retirée (confirmation, sinon elle reste ouverte).

import { html } from "lit";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ViewBase } from "../../src/views/view-base";
import "../../src/card/tile-card";

class GuardView extends ViewBase {
  render() {
    return html``;
  }
}
customElements.define("dc-guard-view", GuardView);

const frame = () => new Promise((r) => requestAnimationFrame(() => r(undefined)));

afterEach(() => {
  document.body.innerHTML = "";
});

describe("page quittée", () => {
  const unload = () => {
    const ev = new Event("beforeunload", { cancelable: true });
    window.dispatchEvent(ev);
    return ev.defaultPrevented;
  };

  it("modifications non enregistrées : le navigateur demande ; sinon, rien", async () => {
    const view = document.createElement("dc-guard-view") as GuardView;
    document.body.append(view);
    await view.updateComplete;
    let dirty = true;
    Object.defineProperty(view, "_sectionEl", { get: () => ({ isDirty: () => dirty }) });
    expect(unload()).toBe(true);
    dirty = false;
    expect(unload()).toBe(false);
    // Vue retirée : plus d'écoute.
    dirty = true;
    view.remove();
    expect(unload()).toBe(false);
  });
});

describe("tuile retirée avec sa fenêtre ouverte", () => {
  const mount = async (confirmed: boolean) => {
    const tile = document.createElement("dreame-control-tile-card") as unknown as HTMLElement & { _popup?: unknown };
    document.body.append(tile);
    const popup = { confirmClose: vi.fn(() => confirmed), close: vi.fn(), followHass: vi.fn() };
    tile._popup = popup;
    tile.remove();
    await frame();
    return popup;
  };

  it("abandon refusé : la fenêtre reste ouverte", async () => {
    const popup = await mount(false);
    expect(popup.confirmClose).toHaveBeenCalled();
    expect(popup.close).not.toHaveBeenCalled();
    // Plus de tuile pour la tenir à jour : elle suit Home Assistant d'elle-même.
    expect(popup.followHass).toHaveBeenCalled();
  });

  it("fenêtre de ce robot déjà ouverte : réutilisée, pas une seconde par-dessus", async () => {
    const { openPopup } = await import("../../src/card/popup");
    const device = { entry_id: "e1", name: "Robot", entities: {} } as never;
    const first = openPopup({ states: {} } as never, device, "Robot");
    const second = openPopup({ states: {} } as never, device, "Robot");
    expect(second).toBe(first);
    expect(document.querySelectorAll("dc-popup")).toHaveLength(1);
    const other = openPopup({ states: {} } as never, { entry_id: "e2", name: "Autre", entities: {} } as never, "Autre");
    expect(other).not.toBe(first);
    first.close();
    other.close();
  });

  it("fenêtre qui suit Home Assistant : état repris de la page jusqu'à sa fermeture", async () => {
    vi.useFakeTimers();
    const { openPopup } = await import("../../src/card/popup");
    const page = document.createElement("home-assistant") as HTMLElement & { hass?: unknown };
    page.hass = { states: {}, n: 1 };
    document.body.append(page);
    const popup = openPopup({ states: {}, n: 0 } as never, { entry_id: "e1", name: "Robot", entities: {} } as never, "Robot");
    popup.followHass();
    vi.advanceTimersByTime(1100);
    expect(popup.hass).toBe(page.hass);
    popup.close();
    page.hass = { states: {}, n: 2 };
    vi.advanceTimersByTime(1100);
    expect((popup.hass as unknown as { n: number }).n).toBe(1);
    vi.useRealTimers();
  });

  it("abandon confirmé (ou rien à perdre) : la fenêtre se ferme", async () => {
    const popup = await mount(true);
    expect(popup.close).toHaveBeenCalled();
  });
});
