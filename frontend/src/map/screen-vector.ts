// Vecteur de l'écran exprimé dans le repère du canvas de la carte.
//
// La carte est dessinée à plat dans un canvas, puis tournée à l'affichage
// (map-view : `.rotate(model.rotation)`, sens horaire, y vers le bas). Les effets
// de la vue 3D (relief des murs vers le HAUT de l'écran, plancher et ombre vers
// l'avant) doivent donc être dessinés dans le canvas avec la rotation inverse.

/**
 * Vecteur (x, y) de l'écran → vecteur à utiliser dans le canvas, pour une carte
 * tournée de `rotationDeg` degrés à l'affichage.
 */
export const toCanvasVector = (rotationDeg: number, x: number, y: number): [number, number] => {
  const a = (-rotationDeg * Math.PI) / 180;
  const cos = Math.cos(a);
  const sin = Math.sin(a);
  // Arrondi : évite les -0 et les 1e-16 des quarts de tour.
  const round = (v: number) => Math.round(v * 1e6) / 1e6 + 0;
  return [round(x * cos - y * sin), round(x * sin + y * cos)];
};
