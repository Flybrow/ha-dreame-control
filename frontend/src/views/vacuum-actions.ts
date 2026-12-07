// Boutons de commande du robot selon son état, partagés par la tuile, la carte
// Lovelace et la page : grisés quand l'action n'a pas de sens, « Base » masqué
// quand le robot y est déjà.

import type { HassEntity } from "../ha-types";
import type { StringKey } from "../i18n";
import { mdiPause, mdiPlay } from "../icons";

export interface ButtonState {
  visible: boolean;
  enabled: boolean;
}

export interface VacuumActions {
  /** Bouton principal : pause pendant un nettoyage ou un retour, sinon démarrer / reprendre. */
  main: { service: "start" | "pause"; label: StringKey; icon: string; enabled: boolean };
  stop: ButtonState;
  dock: ButtonState;
  locate: ButtonState;
}

/** Robot joignable (sinon tout est grisé). */
export const isAvailable = (vac?: HassEntity): vac is HassEntity => !!vac && !["unavailable", "unknown"].includes(vac.state);

export const vacuumActions = (vac?: HassEntity): VacuumActions => {
  const available = isAvailable(vac);
  const state = vac?.state;
  const running = state === "cleaning" || state === "returning";
  const interrupted = state === "paused" || state === "error";
  return {
    main: running
      ? { service: "pause", label: "pause", icon: mdiPause, enabled: available }
      : // « Reprendre » seulement s'il y a une tâche à reprendre : sinon « start » lance un
        // nettoyage complet, et le bouton doit le dire.
        { service: "start", label: canResume(vac) ? "resume" : "start", icon: mdiPlay, enabled: available },
    // Arrêter : seulement s'il y a une tâche en cours (nettoyage, pause, retour, erreur).
    stop: { visible: true, enabled: available && (running || interrupted) },
    // Retour à la base : masqué s'il y est, grisé s'il y retourne déjà.
    dock: { visible: state !== "docked", enabled: available && state !== "returning" },
    locate: { visible: true, enabled: available },
  };
};

/** Une tâche est en cours (nettoyage, ou en pause) : une nouvelle commande la remplacerait. */
export const replacesTask = (vac?: HassEntity): boolean => vac?.state === "cleaning" || vac?.attributes.started === true;

/**
 * Une tâche peut-elle reprendre ? En pause : oui. En erreur : seulement si une tâche était
 * en cours (attribut `started`) — une erreur à la base (avertissement, robot coincé avant de
 * partir) n'a rien à reprendre, et « start » lancerait un nettoyage complet à la place de
 * la sélection. Sans l'attribut (autre intégration), comportement d'avant : on reprend.
 */
export const canResume = (vac?: HassEntity): boolean =>
  vac?.state === "paused" || (vac?.state === "error" && vac.attributes.started !== false);
