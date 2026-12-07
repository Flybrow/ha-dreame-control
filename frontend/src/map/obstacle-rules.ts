// Ce que la fenêtre d'un obstacle peut proposer, selon la carte sur laquelle il a été touché.

import type { Obstacle } from "./model";

export interface ObstacleView {
  /** Photo demandée au serveur (proxy de la carte EN DIRECT, par la clé de l'obstacle). */
  photo: boolean;
  /** « Ignorer » / « Ne plus ignorer » : action envoyée au robot (carte en direct). */
  ignore: boolean;
  /** Mention « ignoré automatiquement » (non modifiable). */
  autoIgnored: boolean;
}

/**
 * Carte d'aperçu (historique, version de récupération) : ses obstacles ne sont pas ceux de
 * la carte en direct. Le proxy de photo cherche la clé dans la carte en direct (photo d'un
 * autre obstacle, ou aucune) et « Ignorer » agirait sur le robot avec des coordonnées d'un
 * nettoyage passé : ni photo ni action, seulement le type de l'obstacle.
 */
export const obstacleView = (
  o: Obstacle,
  ctx: { preview: boolean; aiDetection: boolean; admin: boolean },
): ObstacleView => {
  if (ctx.preview) return { photo: false, ignore: false, autoIgnored: false };
  const canIgnore = ctx.aiDetection && ctx.admin && o.ignoreStatus != null;
  return {
    photo: o.hasPicture,
    ignore: canIgnore && (o.ignoreStatus === 0 || o.ignoreStatus === 1),
    autoIgnored: canIgnore && o.ignoreStatus === 2,
  };
};

/**
 * Réponse de « Ignorer » pour l'obstacle `acted` : ne concerne la fenêtre que si c'est
 * toujours cet obstacle qui est ouvert (un autre a pu l'être entre-temps).
 */
export const isOpenObstacle = (open: Obstacle | undefined, acted: Obstacle): boolean => open?.key === acted.key;
