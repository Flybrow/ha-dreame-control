// Statistiques : identifiants Dreame Vacuum (historique plus long) tant que la bascule
// n'est pas faite. Sans interface : testé à part.

/**
 * Capteur → identifiant Dreame Vacuum, d'après le plan de bascule. Les clés du plan sont
 * « <domaine>.<clé> » (`sensor.total_cleaned_area`) : seules celles des capteurs comptent,
 * indexées par la clé de l'entité (`total_cleaned_area`), comme `device.entities.sensor`.
 */
export const legacyStatIds = (renames: ReadonlyArray<{ key: string; to: string }> | undefined): Record<string, string> =>
  Object.fromEntries(
    (renames ?? [])
      .filter((r) => typeof r.key === "string" && r.key.startsWith("sensor.") && typeof r.to === "string")
      .map((r) => [r.key.slice("sensor.".length), r.to]),
  );
