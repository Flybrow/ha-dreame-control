// Couleurs de la carte tirées du thème Home Assistant actif.

export interface Palette {
  wall: string;
  /** Côté des murs en vue 3D. */
  wallSide: string;
  /** Petits obstacles détectés (pieds de meubles…) : taches discrètes, jamais en relief. */
  speck: string;
  /** Tranche du plancher en vue 3D (épaisseur sous les pièces). */
  slab: string;
  /** Surface déjà nettoyée (trace large sous le trajet) : couleur et opacité. */
  cleaned: string;
  cleanedOpacity: number;
  floor: string;
  carpet: string;
  rooms: string[];
  selected: string;
  primary: string;
  error: string;
  info: string;
  path: string;
  text: string;
  background: string;
}

// Pièces : teintes pastel douces (bleu ciel, sauge, lavande, pêche, sable, menthe, rose, tilleul),
// plus profondes en thème sombre pour garder le contraste du texte.
const ROOMS_LIGHT = ["#b9d4ee", "#c4dfc0", "#d5c9ee", "#f5cdb3", "#ecdfb4", "#b7e0d6", "#f1c4d1", "#dbe6b4"];
const ROOMS_DARK = ["#3f6188", "#43705a", "#5e548c", "#85594a", "#7a6c44", "#3b706d", "#7c4c66", "#5f7244"];

const cssVar = (style: CSSStyleDeclaration, name: string, fallback: string) =>
  style.getPropertyValue(name).trim() || fallback;

let probe: CanvasRenderingContext2D | null = null;

/**
 * Valeur `fillStyle` normalisée par le canvas → [r, g, b, a (0–255)]. Formats lus :
 * `#rrggbb`, `rgb()`/`rgba()` (virgules ou espaces, « / alpha »). Autres (`oklch()`,
 * `color()`… que certains navigateurs gardent tels quels) : undefined.
 */
export const parseCanvasColor = (value: string): [number, number, number, number] | undefined => {
  if (/^#[0-9a-f]{6}$/i.test(value)) {
    const n = parseInt(value.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255, 255];
  }
  const m = value.match(/^rgba?\(([^)]+)\)$/);
  if (!m) return undefined;
  const parts = m[1].split(/[\s,/]+/).filter(Boolean);
  if (parts.length < 3) return undefined;
  const [r, g, b] = parts.slice(0, 3).map(Number);
  const rawAlpha = parts[3];
  const a = rawAlpha === undefined ? 1 : rawAlpha.endsWith("%") ? Number(rawAlpha.slice(0, -1)) / 100 : Number(rawAlpha);
  if (![r, g, b, a].every(Number.isFinite)) return undefined;
  return [r, g, b, Math.round(a * 255)];
};

/**
 * Couleur CSS quelconque → [r, g, b, a (0–255)] avec un petit canvas (jamais agrandi) :
 * lecture de `fillStyle`, sinon pixel peint puis relu (couleurs `oklch()`, `color()`).
 */
export const cssColorToRgba = (ctx: CanvasRenderingContext2D, color: string): [number, number, number, number] => {
  ctx.fillStyle = "#000";
  ctx.fillStyle = color;
  const parsed = parseCanvasColor(String(ctx.fillStyle));
  if (parsed) return parsed;
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalCompositeOperation = "copy";
  ctx.fillRect(0, 0, 1, 1);
  ctx.restore();
  const d = ctx.getImageData(0, 0, 1, 1).data;
  // Pixel prémultiplié relu : couleur retrouvée en divisant par l'opacité.
  const a = d[3];
  return a ? [Math.round((d[0] * 255) / a), Math.round((d[1] * 255) / a), Math.round((d[2] * 255) / a), a] : [0, 0, 0, 0];
};

/** Ajoute une opacité à une couleur CSS (normalisée par un canvas, compatible partout). */
export const withAlpha = (color: string, alpha: number): string => {
  probe ??= document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  if (!probe) return color;
  const [r, g, b, a] = cssColorToRgba(probe, color);
  return `rgba(${r}, ${g}, ${b}, ${(a / 255) * alpha})`;
};

export const readPalette = (host: Element, dark: boolean): Palette => {
  const style = getComputedStyle(host);
  const text = cssVar(style, "--primary-text-color", dark ? "#e1e1e1" : "#212121");
  return {
    wall: dark ? "#d5dae1" : "#5d6775",
    wallSide: dark ? "#454b55" : "#8f99a7",
    speck: dark ? "rgba(255, 255, 255, 0.28)" : "rgba(40, 50, 65, 0.32)",
    slab: dark ? "#15181c" : "#b9c0ca",
    cleaned: "#ffffff",
    cleanedOpacity: dark ? 0.14 : 0.45,
    floor: withAlpha(cssVar(style, "--secondary-text-color", "#727272"), 0.16),
    carpet: withAlpha(text, 0.18),
    rooms: dark ? ROOMS_DARK : ROOMS_LIGHT,
    selected: withAlpha(cssVar(style, "--primary-color", "#03a9f4"), 0.72),
    primary: cssVar(style, "--primary-color", "#03a9f4"),
    error: cssVar(style, "--error-color", "#db4437"),
    info: cssVar(style, "--info-color", "#039be5"),
    path: withAlpha(text, 0.55),
    text,
    background: cssVar(style, "--card-background-color", dark ? "#1c1c1c" : "#ffffff"),
  };
};

/** Thème choisi dans le profil HA (couleurs principale et d'accent personnalisables). */
export interface SelectedTheme {
  theme?: string;
  dark?: boolean;
  primaryColor?: string;
  accentColor?: string;
}

/**
 * Clé du thème : la palette de la carte est relue quand elle change. Les couleurs
 * principale et d'accent du profil en font partie (sinon sélection et sols gardaient
 * l'ancienne couleur jusqu'au rechargement de la page).
 */
export const themePaletteKey = (themes: { darkMode?: boolean; theme?: string } | undefined, selected: SelectedTheme | undefined): string =>
  [themes?.darkMode, themes?.theme, selected?.theme, selected?.dark, selected?.primaryColor, selected?.accentColor].join(":");
