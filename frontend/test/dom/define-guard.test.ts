// @vitest-environment happy-dom
// Bundle chargé deux fois dans la même page (mise à jour sans rechargement) : redéfinir nos
// éléments est ignoré (l'ancienne version reste), ceux des autres gardent l'erreur normale.

import { describe, expect, it } from "vitest";
import "../../src/define-guard";

const make = () => class extends HTMLElement {};

describe("protection contre un second chargement", () => {
  it("dc-… et dreame-control-… redéfinis : ignoré, la première définition reste", () => {
    for (const name of ["dc-guard-test", "dreame-control-guard-test"]) {
      const first = make();
      customElements.define(name, first);
      expect(() => customElements.define(name, make())).not.toThrow();
      expect(customElements.get(name)).toBe(first);
    }
  });

  it("première définition de nos éléments : enregistrée normalement", () => {
    const ctor = make();
    customElements.define("dc-guard-new", ctor);
    expect(customElements.get("dc-guard-new")).toBe(ctor);
    expect(document.createElement("dc-guard-new")).toBeInstanceOf(ctor);
  });

  it("élément d'un autre (même préfixe ailleurs dans le nom) : l'erreur de redéfinition reste", () => {
    customElements.define("other-dc-guard", make());
    expect(() => customElements.define("other-dc-guard", make())).toThrow();
  });
});
