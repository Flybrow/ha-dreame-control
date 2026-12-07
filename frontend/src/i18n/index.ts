// Traductions de l'interface : anglais intégré (repli) ; français, allemand, espagnol,
// italien et néerlandais chargés à la demande (seule la langue de l'utilisateur est
// téléchargée). Les points d'entrée (panneau, cartes, éditeurs) attendent la langue avant
// d'afficher leur contenu : pas de passage furtif par l'anglais.

import type { HomeAssistant } from "../ha-types";
import { en } from "./en";

export type Strings = typeof en;
export type StringKey = keyof Strings;

type Table = Partial<Strings>;

const LOADERS: Record<string, () => Promise<Table>> = {
  fr: () => import("./fr").then((m) => m.fr),
  de: () => import("./de").then((m) => m.de),
  es: () => import("./es").then((m) => m.es),
  it: () => import("./it").then((m) => m.it),
  nl: () => import("./nl").then((m) => m.nl),
};

/**
 * Langues chargées, partagées par toute la page : une page restée ouverte pendant une mise
 * à jour peut évaluer le module une seconde fois (autre adresse) ; ses textes sont déjà là.
 */
const SHARED = "__dreameControlLanguages";
const loaded: Record<string, Table> = ((globalThis as Record<string, unknown>)[SHARED] ??= { en }) as Record<string, Table>;
/** Langues dont le chargement a échoué (fichier absent après une mise à jour…) : anglais. */
const failed = new Set<string>();
const pending = new Map<string, Promise<void>>();

/** Langue de l'interface de HA (« fr-CA » → « fr »). */
export const languageOf = (hass: HomeAssistant | undefined): string =>
  (hass?.locale?.language || hass?.language || "en").split("-")[0];

/** Textes de la langue disponibles (ou langue inconnue / en échec : l'anglais sert). */
export const languageReady = (hass: HomeAssistant | undefined): boolean => {
  const lang = languageOf(hass);
  return !LOADERS[lang] || lang in loaded || failed.has(lang);
};

/** Charge la langue de HA (une seule fois) ; ne rejette jamais : en cas d'échec, anglais. */
export const loadLanguage = (hass: HomeAssistant | undefined): Promise<void> => {
  const lang = languageOf(hass);
  if (languageReady(hass)) return Promise.resolve();
  let promise = pending.get(lang);
  if (!promise) {
    promise = LOADERS[lang]()
      .then((table) => {
        loaded[lang] = table;
      })
      .catch(() => {
        failed.add(lang);
      })
      .finally(() => pending.delete(lang));
    pending.set(lang, promise);
  }
  return promise;
};

/** Éléments qui ont déjà affiché leur contenu. */
const shown = new WeakSet<object>();

/**
 * Pour un point d'entrée : vrai si la langue est prête ; sinon la charge, redessine
 * l'élément ensuite, et renvoie faux (afficher un chargement en attendant) — sauf si
 * l'élément a déjà affiché son contenu.
 */
export const languageGate = (host: { requestUpdate(): void }, hass: HomeAssistant | undefined): boolean => {
  if (languageReady(hass)) {
    shown.add(host);
    return true;
  }
  void loadLanguage(hass).then(() => host.requestUpdate());
  // Langue changée en cours d'usage (profil HA) : le contenu déjà affiché reste (brouillons,
  // abonnement à la carte), en anglais le temps du chargement.
  return shown.has(host);
};

export const localize = (hass: HomeAssistant | undefined, key: StringKey, vars?: Record<string, string | number>): string => {
  let text = loaded[languageOf(hass)]?.[key] ?? en[key];
  if (vars) {
    for (const [name, value] of Object.entries(vars)) text = text.replace(`{${name}}`, () => String(value));
  }
  return text;
};
