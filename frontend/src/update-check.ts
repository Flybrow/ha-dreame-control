// Annonce une nouvelle version de l'interface : après une mise à jour de
// l'intégration, une page déjà ouverte garde l'ancien code jusqu'au rechargement.
// On compare l'empreinte (ETag) du bundle servi à celle du chargement.

import type { HomeAssistant } from "./ha-types";
import { localize } from "./i18n";

const BUNDLE_URL = "/dreame_control_static/dreame-control.js";
/** Vérification périodique (ms), en plus du retour sur la page et de la reconnexion. */
const CHECK_EVERY = 5 * 60 * 1000;

let started = false;
let loaded: string | null = null;
let shown = false;

/** ETag du bundle servi (revalidation : le fichier n'est retransféré que s'il a changé). */
const bundleTag = async (): Promise<string | null> => {
  const res = await fetch(BUNDLE_URL, { cache: "no-cache" });
  res.body?.cancel().catch(() => undefined);
  return res.headers.get("etag");
};

const showToast = (hass: HomeAssistant): void => {
  if (shown) return;
  shown = true;
  const toast = document.createElement("div");
  toast.setAttribute("role", "status");
  toast.style.cssText = [
    "position:fixed",
    "left:50%",
    "bottom:24px",
    "transform:translateX(-50%)",
    "z-index:10000",
    "display:flex",
    "align-items:center",
    "gap:16px",
    "padding:10px 10px 10px 18px",
    "border-radius:12px",
    "font:14px/1.4 var(--paper-font-body1_-_font-family, Roboto, sans-serif)",
    "color:var(--text-primary-color, #fff)",
    "background:var(--secondary-background-color-dark, #323232)",
    "box-shadow:0 4px 16px rgba(0,0,0,.35)",
  ].join(";");
  const text = document.createElement("span");
  text.textContent = localize(hass, "update_available");
  const button = document.createElement("button");
  button.textContent = localize(hass, "reload");
  button.style.cssText =
    "border:none;border-radius:8px;padding:8px 14px;font:inherit;font-weight:500;cursor:pointer;color:var(--text-primary-color,#fff);background:var(--primary-color,#03a9f4)";
  button.addEventListener("click", () => location.reload());
  toast.append(text, button);
  document.body.append(toast);
};

/**
 * Comparaison d'une empreinte relue avec celle du chargement. Si la première lecture a
 * échoué (page ouverte pendant un redémarrage de HA), l'empreinte relue devient celle du
 * chargement, sans annoncer de mise à jour (sinon plus aucune ne serait jamais annoncée).
 */
export const compareTag = (loadedTag: string | null, tag: string | null): { loaded: string | null; update: boolean } => {
  if (!tag) return { loaded: loadedTag, update: false };
  if (!loadedTag) return { loaded: tag, update: false };
  return { loaded: loadedTag, update: tag !== loadedTag };
};

/** Lance la surveillance une seule fois par page (panneau et cartes l'appellent). */
export const watchUpdates = (hass: HomeAssistant): void => {
  if (started) return;
  started = true;
  bundleTag()
    .then((tag) => (loaded = tag))
    .catch(() => undefined);
  const check = async () => {
    try {
      const result = compareTag(loaded, await bundleTag());
      loaded = result.loaded;
      if (result.update) showToast(hass);
    } catch {
      // HA injoignable (redémarrage) : nouvel essai à la prochaine occasion.
    }
  };
  window.setInterval(check, CHECK_EVERY);
  hass.connection.addEventListener("ready", () => window.setTimeout(check, 5000));
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) check();
  });
};
