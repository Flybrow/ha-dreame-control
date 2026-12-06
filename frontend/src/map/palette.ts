// Couleurs de la carte tirées du thème Home Assistant actif.

export interface Palette {
  wall: string;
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

// Couleurs nommées que HA définit dans tous ses thèmes.
const ROOM_VARS = ["--blue-color", "--green-color", "--orange-color", "--purple-color", "--cyan-color", "--pink-color", "--lime-color", "--indigo-color"];
const ROOM_FALLBACKS = ["#2196f3", "#4caf50", "#ff9800", "#9c27b0", "#00bcd4", "#e91e63", "#cddc39", "#3f51b5"];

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
  const roomAlpha = dark ? 0.42 : 0.32;
  return {
    wall: withAlpha(text, 0.8),
    floor: withAlpha(cssVar(style, "--secondary-text-color", "#727272"), 0.16),
    carpet: withAlpha(text, 0.18),
    rooms: ROOM_VARS.map((name, i) => withAlpha(cssVar(style, name, ROOM_FALLBACKS[i]), roomAlpha)),
    selected: withAlpha(cssVar(style, "--primary-color", "#03a9f4"), 0.72),
    primary: cssVar(style, "--primary-color", "#03a9f4"),
    error: cssVar(style, "--error-color", "#db4437"),
    info: cssVar(style, "--info-color", "#039be5"),
    path: withAlpha(text, 0.55),
    text,
    background: cssVar(style, "--card-background-color", dark ? "#1c1c1c" : "#ffffff"),
  };
};
