// Réglages de nettoyage du robot : modes rapides de l'onglet Contrôle et options des
// programmations. Clés = entités de l'intégration (select_<clé>, switch_<clé>), présentes
// selon le modèle : seules celles du robot sont proposées.

/** Modes rapides de l'onglet Contrôle (listes de choix). Clés vérifiées par tests/test_contract.py. */
export const QUICK_SELECTS = ["cleangenius", "cleangenius_mode", "cleaning_mode", "water_volume", "mop_pad_humidity", "cleaning_route", "mopping_type"];

/** Listes de choix qu'une programmation peut régler juste avant de nettoyer (l'aspiration a sa ligne). */
export const SCHEDULE_SELECTS = [
  ...QUICK_SELECTS,
  "carpet_cleaning",
  "mop_pressure",
  "mop_temperature",
  "wider_corner_coverage",
  "mop_pad_swing",
  "auto_recleaning",
  "auto_rewashing",
];

/** Interrupteurs qu'une programmation peut activer ou couper juste avant de nettoyer. */
export const SCHEDULE_SWITCHES = [
  "customized_cleaning",
  "cleaning_sequence",
  "carpet_boost",
  "intensive_carpet_cleaning",
  "clean_carpets_first",
  "max_suction_power",
  "ultra_clean_mode",
  "side_reach",
  "mop_extend",
  "gap_cleaning_extension",
  "mopping_under_furnitures",
  "floor_direction_cleaning",
  "pet_focused_cleaning",
  "stain_avoidance",
  "tight_mopping",
  "mopping_with_detergent",
];
