// Programmations : modèle de l'éditeur simple du Planning, étages, noms, présence.

import { type ExtraCondition, type ExtraTrigger } from "./schedule-rules";

/** Étiquette et catégorie des programmations dans Home Assistant. */
export const LABEL_NAME = "Dreame Control";

/** Alias de l'action qui applique un réglage du robot. */
export const SETTING_ALIAS = "dc:set:";

/** Liste d'objets (HA accepte aussi un objet seul) ; undefined si un élément n'est pas un objet. */
export const objectList = (value: unknown): Record<string, any>[] | undefined => {
  const list = value == null ? [] : Array.isArray(value) ? value : [value];
  return list.every((v) => !!v && typeof v === "object" && !Array.isArray(v)) ? (list as Record<string, any>[]) : undefined;
};


/** Programmations enregistrées ou supprimées : les vues qui les affichent se rafraîchissent. */
export const SCHEDULES_CHANGED = "dc-schedules-changed";
export const notifySchedulesChanged = () => window.dispatchEvent(new Event(SCHEDULES_CHANGED));

/** Carte affichée : identifiant en direct et étage (carte enregistrée). */
export interface LiveFloor {
  mapId: number;
  floorId: number;
}

/**
 * Étage d'une programmation. La v1.0.0 enregistrait l'identifiant de la carte EN DIRECT
 * (ex. 17) au lieu de l'étage (ex. 3) : sa condition ne pouvait jamais être vraie. Une telle
 * valeur, égale à la carte en direct affichée ET qui n'est l'identifiant d'aucun étage
 * connu du robot (`knownFloors`, attribut `maps` de l'aspirateur), désigne l'étage affiché.
 * Sans liste d'étages connus, on ne réinterprète rien (pas de risque de confondre deux étages).
 */
export const scheduleFloor = (mapId: number | null, live?: LiveFloor, knownFloors?: readonly number[]): number | null =>
  mapId != null &&
  live &&
  live.mapId !== live.floorId &&
  mapId === live.mapId &&
  knownFloors?.length &&
  !knownFloors.includes(mapId)
    ? live.floorId
    : mapId;

/** Nom donné à une programmation sans nom (« Robot cuisine 10:00 »). */
export const defaultScheduleName = (robotName: string, time: string) => `${robotName} ${time}`;

/**
 * Nom du robot pour le nom par défaut : celui de l'appareil (plusieurs robots ne donnent
 * plus des automatisations toutes nommées « Aspirateur 10:00 »), sinon le nom générique.
 */
export const scheduleRobotName = (device: { name?: string } | undefined, fallback: string): string =>
  device?.name?.trim() || fallback;

/**
 * Nom à proposer dans l'éditeur : vide si c'est le nom par défaut de son heure (nom du robot
 * ou ancien nom générique), pour qu'il suive l'heure au prochain enregistrement (sinon
 * « 11:00 · Aspirateur 10:00 »).
 */
export const editableName = (s: SimpleSchedule, robotNames: string | readonly string[]): string =>
  ([] as string[]).concat(robotNames).some((n) => s.name === defaultScheduleName(n, s.time)) ? "" : s.name;

/** Programmations (pièces ou zones) liées à un étage : elles ne partiront plus s'il est supprimé. */
export const schedulesOnFloor = <A extends { simple?: SimpleSchedule; editable?: EditableSchedule }>(items: readonly A[], floorId: number): A[] =>
  items.filter((a) => {
    const s = a.simple ?? a.editable?.schedule;
    return !!s && usesMap(s) && s.mapId === floorId;
  });

/** Identifiants des étages du robot (attribut `maps` de l'aspirateur). */
export const knownFloorsOf = (vacuum?: { attributes: Record<string, unknown> }): number[] =>
  ((vacuum?.attributes.maps as Array<{ id?: unknown }> | undefined) ?? [])
    .map((m) => Number(m?.id))
    .filter((id) => Number.isFinite(id));

/** Identifiant d'automatisation sûr (inséré dans une URL de l'API). */
export const isSafeId = (id: unknown): id is string => typeof id === "string" && /^[a-z0-9_]+$/.test(id);

export type Presence = "any" | "skip" | "wait";

