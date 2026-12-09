// Types de meubles (numéros de l'appli Dreame) : libellé et taille par défaut (mm) à l'ajout.

import type { StringKey } from "../i18n";

export const FURNITURE_TYPES: ReadonlyArray<{ type: number; label: StringKey; w: number; h: number }> = [
  { type: 1, label: "fur_single_bed", w: 900, h: 2000 },
  { type: 2, label: "fur_double_bed", w: 1600, h: 2000 },
  { type: 3, label: "fur_armchair", w: 800, h: 800 },
  { type: 4, label: "fur_sofa2", w: 1500, h: 900 },
  { type: 5, label: "fur_sofa3", w: 2100, h: 900 },
  { type: 6, label: "fur_dining_table", w: 1600, h: 900 },
  { type: 8, label: "fur_coffee_table", w: 1100, h: 600 },
  { type: 9, label: "fur_toilet", w: 400, h: 700 },
  { type: 11, label: "fur_pet_bed", w: 700, h: 600 },
  { type: 12, label: "fur_food_bowl", w: 300, h: 300 },
  { type: 14, label: "fur_fridge", w: 700, h: 700 },
  { type: 15, label: "fur_washing_machine", w: 600, h: 600 },
  { type: 18, label: "fur_tv_cabinet", w: 1800, h: 450 },
  { type: 21, label: "fur_wardrobe", w: 1500, h: 600 },
  { type: 26, label: "fur_table", w: 1200, h: 700 },
];

/** Libellé d'un type de meuble ; type inconnu (autre modèle) : « Meuble ». */
export const furnitureLabel = (type: number): StringKey => FURNITURE_TYPES.find((f) => f.type === type)?.label ?? "object_furniture";
