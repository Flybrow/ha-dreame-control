// Programmations : accès à Home Assistant (liste, lecture, enregistrement, rangement).

import { DOMAIN, isAdmin, type DeviceInfo } from "../api";
import type { HomeAssistant } from "../ha-types";
import { isSafeId, LABEL_NAME, type RobotAutomation, type SimpleSchedule } from "./automation-model";
import { parseConfig, parseEditable } from "./automation-parse";


// --- Accès à Home Assistant -----------------------------------------------------

const sortAutomations = (list: RobotAutomation[]) =>
  list.sort((a, b) => sortTime(a.simple ?? a.editable?.schedule).localeCompare(sortTime(b.simple ?? b.editable?.schedule)) || a.name.localeCompare(b.name));

/** Heure de tri : la première heure fixe ; sans heure (autres déclencheurs) après les autres. */
const sortTime = (s?: SimpleSchedule) => (s?.timeEnabled ? [s.time, ...s.extraTimes].sort()[0] : "99");

/**
 * Non-administrateur : `automation/config` et l'API du fichier lui sont refusés par HA. Le
 * serveur de Dreame Control lui donne (en lecture seule) la configuration des seules
 * automatisations liées au robot : heure, résumé, prochaine exécution et protection d'étage
 * de « Lancer maintenant » restent justes. Rien n'est modifiable pour lui.
 */
const listRobotAutomationsReadOnly = async (hass: HomeAssistant, device: DeviceInfo): Promise<RobotAutomation[]> => {
  const { automations } = await hass.callWS<{
    automations: Array<{ entity_id: string; id?: string | null; name?: string; config?: Record<string, any> | null; agenda?: Record<string, any> }>;
  }>({ type: `${DOMAIN}/schedules/list`, entry_id: device.entry_id });
  return sortAutomations(
    automations.map((a) => {
      const state = hass.states[a.entity_id];
      const config = a.config ?? undefined;
      return {
        entityId: a.entity_id,
        id: config?.id ?? a.id ?? state?.attributes.id,
        name: state?.attributes.friendly_name ?? a.name ?? config?.alias ?? a.entity_id,
        enabled: state?.state === "on",
        lastTriggered: state?.attributes.last_triggered ?? undefined,
        config,
        agenda: a.agenda,
        simple: config?.id ? parseConfig(config) : undefined,
      };
    }),
  );
};

/** Toutes les automatisations liées au robot (appareils Dreame Control et Dreame Vacuum). */
export const listRobotAutomations = async (hass: HomeAssistant, device: DeviceInfo): Promise<RobotAutomation[]> => {
  if (!isAdmin(hass)) return listRobotAutomationsReadOnly(hass, device);
  // Requêtes lancées en parallèle (une par appareil, puis une par automatisation).
  const related = await Promise.all(
    (device.device_ids ?? []).map((deviceId) =>
      hass.callWS<Record<string, string[]>>({ type: "search/related", item_type: "device", item_id: deviceId }),
    ),
  );
  const ids = [...new Set(related.flatMap((r) => r.automation ?? []))];
  const sources = await Promise.all(ids.map((entityId) => readAutomationSource(hass, entityId)));
  const result: RobotAutomation[] = ids.map((entityId, i) => {
    const state = hass.states[entityId];
    const { config, fromFile } = sources[i];
    return {
      entityId,
      id: config?.id ?? state?.attributes.id,
      name: state?.attributes.friendly_name ?? config?.alias ?? entityId,
      enabled: state?.state === "on",
      lastTriggered: state?.attributes.last_triggered ?? undefined,
      config,
      // Sans id (automatisation YAML), ou absente du fichier de l'éditeur (paquet YAML avec id) :
      // l'éditeur simple créerait un doublon dans automations.yaml. Modifiable dans HA seulement.
      simple: config?.id && fromFile ? parseConfig(config) : undefined,
      // Complétée dans HA (déclencheurs ou conditions ajoutés) : bases modifiables, ajouts gardés.
      editable: config?.id && fromFile ? parseEditable(config) : undefined,
    };
  });
  return sortAutomations(result);
};

/**
 * Toutes les automatisations de Home Assistant (configuration comprise). Pour reprendre la
 * correction d'une bascule : celles qui visent un identifiant disparu ne sont plus liées au
 * robot, `search/related` ne les trouve plus.
 */
export const listAllAutomations = async (hass: HomeAssistant): Promise<Array<{ entityId: string; id?: string; name: string; config?: Record<string, any> }>> => {
  const ids = Object.keys(hass.states).filter((e) => e.startsWith("automation."));
  const sources = await Promise.all(ids.map((entityId) => readAutomationSource(hass, entityId)));
  return ids.map((entityId, i) => {
    const state = hass.states[entityId];
    const config = sources[i].config;
    return { entityId, id: config?.id ?? state?.attributes.id, name: state?.attributes.friendly_name ?? config?.alias ?? entityId, config };
  });
};

/**
 * Configuration d'une automatisation. Juste après un enregistrement, HA recharge ses
 * automatisations en tâche de fond : la config chargée par l'entité (automation/config)
 * peut encore être l'ancienne. Celle du fichier (config/automation/config/<id>) est à jour ;
 * repli sur l'entité pour les automatisations hors de l'éditeur (YAML, paquets).
 */
export const readAutomationConfig = async (hass: HomeAssistant, entityId: string): Promise<Record<string, any> | undefined> =>
  (await readAutomationSource(hass, entityId)).config;

/**
 * Configuration et provenance : `fromFile` si elle vient du fichier de l'éditeur de HA
 * (automations.yaml), seule source que l'éditeur simple peut réécrire sans créer de doublon.
 * Le fichier n'est lu que par un administrateur : pour les autres, l'API répond 401, et HA
 * compte chaque 401 comme une connexion ratée (notifications, voire bannissement de l'IP).
 */
