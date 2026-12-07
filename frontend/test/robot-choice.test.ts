// Robot choisi avec le sélecteur d'une carte : mémorisé, sauf si le sélecteur est désactivé.

import { beforeEach, describe, expect, it } from "vitest";
import type { DeviceInfo } from "../src/api";
import { RobotChoice } from "../src/card/robot-choice";

const store = new Map<string, string>();
(globalThis as { localStorage?: unknown }).localStorage = {
  getItem: (k: string) => store.get(k) ?? null,
  setItem: (k: string, v: string) => void store.set(k, v),
  removeItem: (k: string) => void store.delete(k),
};

const robot = (entry_id: string) => ({ entry_id, name: entry_id }) as DeviceInfo;
const robots = [robot("A"), robot("B")];

beforeEach(() => store.clear());

describe("RobotChoice", () => {
  it("le choix fait au sélecteur est retenu", () => {
    const choice = new RobotChoice("card", () => undefined);
    choice.load("A");
    choice.choose("B");
    const again = new RobotChoice("card", () => undefined);
    again.load("A");
    expect(again.pick(robots)?.entry_id).toBe("B");
  });

  it("sélecteur désactivé : le robot configuré, sans effacer le choix des autres cartes", () => {
    const choice = new RobotChoice("card", () => undefined);
    choice.load("A");
    choice.choose("B");
    const configured = new RobotChoice("card", () => undefined);
    configured.load("A", false);
    expect(configured.pick(robots)?.entry_id).toBe("A");
    // Une autre carte (même type, même robot par défaut) avec sélecteur garde son choix.
    const other = new RobotChoice("card", () => undefined);
    other.load("A");
    expect(other.pick(robots)?.entry_id).toBe("B");
  });
});
