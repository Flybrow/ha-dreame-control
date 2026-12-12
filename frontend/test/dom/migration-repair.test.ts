// @vitest-environment happy-dom
// Carte de bascule : rien à proposer (carte masquée), aperçu de la bascule (entités sans
// équivalent, détail des renommages), et reprise de la correction des automatisations après
// la bascule (corriger, ignorer — ignorée, elle ne revient pas —, correction en attente oubliée).

import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { loadLanguage } from "../../src/i18n";
import "../../src/views/migration-card";
import { settle } from "./helpers";
import { FR, buttonText, entity, fakeDevice, fakeHass, fr } from "./fake-hass";

type Card = HTMLElement & { updateComplete: Promise<boolean> };

/** Programmation qui appelle encore une action de Dreame Vacuum sur ce robot : réécrite. */
const FIXABLE = {
  id: "dc_cuisine",
  alias: "Cuisine",
  triggers: [{ trigger: "time", at: "10:00:00" }],
  actions: [{ action: "dreame_vacuum.vacuum_clean_segment", target: { entity_id: "vacuum.robot" }, data: { segments: [1] } }],
};
/** Action de Dreame Vacuum sans équivalent : à corriger à la main. */
const MANUAL = { id: "dc_manuelle", alias: "Manuelle", triggers: [], actions: [{ action: "dreame_vacuum.inconnue", target: { entity_id: "vacuum.robot" } }] };
const CONFIGS: Record<string, Record<string, unknown>> = { dc_cuisine: FIXABLE, dc_manuelle: MANUAL };

interface Options {
  plan?: unknown;
  automations?: string[];
  admin?: boolean;
  /** Réponse à la relecture d'une automatisation avant sa correction. */
  get?: (id: string) => unknown;
  registry?: unknown;
}

const mount = async (opts: Options = {}) => {
  const ids = opts.automations ?? ["dc_cuisine", "dc_manuelle"];
  const fake = fakeHass({
    admin: opts.admin,
    states: [entity("vacuum.robot", "docked"), ...ids.map((id) => entity(`automation.${id}`, "on", { id, friendly_name: CONFIGS[id].alias as string }))],
    ws: {
      "dreame_control/migration/plan": opts.plan ?? { available: false },
      "search/related": { automation: ids.map((id) => `automation.${id}`) },
      "config/entity_registry/list": opts.registry ?? [],
    },
    callApi: async (method: string, path: string) => {
      const id = decodeURIComponent(path.split("/").pop()!);
      if (method !== "GET") return null;
      return opts.get ? opts.get(id) : structuredClone(CONFIGS[id]);
    },
  });
  (fake.hass as { services?: unknown }).services = { dreame_control: { vacuum_clean_segment: {} } };
  const el = document.createElement("dc-migration-card") as Card;
  Object.assign(el, { hass: fake.hass, device: fakeDevice({ vacuum: { vacuum: "vacuum.robot" } }, { device_ids: ["d1"] }) });
  document.body.append(el);
  await settle(el, 10);
  return { el, ...fake };
};
const root = (el: Card) => el.shadowRoot!;
const posts = (callApi: ReturnType<typeof fakeHass>["callApi"]) => callApi.mock.calls.filter(([method]) => method === "POST");

beforeAll(() => loadLanguage(FR));
afterEach(() => {
  document.body.innerHTML = "";
  localStorage.clear();
  vi.unstubAllGlobals();
});

describe("bascule : rien à proposer", () => {
  it("pas de Dreame Vacuum ni d'automatisation à corriger : carte masquée", async () => {
    const { el } = await mount({ automations: [] });
    expect(el.hasAttribute("hidden")).toBe(true);
    expect(root(el).textContent!.trim()).toBe("");
  });

  it("plan illisible : traité comme « pas de Dreame Vacuum »", async () => {
    const { el } = await mount({ plan: () => Promise.reject(new Error("x")), automations: [] });
    expect(el.hasAttribute("hidden")).toBe(true);
  });

  it("non-administrateur : rien demandé au serveur", async () => {
    const { el, callWS } = await mount({ admin: false });
    expect(callWS).not.toHaveBeenCalled();
    expect(el.hasAttribute("hidden")).toBe(true);
  });
});

