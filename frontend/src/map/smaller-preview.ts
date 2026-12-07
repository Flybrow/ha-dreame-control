// Aperçu (historique, récupération, Wi-Fi) reconstruit plus petit après un canvas
// refusé : gardé tant que la vue montre le même aperçu, oublié ensuite.

import type { MapModel } from "./model";

export class SmallerPreview {
  private _entry?: { source: MapModel; model: MapModel };

  /** @param _onChange appelé quand le modèle à afficher change (nouveau rendu de la vue). */
  constructor(private readonly _onChange: () => void) {}

  /** Modèle à afficher pour cet aperçu (reconstruit plus petit s'il a dépassé la mémoire). */
  model(preview?: MapModel): MapModel | undefined {
    if (!preview) return undefined;
    return this._entry?.source === preview ? this._entry.model : preview;
  }

  /** Canvas refusé pour cet aperçu : reconstruit à l'échelle du budget réduit, puis affiché. */
  shrink(preview: MapModel): void {
    this._entry = { source: preview, model: (this.model(preview) ?? preview).rebuilt() };
    this._onChange();
  }

  /** Aperçu fermé ou remplacé : l'ancien modèle n'est plus gardé en mémoire. */
  forget(current?: MapModel): void {
    if (this._entry && this._entry.source !== current) this._entry = undefined;
  }
}
