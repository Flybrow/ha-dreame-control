// @vitest-environment happy-dom
// Petits gabarits partagés (widgets) rendus dans un vrai DOM : nombre de passages, titre de
// section repliable, jours de la semaine, interrupteur, messages et activation au clavier.

import { render } from "lit";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  onActivateKey,
  renderDayPicker,
  renderError,
  renderFoldBody,
  renderFoldHeader,
  renderMessage,
  renderRepeats,
  renderSegmented,
  renderSwitch,
  toggledDay,
} from "../../src/views/widgets";

const host = (tpl: unknown) => {
  const div = document.createElement("div");
  document.body.append(div);
  render(tpl, div);
  return div;
};
const buttons = (root: ParentNode) => [...root.querySelectorAll<HTMLButtonElement>("button")];

afterEach(() => {
  document.body.innerHTML = "";
});

describe("renderRepeats", () => {
  it("trois choix 1×, 2×, 3× ; le courant est « on » ; un appui renvoie le nombre", () => {
    const pick = vi.fn();
    const root = host(renderRepeats("", "Passages", 2, pick));
    expect(root.querySelector(".row-label")!.textContent).toContain("Passages");
    const b = buttons(root);
    expect(b.map((x) => x.textContent!.trim())).toEqual(["1×", "2×", "3×"]);
    expect(b.map((x) => x.getAttribute("aria-pressed"))).toEqual(["false", "true", "false"]);
    expect(b[1].className).toBe("on");
    b[2].click();
    expect(pick).toHaveBeenCalledWith(3);
    // Groupe nommé d'après le libellé de la ligne.
    expect(root.querySelector(".segmented")!.getAttribute("aria-label")).toBe("Passages");
  });
});

describe("renderSegmented", () => {
  it("sans libellé : pas d'attribut aria-label", () => {
    const root = host(renderSegmented([{ value: "a", label: "A" }], "a", () => undefined));
    expect(root.querySelector(".segmented")!.hasAttribute("aria-label")).toBe(false);
  });
});

describe("renderFoldHeader / renderFoldBody", () => {
  it("replié, sans nombre ni description : titre seul, chevron fermé, pas d'explication", () => {
    const toggle = vi.fn();
    const root = host(renderFoldHeader("Zones", undefined, "", false, "c1", toggle));
    const b = root.querySelector<HTMLButtonElement>("button.fold")!;
    expect(b.querySelector(".grow")!.textContent).toBe("Zones");
    expect(b.getAttribute("aria-expanded")).toBe("false");
    expect(b.getAttribute("aria-controls")).toBe("c1");
    expect(b.querySelector(".chevron")!.classList.contains("open")).toBe(false);
    expect(root.querySelector(".fold-desc")).toBeNull();
    b.click();
    expect(toggle).toHaveBeenCalledTimes(1);
  });

  it("déplié avec nombre et description : « Titre (n) », chevron ouvert, explication affichée", () => {
    const root = host(renderFoldHeader("Zones", 3, "Explication", true, "c1", () => undefined));
    expect(root.querySelector(".grow")!.textContent).toBe("Zones (3)");
    expect(root.querySelector("button.fold")!.getAttribute("aria-expanded")).toBe("true");
    expect(root.querySelector(".chevron")!.classList.contains("open")).toBe(true);
    expect(root.querySelector(".fold-desc")!.textContent).toBe("Explication");
  });

  it("contenu replié : inerte et masqué aux lecteurs d'écran ; déplié : ouvert", () => {
    const closed = host(renderFoldBody(false, "b1", "x")).querySelector(".fold-body")!;
    expect(closed.id).toBe("b1");
    expect(closed.hasAttribute("inert")).toBe(true);
    expect(closed.getAttribute("aria-hidden")).toBe("true");
    const open = host(renderFoldBody(true, "b2", "x")).querySelector(".fold-body")!;
    expect(open.classList.contains("open")).toBe(true);
    expect(open.hasAttribute("inert")).toBe(false);
    expect(open.getAttribute("aria-hidden")).toBe("false");
  });
});

describe("jours de la semaine", () => {
  it("toggledDay : ajout trié, retrait", () => {
    expect(toggledDay([4, 0], 2)).toEqual([0, 2, 4]);
    expect(toggledDay([0, 2, 4], 2)).toEqual([0, 4]);
  });

  it("renderDayPicker : jours choisis pressés ; un appui renvoie la nouvelle liste", () => {
    const change = vi.fn();
    const root = host(renderDayPicker(["L", "M", "Me", "J", "V", "S", "D"], [1, 5], "Jours", change));
    const b = buttons(root);
    expect(b).toHaveLength(7);
    expect(b.filter((x) => x.getAttribute("aria-pressed") === "true").map((x) => x.textContent)).toEqual(["M", "S"]);
    b[0].click();
    expect(change).toHaveBeenLastCalledWith([0, 1, 5]);
    b[5].click();
    expect(change).toHaveBeenLastCalledWith([1]);
  });
});

describe("renderSwitch", () => {
  it("allumé avec libellé ; éteint sans libellé (aria-label vide)", () => {
    const toggle = vi.fn();
    const on = host(renderSwitch(true, toggle, "Mode silencieux")).querySelector("button")!;
    expect(on.classList.contains("on")).toBe(true);
    expect(on.getAttribute("role")).toBe("switch");
    expect(on.getAttribute("aria-checked")).toBe("true");
    expect(on.getAttribute("aria-label")).toBe("Mode silencieux");
    on.click();
    expect(toggle).toHaveBeenCalledTimes(1);
    const off = host(renderSwitch(false, () => undefined)).querySelector("button")!;
    expect(off.classList.contains("on")).toBe(false);
    expect(off.getAttribute("aria-checked")).toBe("false");
    expect(off.getAttribute("aria-label")).toBe("");
  });
});

describe("messages", () => {
  it("message ordinaire annoncé ; erreur en rouge ; rien sans texte", () => {
    const ok = host(renderMessage({ text: "Enregistré" })).querySelector("[role=status]")!;
    expect(ok.textContent).toBe("Enregistré");
    expect(ok.classList.contains("error")).toBe(false);
    const err = host(renderError("Échec")).querySelector("[role=status]")!;
    expect(err.textContent).toBe("Échec");
    expect(err.classList.contains("error")).toBe(true);
    expect(host(renderError(undefined)).querySelector("[role=status]")).toBeNull();
    expect(host(renderMessage({ text: "" })).querySelector("[role=status]")).toBeNull();
  });
});

describe("onActivateKey", () => {
  it("Entrée et Espace : action, comportement par défaut empêché ; autre touche : rien", () => {
    const action = vi.fn();
    const handler = onActivateKey(action);
    const enter = new KeyboardEvent("keydown", { key: "Enter", cancelable: true });
    handler(enter);
    expect(action).toHaveBeenCalledTimes(1);
    expect(enter.defaultPrevented).toBe(true);
    const space = new KeyboardEvent("keydown", { key: " ", cancelable: true });
    handler(space);
    expect(action).toHaveBeenCalledTimes(2);
    expect(space.defaultPrevented).toBe(true);
    const tab = new KeyboardEvent("keydown", { key: "Tab", cancelable: true });
    handler(tab);
    expect(action).toHaveBeenCalledTimes(2);
    expect(tab.defaultPrevented).toBe(false);
  });
});
