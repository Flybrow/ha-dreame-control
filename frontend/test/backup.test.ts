// Import d'une sauvegarde : l'étage est toujours annoncé au serveur.

import { describe, expect, it } from "vitest";
import { keepSuction, zonesFloor } from "../src/views/backup-rules";

describe("zonesFloor", () => {
  it("carte chargée : l'étage affiché", () => {
    expect(zonesFloor(3, 17)).toBe(3);
  });

  it("carte pas encore chargée : l'étage du fichier (le serveur refuse un autre étage)", () => {
    expect(zonesFloor(undefined, 3)).toBe(3);
  });

  it("ancienne sauvegarde sans carte et carte non chargée : rien à annoncer", () => {
    expect(zonesFloor(undefined, null)).toBeUndefined();
  });
});

describe("keepSuction", () => {
  it("garde une puissance connue du robot, écarte une inconnue", () => {
    expect(keepSuction("turbo", ["quiet", "turbo"])).toBe("turbo");
    expect(keepSuction("max_plus", ["quiet", "turbo"])).toBeNull();
  });

  it("options inconnues (robot hors ligne) : rien n'est effacé", () => {
    expect(keepSuction("turbo", [])).toBe("turbo");
    expect(keepSuction(null, [])).toBeNull();
  });
});
