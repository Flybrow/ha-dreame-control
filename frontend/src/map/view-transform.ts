// Calculs de cadrage de la vue de carte (sans DOM : testés à part).

export interface ViewTransform {
  scale: number;
  tx: number;
  ty: number;
}

/**
 * La place disponible change (rotation de la tablette, barre latérale) alors que
 * l'utilisateur a zoomé : l'échelle suit le rapport `k`, et ce qui était au centre de
 * l'ancienne vue est placé au centre de la nouvelle (au lieu de zoomer autour du coin
 * haut-gauche, qui ferait sortir du cadre la zone regardée).
 */
export const rescaleView = (
  view: ViewTransform,
  k: number,
  oldCenter: { x: number; y: number },
  newCenter: { x: number; y: number },
): ViewTransform => ({
  scale: view.scale * k,
  tx: newCenter.x - (oldCenter.x - view.tx) * k,
  ty: newCenter.y - (oldCenter.y - view.ty) * k,
});
