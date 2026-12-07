// Bascule depuis Dreame Vacuum : automatisations qui visent les anciens identifiants
// d'entités Dreame Control (renommés par la bascule). Sans interface : testé à part.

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

export interface AutomationRef {
  id?: string;
  name: string;
  config?: Record<string, any>;
}

/**
 * Automatisations touchées par la bascule : celles qu'on peut réécrire (avec un identifiant
 * d'éditeur) et celles à modifier à la main (YAML sans identifiant).
 */
export const affectedAutomations = <A extends AutomationRef>(automations: readonly A[], renames: readonly Rename[]) => {
  const editable: Array<{ automation: A; config: Record<string, any> }> = [];
  const manual: A[] = [];
  for (const automation of automations) {
    if (!automation.config) continue;
    const { config, changed } = retargetConfig(automation.config, renames);
    if (!changed) continue;
    if (automation.id) editable.push({ automation, config });
    else manual.push(automation);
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
  renames: readonly Rename[],
  api: { get: (id: string) => Promise<Record<string, any>>; save: (id: string, config: Record<string, any>) => Promise<unknown> },
): Promise<RetargetOutcome> => {
  let fresh: Record<string, any>;
  try {
    fresh = await api.get(id);
  } catch (err) {
    return isNotFound(err) ? "manual" : "failed";
  }
  const { config, changed } = retargetConfig(fresh, renames);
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
