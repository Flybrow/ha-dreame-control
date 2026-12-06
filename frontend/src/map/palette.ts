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

/** Ajoute une opacité à une couleur CSS (normalisée par un canvas, compatible partout). */
export const withAlpha = (color: string, alpha: number): string => {
  probe ??= document.createElement("canvas").getContext("2d");
  if (!probe) return color;
  probe.fillStyle = "#000";
  probe.fillStyle = color;
  const value = String(probe.fillStyle);
  if (value.startsWith("#")) {
    const n = parseInt(value.slice(1), 16);
    return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
  }
  const m = value.match(/rgba?\(([^)]+)\)/);
  if (!m) return color;
  const [r, g, b, a = "1"] = m[1].split(",").map((v) => v.trim());
  return `rgba(${r}, ${g}, ${b}, ${Number(a) * alpha})`;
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