const readAutomationSource = async (
  hass: HomeAssistant,
  entityId: string,
): Promise<{ config?: Record<string, any>; fromFile: boolean }> => {
  const id = hass.states[entityId]?.attributes.id;
  if (isSafeId(id) && isAdmin(hass)) {
    try {
      const config = await hass.callApi<Record<string, any>>("GET", `config/automation/config/${encodeURIComponent(id)}`);
      if (config && typeof config === "object") return { config: { ...config, id: config.id ?? id }, fromFile: true };
    } catch {
      // Absente du fichier de l'éditeur : config chargée par l'entité.
    }
  }
  const config = await hass
    .callWS<{ config: Record<string, any> }>({ type: "automation/config", entity_id: entityId })
    .then((r) => r.config)
    .catch(() => undefined);
  return { config, fromFile: false };
};

/** Étiquette et catégorie « Dreame Control » (créées si besoin). */
const ensureOrganisation = async (hass: HomeAssistant): Promise<{ label: string; category: string }> => {
  const labels = await hass.callWS<Array<{ label_id: string; name: string }>>({ type: "config/label_registry/list" });
  const label =
    labels.find((l) => l.name === LABEL_NAME)?.label_id ??
    (await hass.callWS<{ label_id: string }>({ type: "config/label_registry/create", name: LABEL_NAME, icon: "mdi:robot-vacuum" })).label_id;
  const categories = await hass.callWS<Array<{ category_id: string; name: string }>>({ type: "config/category_registry/list", scope: "automation" });
  const category =
    categories.find((c) => c.name === LABEL_NAME)?.category_id ??
    (await hass.callWS<{ category_id: string }>({ type: "config/category_registry/create", scope: "automation", name: LABEL_NAME, icon: "mdi:robot-vacuum" })).category_id;
  return { label, category };
};

interface RegistryEntry {
  entity_id: string;
  platform: string;
  unique_id: string;
  labels?: string[];
  categories?: Record<string, string | null>;
}

/**
 * Attend l'entrée de registre d'une automatisation qui vient d'être enregistrée.
 * L'entité est repérée dans les états à jour (`current`, l'objet hass reçu à l'appel
 * ne change plus), puis lue seule avec entity_registry/get. Relecture complète du
 * registre seulement en dernier recours.
 */
const waitForEntry = async (hass: HomeAssistant, id: string, current?: () => HomeAssistant | undefined): Promise<RegistryEntry | undefined> => {
  for (let i = 0; i < 20; i++) {
    const states = (current?.() ?? hass).states;
    const entityId = Object.keys(states).find((e) => e.startsWith("automation.") && states[e].attributes.id === id);
    if (entityId) return hass.callWS<RegistryEntry>({ type: "config/entity_registry/get", entity_id: entityId });
    if (i === 10 || i === 19) {
      const entries = await hass.callWS<RegistryEntry[]>({ type: "config/entity_registry/list" });
      const found = entries.find((e) => e.platform === "automation" && e.unique_id === id);
      if (found) return found;
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  return undefined;
};

/** Rangement impossible : l'entité de l'automatisation n'est pas (encore) apparue. */
export const ORGANISE_ENTITY_NOT_FOUND = "automation entity not found";

/**
 * Range l'automatisation : étiquette « Dreame Control » ajoutée (les autres sont
 * gardées) et catégorie « Dreame Control » si elle n'en a pas déjà une.
 * @returns message d'erreur si le rangement a échoué (l'automatisation, elle, est enregistrée).
 */
const organise = async (hass: HomeAssistant, id: string, current?: () => HomeAssistant | undefined): Promise<string | undefined> => {
  try {
    const { label, category } = await ensureOrganisation(hass);
    const entry = await waitForEntry(hass, id, current);
    if (!entry) return ORGANISE_ENTITY_NOT_FOUND;
    const labels = entry.labels ?? [];
    const update: Record<string, unknown> = {};
    if (!labels.includes(label)) update.labels = [...labels, label];
    if (!entry.categories?.automation) update.categories = { ...entry.categories, automation: category };
    if (Object.keys(update).length) {
      await hass.callWS({ type: "config/entity_registry/update", entity_id: entry.entity_id, ...update });
    }
    return undefined;
  } catch (err) {
    return (err as { message?: string })?.message ?? String(err);
  }
};

/**
 * Enregistre puis range l'automatisation (à chaque enregistrement : rattrape
 * celles qui n'ont pas encore l'étiquette ou la catégorie).
 * @returns message si le rangement a échoué ; l'automatisation est enregistrée quand même
 *   (pas d'exception : un nouvel essai créerait un doublon).
 */
export const saveAutomation = async (
  hass: HomeAssistant,
  config: Record<string, unknown>,
  current?: () => HomeAssistant | undefined,
): Promise<string | undefined> => {
  await hass.callApi("POST", `config/automation/config/${encodeURIComponent(String(config.id))}`, config);
  return organise(hass, String(config.id), current);
};

export const deleteAutomation = (hass: HomeAssistant, id: string) =>
  hass.callApi("DELETE", `config/automation/config/${encodeURIComponent(id)}`);

/** Compteur : deux identifiants créés dans la même milliseconde (import) restent distincts. */
let idSeq = 0;
export const newAutomationId = () => `dreame_control_${Date.now().toString(36)}_${(idSeq++).toString(36)}`;

/** Ouvre l'éditeur d'automatisations de HA. */
export const openInHa = (id?: string) => {
  const path = id ? `/config/automation/edit/${encodeURIComponent(id)}` : "/config/automation/dashboard";
  history.pushState(null, "", path);
  window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace: false } }));
};
