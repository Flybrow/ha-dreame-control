// Traductions de l'interface : anglais en repli, français.

import type { HomeAssistant } from "../ha-types";
import { en } from "./en";
import { fr } from "./fr";

export type Strings = typeof en;
export type StringKey = keyof Strings;

const LANGS: Record<string, Partial<Strings>> = { en, fr };

export const localize = (hass: HomeAssistant | undefined, key: StringKey, vars?: Record<string, string | number>): string => {
  const lang = (hass?.locale?.language || hass?.language || "en").split("-")[0];
  let text = LANGS[lang]?.[key] ?? en[key];
  if (vars) {
    for (const [name, value] of Object.entries(vars)) text = text.replace(`{${name}}`, String(value));
  }
  return text;
};
