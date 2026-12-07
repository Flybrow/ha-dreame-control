// Rotation de la carte à l'affichage, et vecteurs de l'écran dans le repère du canvas.
//
// La carte est dessinée à plat dans un canvas, puis tournée à l'affichage
// (map-view : `.rotate(displayRotation(model.rotation))`, angle CSS : sens horaire,
// y vers le bas). Les effets de la vue 3D (relief des murs vers le HAUT de l'écran,
// plancher et ombre vers l'avant) doivent donc être dessinés dans le canvas avec la
// rotation inverse.

/**
 * Angle CSS (sens horaire) qui affiche une carte tournée de `rotation` degrés dans
 * l'appli Dreame. L'amont la tourne dans le sens ANTI-horaire : image de la caméra
 * `Image.transpose(Image.ROTATE_90)` (PIL : anti-horaire) et `Point.rotated`, qui
 * envoie (x, y) sur (y, w − x) par quart de tour (y vers le bas).
 */
export const displayRotation = (rotation: number): number => (rotation ? -rotation : 0);

/**
 * Vecteur (x, y) de l'écran → vecteur à utiliser dans le canvas, pour une carte
 * tournée de `rotation` degrés (valeur de la carte, comme `model.rotation`).
 */
export const toCanvasVector = (rotation: number, x: number, y: number): [number, number] => {
  const a = (-displayRotation(rotation) * Math.PI) / 180;
  const cos = Math.cos(a);
  const sin = Math.sin(a);
  // Arrondi : évite les -0 et les 1e-16 des quarts de tour.
  const round = (v: number) => Math.round(v * 1e6) / 1e6 + 0;
  return [round(x * cos - y * sin), round(x * sin + y * cos)];
};
