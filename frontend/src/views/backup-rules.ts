// Règles de l'import d'une sauvegarde (sans interface : testées à part).

import { isSafeId, parseConfig, scheduleFloor, type LiveFloor, type SimpleSchedule } from "./automations";

/** Ce qu'il faut savoir du fichier pour décider. */
export interface BackupOrigin {
  /** Robot d'origine (absent des anciennes sauvegardes). */
  entry_id?: string;
  /** Nom du robot d'origine. */
  device: string;
  /** Étage des zones (absent des anciennes sauvegardes ; v1.0.0 : carte en direct). */
  map_id?: number | null;
}

/** Robot actuel. */
export interface CurrentRobot {
  entry_id: string;
  name: string;
}

/**
 * Sauvegarde d'un autre robot. Avec l'identifiant d'origine : comparaison exacte. Ancien
 * fichier sans identifiant : comparaison par nom — un nom différent compte comme un autre
 * robot (rien de son contenu lié aux pièces n'est alors importé).
 */
export const isOtherRobot = (p: BackupOrigin, robot: CurrentRobot): boolean =>
  p.entry_id ? p.entry_id !== robot.entry_id : p.device !== robot.name;

/**
 * Étage à annoncer au serveur pour les zones du fichier (il refuse un autre étage).
 * - Fichier avec un étage : cet étage ; une valeur de la v1.0.0 (carte en direct, inconnue
 *   comme étage) est rapportée à l'étage affiché, comme pour les programmations.
 * - Fichier sans étage (ancienne sauvegarde, l'utilisateur a confirmé) : l'étage affiché.
 * Jamais « rien » quand un étage est connu : le serveur vérifie toujours.
 */
export const zonesFloor = (
  fileMapId: number | null | undefined,
  live: LiveFloor | undefined,
  knownFloors: readonly number[],
): number | undefined => {
  if (fileMapId == null) return live?.floorId;
  return scheduleFloor(fileMapId, live, knownFloors) ?? undefined;
};

/** Raison qui interdit de restaurer les zones (et l'historique) du fichier, sinon undefined. */
export const zonesBlocked = (
  p: BackupOrigin,
  robot: CurrentRobot,
  live: LiveFloor | undefined,
  knownFloors: readonly number[],
): "import_zones_other_robot" | "import_zones_other_map" | undefined => {
  if (isOtherRobot(p, robot)) return "import_zones_other_robot";
  if (p.map_id != null && live && zonesFloor(p.map_id, live, knownFloors) !== live.floorId) return "import_zones_other_map";
  return undefined;
};

/**
 * Puissance d'aspiration d'une programmation importée : gardée si le robot la connaît,
 * ou si ses options ne sont pas connues (robot hors ligne : ne rien effacer à l'aveugle).
 */
export const keepSuction = (suction: string | null, options: readonly string[]): string | null =>
  suction && (!options.length || options.includes(suction)) ? suction : null;

/** Programmation importable : identifiant sûr et modèle de l'éditeur simple reconnu. */
export interface Importable {
  id: string;
  schedule: SimpleSchedule;
}

/** Programmations du fichier qu'on sait relire ; les autres sont ignorées (et comptées). */
export const importablesOf = (automations: unknown[]): Importable[] =>
  automations.flatMap((a) => {
    if (!a || typeof a !== "object") return [];
    const config = a as Record<string, unknown>;
    const schedule = isSafeId(config.id) ? parseConfig(config) : undefined;
    return schedule ? [{ id: config.id as string, schedule }] : [];
  });

/** Empreinte d'une programmation : même heure, mêmes jours, même nettoyage = doublon. */
export const signature = (s: SimpleSchedule) =>
  JSON.stringify([s.time.slice(0, 5), [...s.days].sort(), s.mode, [...s.rooms].sort((a, b) => a - b), s.zones, s.mapId]);

/** Automatisation existante du robot (liste du Planning). */
export interface ExistingAutomation {
  id?: string;
  simple?: SimpleSchedule;
  config?: Record<string, any>;
}

export type ImportStep =
  | { action: "save"; id: string; schedule: SimpleSchedule; current?: ExistingAutomation }
  | { action: "skip"; reason: "advanced" | "duplicate" | "other_robot_rooms" };

/**
 * Décision pour chaque programmation du fichier. Le contenu du fichier n'est jamais écrit
 * tel quel : la programmation est reconstruite pour le robot actuel par l'appelant.
 * - Autre robot : seuls les nettoyages complets (les numéros de pièce et les coordonnées
 *   des zones n'ont pas de sens sur un autre robot) ; nouvel identifiant ; pas de doublon.
 * - Même robot : même identifiant, fusionné avec l'automatisation existante ; une
 *   automatisation devenue « avancée » n'est pas touchée ; identifiant disparu de HA mais
 *   programmation identique déjà présente (recréée entre-temps) : doublon, ignorée.
 */
export const planImport = (
  items: readonly Importable[],
  opts: {
    otherRobot: boolean;
    existing: readonly ExistingAutomation[];
    suctions: readonly string[];
    live?: LiveFloor;
    knownFloors: readonly number[];
    newId: () => string;
  },
): ImportStep[] => {
  const present = new Set(opts.existing.filter((a) => a.simple).map((a) => signature(a.simple!)));
  return items.map(({ id, schedule: original }): ImportStep => {
    if (opts.otherRobot && original.mode !== "all") return { action: "skip", reason: "other_robot_rooms" };
    const schedule: SimpleSchedule = {
      ...original,
      suction: keepSuction(original.suction, opts.suctions),
      mapId: opts.otherRobot ? null : scheduleFloor(original.mapId, opts.live, opts.knownFloors),
    };
    const current = opts.otherRobot ? undefined : opts.existing.find((a) => a.id === id);
    if (current && !current.simple) return { action: "skip", reason: "advanced" };
    if (!current && present.has(signature(schedule))) return { action: "skip", reason: "duplicate" };
    present.add(signature(schedule));
    return { action: "save", id: opts.otherRobot ? opts.newId() : id, schedule, current };
  });
};
