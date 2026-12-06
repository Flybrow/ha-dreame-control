// Traductions de l'interface : anglais en repli, français, allemand, espagnol, italien, néerlandais.

import type { HomeAssistant } from "../ha-types";
import { de } from "./de";
import { en } from "./en";
import { es } from "./es";
import { fr } from "./fr";
import { it } from "./it";
import { nl } from "./nl";

export type Strings = typeof en;
export type StringKey = keyof Strings;

const LANGS: Record<string, Partial<Strings>> = { en, fr, de, es, it, nl };

export const localize = (hass: HomeAssistant | undefined, key: StringKey, vars?: Record<string, string | number>): string => {
  const lang = (hass?.locale?.language || hass?.language || "en").split("-")[0];
  let text = LANGS[lang]?.[key] ?? en[key];
  if (vars) {
    for (const [name, value] of Object.entries(vars)) text = text.replace(`{${name}}`, () => String(value));
  }
  return text;
};
