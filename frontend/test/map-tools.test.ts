// Menu « outils de la carte » : bouton hamburger qui déplie les boutons flottants.

import { describe, expect, it, vi } from "vitest";
import { html, type TemplateResult } from "lit";
import { MapToolsMenu, mapToolsStyles, renderMapTools, type MapToolsOptions } from "../src/views/map-tools";

type Tpl = { strings: readonly string[]; values: unknown[] };

/** Valeurs du modèle, rangées par l'attribut (ou le texte) qui les précède. */
function slots(tpl: Tpl): Map<string, unknown> {
  const out = new Map<string, unknown>();
  tpl.values.forEach((v, i) => {
    const before = tpl.strings[i];
    const attr = before.match(/([?@.]?[\w-]+)="?$/)?.[1];
    out.set(attr ?? `#${i}`, v);
  });
  return out;
}

const items = [html`<button>a</button>`, html`<button>b</button>`, html`<button>c</button>`] as TemplateResult[];
const opts = (over: Partial<MapToolsOptions> = {}): MapToolsOptions => ({
  open: false,
  active: false,
  label: "Outils de la carte",
  onToggle: vi.fn(),
  onClose: vi.fn(),
  ...over,
});

describe("renderMapTools", () => {
  it("fermé : bouton menu non déplié, boutons inertes, pas de pastille sans réglage actif", () => {
    const s = slots(renderMapTools(opts(), items) as unknown as Tpl);
    expect(s.get("aria-expanded")).toBe("false");
    expect(s.get("?inert")).toBe(true);
    expect(s.get("aria-label")).toBe("Outils de la carte");
    expect([...s.values()].some((v) => (v as Tpl)?.strings?.join("").includes('class="dot"'))).toBe(false);
  });

  it("ouvert : déplié, boutons utilisables, chacun avec son rang pour la cascade", () => {
    const tpl = renderMapTools(opts({ open: true }), items) as unknown as Tpl;
    const s = slots(tpl);
    expect(s.get("aria-expanded")).toBe("true");
    expect(s.get("?inert")).toBe(false);
    expect(tpl.strings.join("")).toContain("tools ");
    const wrapped = [...s.values()].find(Array.isArray) as Tpl[];
    expect(wrapped).toHaveLength(3);
    expect(wrapped.map((w) => w.values[0])).toEqual([0, 1, 2]);
    expect(wrapped.map((w) => w.values[1])).toEqual(items);
  });

  it("réglage actif (verrou, 3D, natif) : pastille sur le menu fermé seulement", () => {
    const hasDot = (o: MapToolsOptions) =>
      (renderMapTools(o, items) as unknown as Tpl).values.some((v) => (v as Tpl)?.strings?.join("").includes('class="dot"'));
    expect(hasDot(opts({ active: true }))).toBe(true);
    expect(hasDot(opts({ active: true, open: true }))).toBe(false);
  });

  it("appui sur le menu : bascule ; Échap ferme seulement s'il est ouvert", () => {
    const o = opts({ open: true });
    const s = slots(renderMapTools(o, items) as unknown as Tpl);
    (s.get("@click") as () => void)();
    expect(o.onToggle).toHaveBeenCalledTimes(1);
    const key = (k: string) => ({ key: k, preventDefault: vi.fn(), stopPropagation: vi.fn() }) as unknown as KeyboardEvent;
    (s.get("@keydown") as (e: KeyboardEvent) => void)(key("Enter"));
    expect(o.onClose).not.toHaveBeenCalled();
    (s.get("@keydown") as (e: KeyboardEvent) => void)(key("Escape"));
    expect(o.onClose).toHaveBeenCalledTimes(1);

    const closed = opts();
    (slots(renderMapTools(closed, items) as unknown as Tpl).get("@keydown") as (e: KeyboardEvent) => void)(key("Escape"));
    expect(closed.onClose).not.toHaveBeenCalled();
  });
});

describe("MapToolsMenu", () => {
  const press = (target: EventTarget, path: unknown[]) => {
    const ev = new Event("pointerdown");
    Object.defineProperty(ev, "composedPath", { value: () => path });
    target.dispatchEvent(ev);
  };

  it("ouvert : un appui hors du menu le ferme, un appui dedans non ; fermé : plus d'écoute", () => {
    const target = new EventTarget();
    const menuEl = {} as Element;
    const changed = vi.fn();
    const menu = new MapToolsMenu(changed, () => menuEl, target);
    menu.set(true);
    expect(menu.open).toBe(true);
    press(target, [menuEl]);
    expect(menu.open).toBe(true);
    press(target, [{}]);
    expect(menu.open).toBe(false);
    expect(changed).toHaveBeenCalledTimes(2);
    // Écoute retirée : un nouvel appui ne fait plus rien.
    const outside = vi.spyOn(menu, "set");
    press(target, [{}]);
    expect(outside).not.toHaveBeenCalled();
    expect(changed).toHaveBeenCalledTimes(2);
  });

  it("menu disparu de l'écran pendant qu'il est ouvert : fermé au premier appui", () => {
    const target = new EventTarget();
    const menu = new MapToolsMenu(() => {}, () => null, target);
    menu.set(true);
    press(target, [{}]);
    expect(menu.open).toBe(false);
  });

  it("même état demandé : rien ne change", () => {
    const changed = vi.fn();
    const menu = new MapToolsMenu(changed, () => null, new EventTarget());
    menu.set(false);
    expect(changed).not.toHaveBeenCalled();
  });
});

describe("styles du menu", () => {
  it("menu fermé : le cadre transparent laisse les appuis à la carte, seuls les boutons visibles les prennent", () => {
    /** Corps de la règle dont le sélecteur est exactement `sel`. */
    const rule = (sel: string) =>
      mapToolsStyles.cssText
        .split("}")
        .map((block) => block.split("{"))
        .find(([selector]) => selector.replace(/\/\*[^]*?\*\//g, "").trim() === sel)?.[1] ?? "";
    expect(rule(".tools")).toMatch(/pointer-events:\s*none/);
    expect(rule(".fab.menu")).toMatch(/pointer-events:\s*auto/);
    expect(rule(".open .tools-items")).toMatch(/pointer-events:\s*auto/);
    expect(rule(".tools-items")).not.toMatch(/pointer-events:\s*auto/);
  });
});
