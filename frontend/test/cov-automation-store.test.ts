// @vitest-environment happy-dom
// Programmations : accès à Home Assistant (tri, liste complète, rangement par étiquette et
// catégorie après enregistrement, suppression, ouverture dans l'éditeur de HA).

import { afterEach, describe, expect, it, vi } from "vitest";
import type { DeviceInfo } from "../src/api";
import type { HomeAssistant } from "../src/ha-types";
import {
  buildConfig,
  deleteAutomation,
  listAllAutomations,
  listRobotAutomations,
  newAutomationId,
  newSchedule,
  openInHa,
  ORGANISE_ENTITY_NOT_FOUND,
  saveAutomation,
} from "../src/views/automations";

const targets = { vacuum: "vacuum.robot" };
const cfg = (id: string, name: string, time: string, timeEnabled = true) =>
  buildConfig({ ...newSchedule(), name, time, timeEnabled }, targets, id, "Robot") as Record<string, any>;

type Ws = (msg: Record<string, any>) => unknown;

/** Faux HA : réponses WebSocket et REST par fonction, appels enregistrés. */
const makeHass = (opts: { admin?: boolean; states?: Record<string, any>; ws: Ws; api?: (method: string, path: string, data?: unknown) => unknown }) => {
  const ws: Array<Record<string, any>> = [];
  const api: string[] = [];
  const hass = {
    user: { is_admin: opts.admin ?? true },
    states: opts.states ?? {},
    callWS: async (msg: Record<string, any>) => {
      ws.push(msg);
      return opts.ws(msg);
    },
    callApi: async (method: string, path: string, data?: unknown) => {
      api.push(`${method} ${path}`);
      return opts.api ? opts.api(method, path, data) : undefined;
    },
  } as unknown as HomeAssistant;
  return { hass, ws, api };
};

