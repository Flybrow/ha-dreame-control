// Bascule depuis Dreame Vacuum : automatisations qui visent les anciens identifiants
// d'entités Dreame Control (renommés par la bascule), les actions dreame_vacuum.* ou
// l'appareil Dreame Vacuum (supprimé). Sans interface : testé à part.

export interface Rename {
  from: string;
  to: string;
}

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * Expression qui trouve chaque identifiant renommé comme jeton entier (pas « vacuum.x_2 »
 * dans « vacuum.x_22 »). Précédé d'un point, il n'est accepté que dans la forme des modèles
 * `states.vacuum.x_2` (sinon « sensor.vacuum.x_2 » n'est pas un identifiant). Le préfixe est
 * capturé (groupe 1) plutôt que vérifié par un « lookbehind », inconnu des Safari d'avant 16.4.
 */
const renamePattern = (renames: readonly Rename[]): RegExp | undefined => {
  const froms = [...new Set(renames.map((r) => r.from))].sort((a, b) => b.length - a.length);
  return froms.length
    ? new RegExp(`(^|(?:^|[^\\w.])states\\.|[^\\w.])(${froms.map(escape).join("|")})(?![\\w])`, "g")
    : undefined;
};

/**
 * Remplace, dans une configuration d'automatisation, chaque ancien identifiant par le
 * nouveau : cibles, données, modèles (`state_attr('vacuum.x_2', …)`). Tout le reste est
 * conservé tel quel. En une seule passe : un nouvel identifiant n'est jamais réécrit.
 */
export const retargetConfig = <T>(config: T, renames: readonly Rename[]): { config: T; changed: boolean } => {
  const pattern = renamePattern(renames);
  if (!pattern) return { config, changed: false };
  const map = new Map(renames.map((r) => [r.from, r.to]));
  let changed = false;
  const walk = (value: unknown): unknown => {
    if (typeof value === "string") {
      const next = value.replace(pattern, (_m, prefix: string, id: string) => prefix + (map.get(id) ?? id));
      if (next !== value) changed = true;
      return next;
    }
    if (Array.isArray(value)) return value.map(walk);
    if (value && typeof value === "object") {
      return Object.fromEntries(Object.entries(value as Record<string, unknown>).map(([k, v]) => [k, walk(v)]));
    }
    return value;
  };
  const next = walk(config) as T;
  return { config: changed ? next : config, changed };
};

/**
 * Tout ce que la bascule sait corriger ou signaler dans une automatisation.
 * - `renames` : anciens identifiants Dreame Control → identifiants repris de Dreame Vacuum ;
 * - `robotEntities` : entités du robot sous Dreame Control après la bascule (seules cibles
 *   admises pour une action `dreame_vacuum.*` réécrite en `dreame_control.*`) ;
 * - `services` : actions de Dreame Control réellement enregistrées (`hass.services`) ;
 * - `source` : appareil(s) et identifiants de registre des entités Dreame Vacuum, supprimés
 *   avec lui (déclencheurs, conditions et actions d'appareil) ; `"unknown"` si la lecture du
 *   registre a échoué : toute référence à un appareil est alors à vérifier à la main.
 */
export interface MigrationContext {
  renames: readonly Rename[];
  robotEntities: ReadonlySet<string>;
  services: ReadonlySet<string>;
  source?: { deviceIds: ReadonlySet<string>; registryIds: ReadonlySet<string>; otherRobots?: boolean } | "unknown";
}

const asContext = (ctx: MigrationContext | readonly Rename[]): MigrationContext =>
  Array.isArray(ctx)
    ? { renames: ctx as readonly Rename[], robotEntities: new Set(), services: new Set() }
    : (ctx as MigrationContext);

const SOURCE_ACTION = /^dreame_vacuum\.([a-z0-9_]+)$/;
/** Cibles qu'on ne sait pas rattacher au robot (pièce, étage, étiquette, appareil). */
const OTHER_TARGETS = ["device_id", "area_id", "floor_id", "label_id"];

/** Identifiants d'entités d'un champ (« a, b », liste) ; undefined si modèle ou forme inconnue. */
const entityIds = (value: unknown): string[] | undefined => {
  if (value == null) return [];
  const list = typeof value === "string" ? value.split(",") : Array.isArray(value) ? value : undefined;
  if (!list || !list.every((v) => typeof v === "string" && !v.includes("{"))) return undefined;
  return (list as string[]).map((v) => v.trim()).filter(Boolean);
};

/**
 * Action `dreame_vacuum.<nom>` réécrite en `dreame_control.<nom>` (même code amont : mêmes
 * noms et paramètres) si elle ne vise QUE des entités de ce robot et que Dreame Control a
 * cette action. Sinon (autre robot, pièce, appareil, modèle…) : `undefined`, à la main.
 */
const migrateAction = (step: Record<string, any>, key: string, ctx: MigrationContext): string | undefined => {
  const match = SOURCE_ACTION.exec(step[key]);
  if (!match || !ctx.services.has(match[1])) return undefined;
  const parts = [step, step.target, step.data].filter((p) => p && typeof p === "object");
  if (parts.some((p) => OTHER_TARGETS.some((k) => p[k] != null))) return undefined;
  const ids = parts.map((p) => entityIds(p.entity_id));
  if (ids.some((list) => list === undefined)) return undefined;
  const all = ids.flat() as string[];
  return all.length && all.every((id) => ctx.robotEntities.has(id)) ? `dreame_control.${match[1]}` : undefined;
};

/**
 * Événements émis par l'appareil (`<domaine>_<nom>`, même code amont dans les deux
 * intégrations) : `dreame_vacuum_task_status` n'arrive plus une fois Dreame Vacuum supprimé.
 */
const DEVICE_EVENTS = new Set(["consumable", "drainage_status", "error", "information", "low_water", "task_status", "warning"]);
const SOURCE_EVENT = /^dreame_vacuum_([a-z_]+)$/;

/**
 * Déclencheur d'événement `dreame_vacuum_<nom>` réécrit en `dreame_control_<nom>` si
 * l'événement existe et que son filtre `event_data.entity_id` est absent ou ne vise que ce
 * robot. `undefined` : rien à faire ; `null` : à corriger à la main.
 */
const migrateEventType = (obj: Record<string, any>, ctx: MigrationContext): string | string[] | null | undefined => {
  const types: unknown[] = Array.isArray(obj.event_type) ? obj.event_type : [obj.event_type];
  if (!types.some((t) => typeof t === "string" && SOURCE_EVENT.test(t))) return undefined;
  const ids = entityIds(obj.event_data?.entity_id);
  if (ids === undefined || !ids.every((id) => ctx.robotEntities.has(id))) return null;
  // Sans filtre d'entité, l'événement vient de tous les robots Dreame Vacuum : réécrit
  // seulement s'il est certain qu'aucun autre robot n'y reste (sinon, ou si on ne sait pas —
  // registre illisible, reprise sans cette information —, il perdrait ses événements).
  if (ids.length === 0 && (ctx.source === "unknown" || ctx.source?.otherRobots !== false)) return null;
  const next: string[] = [];
  for (const t of types) {
    const match = typeof t === "string" ? SOURCE_EVENT.exec(t) : null;
    if (!match) {
      next.push(t as string);
      continue;
    }
    if (!DEVICE_EVENTS.has(match[1])) return null;
    next.push(`dreame_control_${match[1]}`);
  }
  return Array.isArray(obj.event_type) ? next : next[0];
};

/**
 * Configuration après la bascule : identifiants renommés, actions `dreame_vacuum.*` du robot
 * réécrites, déclencheurs d'événements `dreame_vacuum_*` du robot réécrits. `manual` : il reste quelque chose que la bascule ne sait pas corriger (action
 * dreame_vacuum non reprise, appareil ou entité Dreame Vacuum désignés par leur identifiant
 * de registre).
 */
export const migrateConfig = <T>(original: T, context: MigrationContext | readonly Rename[]): { config: T; changed: boolean; manual: boolean } => {
  const ctx = asContext(context);
  const retargeted = retargetConfig(original, ctx.renames);
  let changed = retargeted.changed;
  let manual = false;
  const source = ctx.source;
  const walk = (value: unknown): unknown => {
    if (typeof value === "string") {
      if (source && source !== "unknown" && (source.deviceIds.has(value) || source.registryIds.has(value))) manual = true;
      return value;
    }
    if (Array.isArray(value)) return value.map(walk);
    if (value && typeof value === "object") {
      const obj = value as Record<string, any>;
      if (source === "unknown" && obj.device_id != null) manual = true;
      const out = Object.fromEntries(Object.entries(obj).map(([k, v]) => [k, walk(v)]));
      if (obj.event_type != null) {
        const next = migrateEventType(obj, ctx);
        if (next === null) manual = true;
        else if (next !== undefined) {
          out.event_type = next;
          changed = true;
        }
      }
      for (const key of ["action", "service"]) {
        if (typeof obj[key] !== "string" || !SOURCE_ACTION.test(obj[key])) continue;
        const next = migrateAction(obj, key, ctx);
        if (next) {
          out[key] = next;
          changed = true;
        } else manual = true;
      }
      return out;
    }
    return value;
  };
  const next = walk(retargeted.config) as T;
  return { config: changed ? next : original, changed, manual };
};

export interface AutomationRef {
  id?: string;
  name: string;
  config?: Record<string, any>;
}

/**
 * Automatisations touchées par la bascule : celles qu'on peut réécrire (avec un identifiant
 * d'éditeur) et celles à vérifier ou modifier à la main (YAML sans identifiant, ou ce que la
 * bascule ne sait pas corriger). Une automatisation peut être dans les deux listes.
 */
export const affectedAutomations = <A extends AutomationRef>(automations: readonly A[], context: MigrationContext | readonly Rename[]) => {
  const editable: Array<{ automation: A; config: Record<string, any> }> = [];
  const manual: A[] = [];
  for (const automation of automations) {
    if (!automation.config) continue;
    const { config, changed, manual: rest } = migrateConfig(automation.config, context);
    if (changed && automation.id) editable.push({ automation, config });
    if (rest || (changed && !automation.id)) manual.push(automation);
  }
  return { editable, manual };
};

/**
 * État du bouton de bascule. La liste des automatisations sert à corriger celles qui visent
 * les identifiants renommés : tant qu'elle n'est pas chargée, la bascule n'est pas proposée ;
 * si elle n'a pas pu être lue, la bascule demande une confirmation explicite.
 */
export const migrationState = (opts: {
  busy: boolean;
  renames: number;
  automationsLoaded: boolean;
  automationsError: boolean;
}): "nothing" | "busy" | "loading" | "ready" | "without_automations" => {
  if (!opts.renames) return "nothing";
  if (opts.busy) return "busy";
  if (opts.automationsError) return "without_automations";
  return opts.automationsLoaded ? "ready" : "loading";
};

/**
 * Résultat de la correction d'une automatisation après la bascule.
 * - « manual » : introuvable dans l'éditeur de HA (404 : définie en YAML / dans un paquet) ;
 * - « unchanged » : relue, plus rien à réécrire (déjà corrigée) — pas comptée ;
 * - « updated » : réécrite ; « failed » : autre erreur.
 */
export type RetargetOutcome = "updated" | "unchanged" | "manual" | "failed";

export const isNotFound = (err: unknown): boolean => (err as { status_code?: number } | null)?.status_code === 404;

/** Relit l'automatisation, la réécrit si besoin, et dit ce qui s'est passé (sans lever). */
export const retargetAutomation = async (
  id: string,
  context: MigrationContext | readonly Rename[],
  api: { get: (id: string) => Promise<Record<string, any>>; save: (id: string, config: Record<string, any>) => Promise<unknown> },
): Promise<RetargetOutcome> => {
  let fresh: Record<string, any>;
  try {
    fresh = await api.get(id);
  } catch (err) {
    return isNotFound(err) ? "manual" : "failed";
  }
  const { config, changed } = migrateConfig(fresh, context);
  if (!changed) return "unchanged";
  try {
    await api.save(id, config);
    return "updated";
  } catch {
    return "failed";
  }
};

/** Renommages réellement faits : ceux en échec ne doivent pas être reportés dans les automatisations. */
export const doneRenames = (renames: readonly Rename[], failed: ReadonlyArray<{ entity?: string }>): Rename[] => {
  const failedFrom = new Set(failed.map((f) => f.entity));
  return renames.filter((r) => !failedFrom.has(r.from));
};

/** Entrée du registre des entités (config/entity_registry/list). */
export interface RegistryEntity {
  id: string;
  entity_id: string;
  platform: string;
  device_id?: string | null;
}

/** Appareil(s) et identifiants de registre des entités Dreame Vacuum de ce robot. */
export const sourceRefsOf = (entries: readonly RegistryEntity[], robotDeviceIds: readonly string[]) => {
  const robot = new Set(robotDeviceIds);
  const own = entries.filter((e) => e.platform === "dreame_vacuum" && !!e.device_id && robot.has(e.device_id));
  // Un autre robot reste sous Dreame Vacuum : ses événements continueront d'arriver.
  const otherRobots = entries.some((e) => e.platform === "dreame_vacuum" && !!e.device_id && !robot.has(e.device_id));
  return { deviceIds: [...new Set(own.map((e) => e.device_id!))], registryIds: own.map((e) => e.id), otherRobots };
};

/**
 * Correction des automatisations à rejouer : enregistrée (dans le navigateur) juste avant la
 * bascule, effacée quand tout est corrigé. Si l'onglet se ferme ou la connexion tombe pendant
 * la bascule, la carte la retrouve et propose de terminer la correction.
 */
export interface PendingFix {
  renames: Rename[];
  deviceIds: string[];
  registryIds: string[];
  /** Un autre robot restait sous Dreame Vacuum (événements sans filtre non réécrits). */
  otherRobots?: boolean;
}

type KeyValueStore = Pick<Storage, "getItem" | "setItem" | "removeItem">;
const fixKey = (entryId: string) => `dreame_control.migration_fix.${entryId}`;
const isStringList = (v: unknown): v is string[] => Array.isArray(v) && v.every((x) => typeof x === "string");

export const savePendingFix = (store: KeyValueStore | undefined, entryId: string, fix: PendingFix): void => {
  try {
    store?.setItem(fixKey(entryId), JSON.stringify(fix));
  } catch {
    // Stockage indisponible (navigation privée…) : correction rejouable seulement dans la session.
  }
};

export const loadPendingFix = (store: KeyValueStore | undefined, entryId: string): PendingFix | undefined => {
  try {
    const raw = JSON.parse(store?.getItem(fixKey(entryId)) ?? "null");
    const renames = raw?.renames;
    if (
      !Array.isArray(renames) ||
      !renames.every((r) => typeof r?.from === "string" && typeof r?.to === "string") ||
      !isStringList(raw.deviceIds) ||
      !isStringList(raw.registryIds)
    )
      return undefined;
    return {
      renames: renames.map((r) => ({ from: r.from, to: r.to })),
      deviceIds: raw.deviceIds,
      registryIds: raw.registryIds,
      ...(typeof raw.otherRobots === "boolean" ? { otherRobots: raw.otherRobots } : {}),
    };
  } catch {
    return undefined;
  }
};

export const clearPendingFix = (store: KeyValueStore | undefined, entryId: string): void => {
  try {
    store?.removeItem(fixKey(entryId));
  } catch {
    // Rien à faire.
  }
};

/**
 * Renommages faits : l'ancien identifiant n'existe plus dans Home Assistant. `existing` :
 * identifiants du registre des entités (une entité désactivée n'a pas d'état, mais son
 * renommage raté la laisse au registre) plus ceux des états.
 */
export const renamesDone = (renames: readonly Rename[], existing: ReadonlySet<string>): Rename[] =>
  renames.filter((r) => !existing.has(r.from));

/**
 * Automatisations ignorées dans la carte de reprise (par robot) : la carte ne revient que
 * pour une automatisation pas encore ignorée. Corriger l'une d'elles à la main ne la fait
 * pas revenir pour les autres.
 */
const dismissKey = (entryId: string) => `dreame_control.migration_fix_dismissed.${entryId}`;
export const repairKeys = (automations: readonly AutomationRef[]): string[] => automations.map((a) => a.id ?? a.name);
const dismissedKeys = (store: KeyValueStore | undefined, entryId: string): Set<string> => {
  try {
    const raw = JSON.parse(store?.getItem(dismissKey(entryId)) ?? "[]");
    return new Set(isStringList(raw) ? raw : []);
  } catch {
    return new Set();
  }
};
export const saveDismissedRepair = (store: KeyValueStore | undefined, entryId: string, keys: readonly string[]): void => {
  try {
    store?.setItem(dismissKey(entryId), JSON.stringify([...new Set([...dismissedKeys(store, entryId), ...keys])]));
  } catch {
    // Stockage indisponible : ignorée pour la session seulement.
  }
};
/** Toutes ces automatisations ont déjà été ignorées (liste vide : rien à montrer). */
export const isDismissedRepair = (store: KeyValueStore | undefined, entryId: string, keys: readonly string[]): boolean => {
  const dismissed = dismissedKeys(store, entryId);
  return keys.every((k) => dismissed.has(k));
};

/** Contexte de correction d'après les données disponibles (avant la bascule ou en reprise). */
export const migrationContext = (opts: {
  renames: readonly Rename[];
  robotEntities: Iterable<string>;
  services?: Record<string, unknown>;
  source?: { deviceIds: readonly string[]; registryIds: readonly string[]; otherRobots?: boolean } | "unknown";
}): MigrationContext => ({
  renames: opts.renames,
  robotEntities: new Set([...opts.robotEntities, ...opts.renames.map((r) => r.to)]),
  services: new Set(Object.keys(opts.services ?? {})),
  source:
    opts.source && opts.source !== "unknown"
      ? { deviceIds: new Set(opts.source.deviceIds), registryIds: new Set(opts.source.registryIds), otherRobots: opts.source.otherRobots }
      : opts.source,
});
