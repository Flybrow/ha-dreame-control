// Alertes de la station (réservoirs, sac, détergent, manque d'eau), reprises des
// conditions de l'intégration (problème « station » de l'appareil) : capteur → états
// qui demandent une intervention. Les autres états (installé, désactivé…) sont normaux.

const STATION_WARNINGS: Record<string, readonly string[]> = {
  low_water_warning: ["no_water_left", "no_water_left_after_clean", "no_water_for_clean", "low_water", "tank_not_installed"],
  clean_water_tank_status: ["not_installed", "low_water"],
  dirty_water_tank_status: ["not_installed_or_full"],
  detergent_status: ["low_detergent"],
  dust_bag_status: ["not_installed", "check"],
};

/**
 * Capteurs de la station dans un état qui demande une intervention (identifiants d'entité).
 * Remplissage automatique actif (station raccordée à l'eau) : pas d'alerte de manque d'eau,
 * comme l'intégration.
 */
export function stationAlerts(sensors: Record<string, string>, stateOf: (entityId: string) => string | undefined, autoRefill = false): string[] {
  return Object.entries(STATION_WARNINGS)
    .filter(([key]) => !(autoRefill && key === "low_water_warning"))
    .map(([key, states]) => ({ id: sensors[key], states }))
    .filter(({ id, states }) => {
      const state = id ? stateOf(id) : undefined;
      return state !== undefined && states.includes(state);
    })
    .map(({ id }) => id);
}
