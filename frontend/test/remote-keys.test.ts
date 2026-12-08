// Télécommande au clavier : flèches, et W A S D par position (Z Q S D en AZERTY).

import { describe, expect, it } from "vitest";
import { keyDirection, remoteDirection } from "../src/views/remote-control";

const key = (key: string, code: string, mods: Partial<Record<"ctrlKey" | "altKey" | "metaKey", boolean>> = {}) => ({
  key,
  code,
  ctrlKey: false,
  altKey: false,
  metaKey: false,
  ...mods,
});

describe("remoteDirection", () => {
  it("drives with the arrows", () => {
    expect(remoteDirection(key("ArrowUp", "ArrowUp"))).toEqual({ x: 0, y: -70 });
    expect(remoteDirection(key("ArrowLeft", "ArrowLeft"))).toEqual({ x: -70, y: 0 });
  });

  it("drives with the keys at the W A S D positions, whatever the layout", () => {
    // AZERTY : la touche « z » est à la place du W.
    expect(remoteDirection(key("z", "KeyW"))).toEqual({ x: 0, y: -70 });
    expect(remoteDirection(key("q", "KeyA"))).toEqual({ x: -70, y: 0 });
    expect(remoteDirection(key("s", "KeyS"))).toEqual({ x: 0, y: 70 });
    expect(remoteDirection(key("d", "KeyD"))).toEqual({ x: 70, y: 0 });
  });

  it("still stops when the key is released while Ctrl or Alt is held", () => {
    // Le relâchement utilise keyDirection, sans filtre des modificateurs.
    expect(keyDirection(key("z", "KeyW", { ctrlKey: true }))).toEqual({ x: 0, y: -70 });
    expect(keyDirection(key("ArrowUp", "ArrowUp", { altKey: true }))).toEqual({ x: 0, y: -70 });
  });

  it("ignores other keys and shortcuts", () => {
    expect(remoteDirection(key("e", "KeyE"))).toBeUndefined();
    expect(remoteDirection(key("s", "KeyS", { ctrlKey: true }))).toBeUndefined();
    expect(remoteDirection(key("ArrowUp", "ArrowUp", { altKey: true }))).toBeUndefined();
  });
});