describe("bascule : aperçu", () => {
  const PLAN = {
    available: true,
    source_title: "Dreame Vacuum (salon)",
    renames: [{ key: "vacuum", from: "vacuum.robot_2", to: "vacuum.robot" }],
    unmatched: ["sensor.robot_2_camera", "switch.robot_2_x"],
  };

  it("entités sans équivalent listées ; détail des renommages à la demande", async () => {
    const { el } = await mount({ plan: PLAN, automations: [] });
    expect(el.hasAttribute("hidden")).toBe(false);
    expect(root(el).textContent).toContain(fr("migration_unmatched", { count: 2 }));
    expect(root(el).textContent).toContain("sensor.robot_2_camera");
    expect(root(el).textContent).not.toContain("vacuum.robot_2 →");
    buttonText(root(el), fr("migration_show"))!.click();
    await settle(el);
    expect(root(el).textContent).toContain("vacuum.robot_2 → vacuum.robot");
    buttonText(root(el), fr("migration_hide"))!.click();
    await settle(el);
    expect(root(el).textContent).not.toContain("vacuum.robot_2 →");
  });

  it("registre des entités illisible : la bascule reste proposée", async () => {
    const { el } = await mount({ plan: PLAN, automations: [], registry: () => Promise.reject(new Error("x")) });
    expect(buttonText(root(el), fr("migration_run"))!.disabled).toBe(false);
  });
});

describe("bascule faite : reprise de la correction", () => {
  it("automatisations à corriger et à reprendre à la main : nommées, deux choix", async () => {
    const { el } = await mount();
    expect(root(el).querySelector("h3")!.textContent).toBe(fr("migration_repair_title"));
    expect(root(el).textContent).toContain(fr("migration_automations", { count: 1 }));
    expect(root(el).textContent).toContain(fr("migration_automations_manual", { count: 1 }));
    expect(root(el).textContent).toContain("Cuisine");
    expect(root(el).textContent).toContain("Manuelle");
    expect(buttonText(root(el), fr("migration_repair_run"))).toBeDefined();
    expect(buttonText(root(el), fr("migration_repair_dismiss"))).toBeDefined();
  });

  it("à la main seulement (rien à corriger automatiquement) : pas de reprise proposée", async () => {
    const { el } = await mount({ automations: ["dc_manuelle"] });
    expect(el.hasAttribute("hidden")).toBe(true);
  });

  it("corriger : relue puis réécrite vers Dreame Control ; compte rendu (une reste à la main)", async () => {
    const { el, callApi } = await mount();
    buttonText(root(el), fr("migration_repair_run"))!.click();
    await settle(el, 10);
    const written = posts(callApi);
    expect(written.map(([, path]) => path)).toEqual(["config/automation/config/dc_cuisine"]);
    expect((written[0][2] as typeof FIXABLE).actions[0].action).toBe("dreame_control.vacuum_clean_segment");
    const status = root(el).querySelector('[role="status"]')!;
    expect(status.textContent).toBe(fr("migration_automations_done", { count: 1, failed: 0, manual: 1 }));
    expect(status.classList.contains("error")).toBe(true);
    expect(buttonText(root(el), fr("migration_repair_run"))).toBeUndefined();
  });

  it("relecture juste avant la correction impossible : rien écrit, échec compté", async () => {
    const reads: Record<string, number> = {};
    // Première lecture (liste) réussie, la relecture avant d'écrire échoue.
    const get = (id: string) => {
      reads[id] = (reads[id] ?? 0) + 1;
      return reads[id] === 1 ? structuredClone(CONFIGS[id]) : Promise.reject({ status_code: 500, message: "erreur" });
    };
    const { el, callApi } = await mount({ get });
    buttonText(root(el), fr("migration_repair_run"))!.click();
    await settle(el, 10);
    expect(posts(callApi)).toEqual([]);
    expect(root(el).querySelector('[role="status"]')!.textContent).toBe(fr("migration_automations_done", { count: 0, failed: 1, manual: 1 }));
  });

  it("ignorer : carte fermée, et elle ne revient pas pour les mêmes automatisations", async () => {
    const { el } = await mount();
    buttonText(root(el), fr("migration_repair_dismiss"))!.click();
    await settle(el);
    expect(el.hasAttribute("hidden")).toBe(true);
    document.body.innerHTML = "";
    const { el: again } = await mount();
    expect(again.hasAttribute("hidden")).toBe(true);
  });
});