const autoState = (entityId: string, id: string | undefined, extra: Record<string, any> = {}) => ({
  entity_id: entityId,
  state: "on",
  attributes: { ...(id ? { id } : {}), ...extra },
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("liste des automatisations du robot", () => {
  it("triées par première heure, sans heure à la fin, puis par nom ; sans appareil : vide", async () => {
    const configs: Record<string, Record<string, any>> = {
      a: cfg("a", "Zèbre", "08:00"),
      b: cfg("b", "Alpha", "08:00"),
      c: cfg("c", "Tôt", "06:30"),
      d: cfg("d", "Sans heure", "05:00", false),
    };
    const states = Object.fromEntries(Object.keys(configs).map((k) => [`automation.${k}`, autoState(`automation.${k}`, k)]));
    const { hass } = makeHass({
      states,
      ws: (msg) => (msg.type === "search/related" ? { automation: Object.keys(states) } : null),
      api: (_m, path) => configs[path.split("/").pop()!],
    });
    const items = await listRobotAutomations(hass, { entry_id: "e", device_ids: ["d1"], entities: {} } as unknown as DeviceInfo);
    // Les noms viennent de la configuration (pas de nom convivial dans l'état).
    expect(items.map((i) => i.name)).toEqual(["Tôt", "Alpha", "Zèbre", "Sans heure"]);
    // Lues dans le fichier de l'éditeur : modifiables par l'éditeur simple.
    expect(items.slice(0, 3).every((i) => i.simple)).toBe(true);
    const none = await listRobotAutomations(hass, { entry_id: "e", entities: {} } as unknown as DeviceInfo);
    expect(none).toEqual([]);
  });

  it("appareil sans automatisation liée ; config illisible : nom = identifiant d'entité", async () => {
    const { hass } = makeHass({
      states: { "automation.x": { entity_id: "automation.x", state: "off", attributes: {} } },
      ws: (msg) => {
        if (msg.type === "search/related") return msg.item_id === "d1" ? { automation: ["automation.x"] } : {};
        throw new Error("refusé");
      },
    });
    const items = await listRobotAutomations(hass, { entry_id: "e", device_ids: ["d1", "d2"], entities: {} } as unknown as DeviceInfo);
    expect(items).toHaveLength(1);
    expect(items[0]).toMatchObject({ entityId: "automation.x", name: "automation.x", enabled: false, config: undefined, simple: undefined });
  });

  it("non-administrateur : nom du serveur, puis alias, puis identifiant ; sans id : pas d'éditeur simple", async () => {
    const { hass } = makeHass({
      admin: false,
      states: { "automation.a": autoState("automation.a", "a", { last_triggered: "2026-12-01T08:00:00" }) },
      ws: () => ({
        automations: [
          { entity_id: "automation.a", config: null },
          { entity_id: "automation.b", name: "Nom serveur", config: { alias: "Alias" } },
          { entity_id: "automation.c", config: { alias: "Alias C" } },
          { entity_id: "automation.d" },
        ],
      }),
    });
    const items = await listRobotAutomations(hass, { entry_id: "e", entities: {} } as unknown as DeviceInfo);
    const byEntity = Object.fromEntries(items.map((i) => [i.entityId, i]));
    expect(byEntity["automation.a"]).toMatchObject({ id: "a", name: "automation.a", enabled: true, lastTriggered: "2026-12-01T08:00:00", simple: undefined });
    expect(byEntity["automation.b"]).toMatchObject({ name: "Nom serveur", enabled: false, simple: undefined });
    expect(byEntity["automation.c"].name).toBe("Alias C");
    expect(byEntity["automation.d"].name).toBe("automation.d");
  });
});

describe("toutes les automatisations de HA", () => {
  it("seulement les entités automation., config du fichier ou de l'entité", async () => {
    const { hass, api } = makeHass({
      states: {
        "automation.fichier": autoState("automation.fichier", "f1", { friendly_name: "Fichier" }),
        "automation.yaml": autoState("automation.yaml", undefined),
        "light.salon": { entity_id: "light.salon", state: "on", attributes: {} },
      },
      ws: (msg) => (msg.type === "automation/config" ? { config: { alias: "Depuis YAML", id: "y1" } } : null),
      api: () => ({ alias: "Depuis fichier" }),
    });
    const all = await listAllAutomations(hass);
    expect(all).toEqual([
      { entityId: "automation.fichier", id: "f1", name: "Fichier", config: { alias: "Depuis fichier", id: "f1" } },
      { entityId: "automation.yaml", id: "y1", name: "Depuis YAML", config: { alias: "Depuis YAML", id: "y1" } },
    ]);
    // Fichier lu seulement pour celle qui a un identifiant sûr.
    expect(api).toEqual(["GET config/automation/config/f1"]);
  });
});

describe("enregistrement et rangement", () => {
  const registryEntry = (labels?: string[], categories?: Record<string, string | null>) => ({
    entity_id: "automation.matin",
    platform: "automation",
    unique_id: "dc1",
    labels,
    categories,
  });

  it("étiquette et catégorie créées si absentes, ajoutées à l'entrée (autres étiquettes gardées)", async () => {
    const { hass, ws, api } = makeHass({
      states: { "automation.matin": autoState("automation.matin", "dc1") },
      ws: (msg) => {
        switch (msg.type) {
          case "config/label_registry/list":
            return [{ label_id: "autre", name: "Autre" }];
          case "config/label_registry/create":
            return { label_id: "lbl_dc" };
          case "config/category_registry/list":
            return [];
          case "config/category_registry/create":
            return { category_id: "cat_dc" };
          case "config/entity_registry/get":
            return registryEntry(["perso"], { script: "x" });
          default:
            return null;
        }
      },
    });
    const err = await saveAutomation(hass, { id: "dc1", alias: "Matin" });
    expect(err).toBeUndefined();
    expect(api).toEqual(["POST config/automation/config/dc1"]);
    expect(ws.find((m) => m.type === "config/label_registry/create")).toMatchObject({ name: "Dreame Control", icon: "mdi:robot-vacuum" });
    expect(ws.find((m) => m.type === "config/category_registry/create")).toMatchObject({ scope: "automation", name: "Dreame Control" });
    expect(ws.find((m) => m.type === "config/entity_registry/get")).toMatchObject({ entity_id: "automation.matin" });
    expect(ws.find((m) => m.type === "config/entity_registry/update")).toEqual({
      type: "config/entity_registry/update",
      entity_id: "automation.matin",
      labels: ["perso", "lbl_dc"],
      categories: { script: "x", automation: "cat_dc" },
    });
  });

  it("déjà rangée (étiquette et catégorie) : aucune mise à jour du registre", async () => {
    const { hass, ws } = makeHass({
      states: { "automation.matin": autoState("automation.matin", "dc1") },
      ws: (msg) => {
        switch (msg.type) {
          case "config/label_registry/list":
            return [{ label_id: "lbl_dc", name: "Dreame Control" }];
          case "config/category_registry/list":
            return [{ category_id: "cat_dc", name: "Dreame Control" }];
          case "config/entity_registry/get":
            return registryEntry(["lbl_dc"], { automation: "autre_categorie" });
          default:
            return null;
        }
      },
    });
    expect(await saveAutomation(hass, { id: "dc1" })).toBeUndefined();
    expect(ws.some((m) => m.type.endsWith("/create"))).toBe(false);
    expect(ws.some((m) => m.type === "config/entity_registry/update")).toBe(false);
  });

  it("entité pas encore dans les états : retrouvée dans le registre complet (11e essai), états à jour relus", async () => {
    vi.useFakeTimers();
    let registryReads = 0;
    const current = vi.fn(() => undefined);
    const { hass, ws } = makeHass({
      states: {},
      ws: (msg) => {
        switch (msg.type) {
          case "config/label_registry/list":
            return [{ label_id: "lbl_dc", name: "Dreame Control" }];
          case "config/category_registry/list":
            return [{ category_id: "cat_dc", name: "Dreame Control" }];
          case "config/entity_registry/list":
            registryReads++;
            return [{ entity_id: "automation.autre", platform: "automation", unique_id: "zz" }, registryEntry(undefined, undefined)];
          default:
            return null;
        }
      },
    });
    const done = saveAutomation(hass, { id: "dc1" }, current);
    await vi.advanceTimersByTimeAsync(6000);
    expect(await done).toBeUndefined();
    expect(registryReads).toBe(1);
    expect(current).toHaveBeenCalled();
    expect(ws.find((m) => m.type === "config/entity_registry/update")).toEqual({
      type: "config/entity_registry/update",
      entity_id: "automation.matin",
      labels: ["lbl_dc"],
      categories: { automation: "cat_dc" },
    });
  });

  it("entité jamais apparue : message « introuvable » après 20 essais (registre relu deux fois)", async () => {
    vi.useFakeTimers();
    let registryReads = 0;
    const { hass } = makeHass({
      states: {},
      ws: (msg) => {
        switch (msg.type) {
          case "config/label_registry/list":
            return [{ label_id: "lbl_dc", name: "Dreame Control" }];
          case "config/category_registry/list":
            return [{ category_id: "cat_dc", name: "Dreame Control" }];
          case "config/entity_registry/list":
            registryReads++;
            return [];
          default:
            return null;
        }
      },
    });
    const done = saveAutomation(hass, { id: "dc1" });
    await vi.advanceTimersByTimeAsync(11000);
    expect(await done).toBe(ORGANISE_ENTITY_NOT_FOUND);
    expect(registryReads).toBe(2);
  });

  it("rangement en erreur : message rendu, sans exception (l'automatisation est enregistrée)", async () => {
    const { hass, api } = makeHass({
      ws: () => {
        throw { message: "registre indisponible" };
      },
    });
    expect(await saveAutomation(hass, { id: "dc1" })).toBe("registre indisponible");
    expect(api).toEqual(["POST config/automation/config/dc1"]);
    // Erreur sans message : texte de l'erreur.
    const { hass: hass2 } = makeHass({
      ws: () => {
        throw "panne";
      },
    });
    expect(await saveAutomation(hass2, { id: "dc1" })).toBe("panne");
  });
});

describe("suppression, identifiants, ouverture dans HA", () => {
  it("suppression : DELETE avec identifiant encodé", async () => {
    const { hass, api } = makeHass({ ws: () => null });
    await deleteAutomation(hass, "a b");
    expect(api).toEqual(["DELETE config/automation/config/a%20b"]);
  });

  it("identifiants distincts dans la même milliseconde", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-12T10:00:00Z"));
    const a = newAutomationId();
    const b = newAutomationId();
    expect(a).not.toBe(b);
    expect(a).toMatch(/^dreame_control_[a-z0-9]+_[a-z0-9]+$/);
  });

  it("ouverture : éditeur de l'automatisation, ou tableau de bord sans identifiant", () => {
    const events: string[] = [];
    const listener = () => events.push(location.pathname);
    window.addEventListener("location-changed", listener);
    try {
      openInHa("dc 1");
      openInHa();
    } finally {
      window.removeEventListener("location-changed", listener);
    }
    expect(events).toEqual(["/config/automation/edit/dc%201", "/config/automation/dashboard"]);
  });
});
