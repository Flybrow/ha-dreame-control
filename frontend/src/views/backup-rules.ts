// Règles de l'import d'une sauvegarde (sans interface : testées à part).

/**
 * Étage annoncé au serveur pour les zones importées. Carte pas encore chargée : celui du
 * fichier, que le serveur compare à l'étage courant (il refuse un autre étage). Ne jamais
 * envoyer « rien », sinon le serveur écrirait les zones sur l'étage courant sans vérifier.
 */
export const zonesFloor = (floorId: number | undefined, fileMapId: number | null | undefined): number | undefined =>
  floorId ?? fileMapId ?? undefined;

/**
 * Puissance d'aspiration d'une programmation importée : gardée si le robot la connaît,
 * ou si ses options ne sont pas connues (robot hors ligne : ne rien effacer à l'aveugle).
 */
export const keepSuction = (suction: string | null, options: readonly string[]): string | null =>
  suction && (!options.length || options.includes(suction)) ? suction : null;
