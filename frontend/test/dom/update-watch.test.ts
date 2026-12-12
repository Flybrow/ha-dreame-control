// @vitest-environment happy-dom
// Annonce d'une nouvelle version : empreinte du bundle relue au retour sur la page, à la
// reconnexion et périodiquement ; bandeau « Recharger » affiché une seule fois ; HA
// injoignable : rien (nouvel essai plus tard).

import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import type { HomeAssistant } from "../../src/ha-types";
import { loadLanguage } from "../../src/i18n";
import { FR, fr } from "./fake-hass";

type Watch = (hass: HomeAssistant) => void;

/** Réponses successives du serveur (empreinte, ou erreur). */
let replies: Array<string | null | Error>;
let fetchMock: ReturnType<typeof vi.fn>;
let cancel: ReturnType<typeof vi.fn>;
let ready: Array<() => void>;
let interval: Array<() => void>;
let timeouts: Array<{ cb: () => void; ms: number }>;
/** Écouteurs posés sur le document par le module du test (retirés ensuite : un module par test). */
let listeners: Array<[string, EventListenerOrEventListenerObject]>;

const hass = () =>
  ({
    ...FR,
    connection: { addEventListener: (_e: string, cb: () => void) => ready.push(cb), removeEventListener: () => undefined },
  }) as unknown as HomeAssistant;

/** Module neuf à chaque test (sa surveillance ne démarre qu'une fois par page). */
const load = async (): Promise<Watch> => {
  vi.resetModules();
  return (await import("../../src/update-check")).watchUpdates;
};
/** Minuteur réel (window.setTimeout est espionné : le module y programme ses vérifications). */
const realTimeout = setTimeout;
const flush = async () => {
  for (let i = 0; i < 5; i++) await new Promise((r) => realTimeout(r, 0));
};
const toast = () => document.body.querySelector<HTMLElement>('[role="status"]');
const visible = async () => {
  document.dispatchEvent(new Event("visibilitychange"));
  await flush();
};

beforeAll(() => loadLanguage(FR));
beforeEach(() => {
  replies = [];
  ready = [];
  interval = [];
  timeouts = [];
  listeners = [];
  const add = document.addEventListener.bind(document);
  vi.spyOn(document, "addEventListener").mockImplementation((type: string, listener: EventListenerOrEventListenerObject) => {
    listeners.push([type, listener]);
    add(type, listener);
  });
  cancel = vi.fn(async () => undefined);
  fetchMock = vi.fn(async () => {
    const next = replies.shift() ?? null;
    if (next instanceof Error) throw next;
    return { headers: { get: (h: string) => (h === "etag" ? next : null) }, body: { cancel } };
  });
  vi.stubGlobal("fetch", fetchMock);
  vi.spyOn(window, "setInterval").mockImplementation(((cb: () => void) => interval.push(cb)) as unknown as typeof window.setInterval);
  vi.spyOn(window, "setTimeout").mockImplementation(((cb: () => void, ms: number) => {
    timeouts.push({ cb, ms });
    return 0;
  }) as unknown as typeof window.setTimeout);
});
afterEach(() => {
  for (const [type, listener] of listeners) document.removeEventListener(type, listener);
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  document.body.innerHTML = "";
});

describe("surveillance des mises à jour", () => {
  it("lancée une seule fois par page ; empreinte lue sans télécharger le bundle", async () => {
    const watch = await load();
    replies.push('"a"');
    watch(hass());
    watch(hass());
    await flush();
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith("/dreame_control_static/dreame-control.js", { cache: "no-cache" });
    expect(cancel).toHaveBeenCalled();
    expect(interval).toHaveLength(1);
    expect(ready).toHaveLength(1);
  });

  it("retour sur la page, même empreinte : rien ; empreinte changée : bandeau, une seule fois", async () => {
    const watch = await load();
    replies.push('"a"', '"a"', '"b"', '"c"');
    watch(hass());
    await flush();
    await visible();
    expect(toast()).toBeNull();
    await visible();
    expect(toast()!.querySelector("span")!.textContent).toBe(fr("update_available"));
    expect(toast()!.querySelector("button")!.textContent).toBe(fr("reload"));
    await visible();
    expect(document.body.querySelectorAll('[role="status"]')).toHaveLength(1);
  });

  it("page cachée : pas de vérification", async () => {
    const watch = await load();
    replies.push('"a"');
    watch(hass());
    await flush();
    Object.defineProperty(document, "hidden", { configurable: true, get: () => true });
    try {
      await visible();
      expect(fetchMock).toHaveBeenCalledTimes(1);
    } finally {
      delete (document as unknown as { hidden?: boolean }).hidden;
    }
  });

  it("reconnexion à HA : vérification 5 s plus tard ; vérification périodique aussi", async () => {
    const watch = await load();
    replies.push('"a"', '"b"');
    watch(hass());
    await flush();
    ready[0]();
    expect(timeouts.map((t) => t.ms)).toContain(5000);
    timeouts.find((t) => t.ms === 5000)!.cb();
    await flush();
    expect(toast()).not.toBeNull();
    document.body.innerHTML = "";
    // Bandeau déjà proposé : la vérification périodique ne le remet pas.
    replies.push('"c"');
    interval[0]();
    await flush();
    expect(toast()).toBeNull();
  });

  it("HA injoignable au chargement : l'empreinte suivante sert de référence, sans bandeau", async () => {
    const watch = await load();
    replies.push(new Error("hors ligne"), '"b"', new Error("hors ligne"), '"b"', '"c"');
    watch(hass());
    await flush();
    await visible();
    expect(toast()).toBeNull();
    // Nouvel échec : ignoré, pas d'erreur.
    await visible();
    await visible();
    expect(toast()).toBeNull();
    await visible();
    expect(toast()).not.toBeNull();
  });

  it("« Recharger » recharge la page", async () => {
    const reload = vi.fn();
    vi.spyOn(window, "location", "get").mockReturnValue({ ...window.location, reload } as unknown as Location);
    const watch = await load();
    replies.push('"a"', '"b"');
    watch(hass());
    await flush();
    await visible();
    toast()!.querySelector("button")!.click();
    expect(reload).toHaveBeenCalled();
  });
});
