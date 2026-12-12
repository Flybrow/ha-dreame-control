// @vitest-environment happy-dom
// Image de fond avant l'envoi : illisible → erreur dédiée ; petite image d'un format accepté
// envoyée telle quelle ; sinon redessinée (réduite si grande) en PNG pour un plan, en JPEG
// sur fond blanc pour une photo ; adresse temporaire toujours libérée.

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MAX_BYTES, UnreadableImage, prepareImage } from "../../src/views/background-image";

/** Image décodée par le « navigateur » : taille propre, ou échec du décodage. */
let decoded: { width: number; height: number } | "fail";
/** Toiles créées pour réencoder l'image. */
let canvases: Array<{ width: number; height: number; types: string[]; fill: string[]; drawn: number }>;
/** Taille des fichiers produits par la toile (octets), selon le format. */
let encodedSize: Record<string, number | null>;
let revoke: ReturnType<typeof vi.fn<(url: string) => void>>;

beforeEach(() => {
  decoded = { width: 800, height: 600 };
  canvases = [];
  encodedSize = { "image/png": 1000, "image/jpeg": 500 };
  revoke = vi.fn((_url: string) => undefined);
  vi.stubGlobal(
    "Image",
    class {
      src = "";
      get naturalWidth() {
        return decoded === "fail" ? 0 : decoded.width;
      }
      get naturalHeight() {
        return decoded === "fail" ? 0 : decoded.height;
      }
      decode() {
        return decoded === "fail" ? Promise.reject(new Error("decode")) : Promise.resolve();
      }
    },
  );
  vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:image");
  vi.spyOn(URL, "revokeObjectURL").mockImplementation(revoke);
  const create = document.createElement.bind(document);
  vi.spyOn(document, "createElement").mockImplementation(((tag: string) => {
    if (tag !== "canvas") return create(tag);
    const c = { width: 0, height: 0, types: [] as string[], fill: [] as string[], drawn: 0 };
    canvases.push(c);
    return {
      set width(v: number) {
        c.width = v;
      },
      set height(v: number) {
        c.height = v;
      },
      getContext: () => ({
        set fillStyle(v: string) {
          c.fill.push(v);
        },
        fillRect: () => undefined,
        drawImage: () => c.drawn++,
      }),
      toBlob: (cb: (b: Blob | null) => void, type: string) => {
        c.types.push(type);
        const size = encodedSize[type];
        cb(size === null ? null : new Blob([new Uint8Array(size)], { type }));
      },
    };
  }) as typeof document.createElement);
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

const file = (type: string, size = 2000, name = "plan") => new File([new Uint8Array(size)], name, { type });

describe("préparation de l'image de fond", () => {
  it("illisible : erreur « image illisible », adresse temporaire libérée", async () => {
    decoded = "fail";
    await expect(prepareImage(file("image/png"))).rejects.toBeInstanceOf(UnreadableImage);
    expect(revoke).toHaveBeenCalledWith("blob:image");
  });

  it("petite image PNG, JPEG ou GIF : envoyée telle quelle, sans réencodage", async () => {
    for (const type of ["image/png", "image/jpeg", "image/gif"]) {
      const f = file(type, 2000, "salon");
      expect(await prepareImage(f)).toEqual({ blob: f, width: 800, height: 600, name: "salon" });
    }
    expect(canvases).toHaveLength(0);
  });

  it("très grande image : réduite à 3000 px, plan en PNG", async () => {
    decoded = { width: 6000, height: 3000 };
    const out = await prepareImage(file("image/png"));
    expect([out.width, out.height, out.name]).toEqual([3000, 1500, "plan.png"]);
    expect(canvases[0]).toMatchObject({ width: 3000, height: 1500, types: ["image/png"], drawn: 1, fill: [] });
    expect(revoke).toHaveBeenCalled();
  });

  it("photo trop grande : JPEG directement, sur fond blanc (pas de noir à la place de la transparence)", async () => {
    decoded = { width: 4000, height: 3000 };
    const out = await prepareImage(file("image/jpeg"));
    expect(out.name).toBe("plan.jpg");
    expect(canvases[0].types).toEqual(["image/jpeg"]);
    expect(canvases[0].fill).toEqual(["#fff"]);
  });

  it("format non accepté par HA (WebP) ou trop lourd : réencodé même petit", async () => {
    expect((await prepareImage(file("image/webp"))).name).toBe("plan.png");
    expect((await prepareImage(file("image/png", MAX_BYTES + 1))).name).toBe("plan.png");
    expect(canvases.map((c) => [c.width, c.height])).toEqual([
      [800, 600],
      [800, 600],
    ]);
  });

  it("SVG sans taille propre : dessiné en 2000 × 2000", async () => {
    decoded = { width: 0, height: 0 };
    const out = await prepareImage(file("image/svg+xml"));
    expect([out.width, out.height]).toEqual([2000, 2000]);
  });

  it("toile incapable d'encoder (mémoire) : erreur « image illisible »", async () => {
    encodedSize = { "image/png": null, "image/jpeg": null };
    await expect(prepareImage(file("image/webp"))).rejects.toBeInstanceOf(UnreadableImage);
    expect(revoke).toHaveBeenCalled();
  });
});
