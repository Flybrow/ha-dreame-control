// Jours de la semaine : 0 = lundi … 6 = dimanche dans toute l'interface.

/** Jours de Home Assistant (déclencheurs et conditions « weekday »), dans cet ordre. Même liste
 *  côté serveur (schedules_api.WEEKDAYS) : vérifié par tests/test_ui_sync.py. */
export const WEEKDAYS: readonly string[] = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];

/** Tous les jours. */
export const ALL_DAYS: readonly number[] = [0, 1, 2, 3, 4, 5, 6];