/** Programmation telle que l'éditeur simple la représente. */
export interface SimpleSchedule {
  name: string;
  time: string; // "HH:MM"
  /** Heure fixe : `time` et `extraTimes` déclenchent (sinon seulement les autres déclencheurs). */
  timeEnabled: boolean;
  /** Autres heures, les mêmes jours. */
  extraTimes: string[];
  /** Déclencheurs ajoutés (« Plus de déclencheurs ») : la programmation part au premier. */
  triggers: ExtraTrigger[];
  /** Conditions ajoutées (« Plus de conditions ») : toutes doivent être vraies. */
  conditions: ExtraCondition[];
  /** Jours : ceux de l'heure, et une condition quand d'autres déclencheurs existent. */
  days: number[]; // 0 = lundi … 6 = dimanche
  /** « named » : zones de nettoyage nommées (gardées par HA), désignées par leur nom. */
  mode: "all" | "rooms" | "zone" | "named";
  rooms: number[];
  zones: number[][];
  /** Noms des zones de nettoyage (mode « named ») ; renommer une zone demande de la rechoisir. */
  namedZones: string[];
  repeats: number;
  suction: string | null;
  presence: Presence;
  /**
   * Base de « maison vide » : [] = zone Maison de HA (personnes à la maison), sinon les
   * entités choisies ; null = condition modifiée dans Home Assistant (conservée telle quelle).
   */
  presenceEntities: string[] | null;
  waitHours: number;
  notToday: boolean;
  /** Carte des pièces / zones choisies : la programmation ne part que si elle est sélectionnée. */
  mapId: number | null;
  /**
   * Réglages du robot appliqués juste avant le nettoyage (clé de l'entité : option d'une liste
   * de choix, ou marche / arrêt d'un interrupteur). Absent = inchangé.
   */
  settings: Record<string, string | boolean>;
}

/**
 * Nettoyage complet en plusieurs passages : le robot ne sait répéter que des pièces ; toutes
 * les pièces de l'étage sont alors nettoyées (liste prise à l'enregistrement).
 */
export const allRoomsPasses = (s: Pick<SimpleSchedule, "mode" | "repeats">): boolean => s.mode === "all" && s.repeats > 1;

/** Pièces ou zones d'un étage précis : la programmation ne part que sur cette carte. */
export const usesMap = (s: Pick<SimpleSchedule, "mode" | "repeats">): boolean => s.mode !== "all" || allRoomsPasses(s);

/**
 * Déclencheurs et conditions ajoutés dans l'éditeur de Home Assistant à une programmation du
 * Planning (sans repère « dc: ») : affichés en clair et conservés tels quels à l'enregistrement.
 */
export interface ForeignParts {
  triggers: Record<string, any>[];
  conditions: Record<string, any>[];
}

/** Programmation du Planning complétée dans HA : ses bases restent modifiables ici. */
export interface EditableSchedule {
  schedule: SimpleSchedule;
  foreign: ForeignParts;
}

export interface RobotAutomation {
  entityId: string;
  id?: string;
  name: string;
  enabled: boolean;
  lastTriggered?: string;
  config?: Record<string, any>;
  /** Non-administrateur, automatisation personnalisée qui nettoie : vue réduite du serveur
   *  (heures fixes, jours, plages, étage), de quoi prévoir son prochain départ. */
  agenda?: Record<string, any>;
  /** Défini si l'automatisation suit le modèle de l'éditeur simple. */
  simple?: SimpleSchedule;
  /** Sinon, défini si seuls des déclencheurs ou conditions y ont été ajoutés dans HA. */
  editable?: EditableSchedule;
}

export const newSchedule = (): SimpleSchedule => ({
  name: "",
  time: "10:00",
  timeEnabled: true,
  extraTimes: [],
  triggers: [],
  conditions: [],
  days: [0, 1, 2, 3, 4],
  mode: "all",
  rooms: [],
  zones: [],
  namedZones: [],
  repeats: 1,
  suction: null,
  presence: "any",
  presenceEntities: [],
  waitHours: 2,
  notToday: false,
  mapId: null,
  settings: {},
});

/**
 * Changement du mode de présence dans l'éditeur. Une condition modifiée dans HA
 * (presenceEntities null) reste telle quelle tant que le mode est le sien : un autre mode
 * passe à la zone Maison, revenir au mode d'origine la retrouve. Même mode : rien ne change.
 */
export const presencePatch = (current: SimpleSchedule, presence: Presence, original?: SimpleSchedule): Partial<SimpleSchedule> | undefined => {
  if (presence === current.presence) return undefined;
  if (original?.presenceEntities === null && original.presence === presence) return { presence, presenceEntities: null };
  return { presence, presenceEntities: current.presenceEntities ?? [] };
};
