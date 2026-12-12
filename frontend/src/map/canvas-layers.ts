// Dessin des deux calques canvas de la carte (cases, sélection) : redessinés seulement si
// quelque chose change, mémoire rendue sous la carte native, et canvas refusé par le
// navigateur (mémoire, iOS) géré : nouvel essai espacé, carte reconstruite plus petite, ou
// abandon avec message.

import {
  afterRenderFailure,
  currentCanvasBudget,
  type MapModel,
  noteRenderSuccess,
  reduceCanvasBudget,
  renderFailureAction,
  SELECTION_RETRY_MS,
} from "./model";
import type { Palette } from "./palette";
import { renderMap, renderSelection } from "./renderer";

/** Délai avant de retenter un rendu refusé (canvas refusé par le navigateur). */
const RENDER_RETRY_MS = 1000;

export interface CanvasLayersHost {
  requestUpdate(): void;
  /** Canvas des cases (relu à chaque usage : le rendu peut le remplacer). */
  canvas(): HTMLCanvasElement | undefined;
  /** Carte native affichée : le dessin n'est plus fait. */
  nativeActive(): boolean;
  /** La carte affichée doit être reconstruite plus petite. */
  tooLarge(): void;
  /** La carte ne peut pas être dessinée, même à sa plus petite taille. */
  gaveUp(model: MapModel): void;
}

export interface DrawRequest {
  canvas: HTMLCanvasElement;
  selectionCanvas?: HTMLCanvasElement;
  model: MapModel;
  palette: Palette;
  /** Relief des murs (cases), 0 en vue de dessus. */
  relief: number;
  tilted: boolean;
  selected: ReadonlySet<number>;
  /** Carte déjà abandonnée (message affiché). */
  gaveUp?: MapModel;
  /** Fondu entre la carte native et le dessin (ms). */
  fadeMs: number;
}

export class CanvasLayers {
  private _drawnKey = "";
  private _selectionKey = "";
  /** Nouvel essai programmé après un canvas refusé. */
  private _retryTimer?: number;
  /** Calque de sélection seul refusé, budget au plancher : pas d'essai avant ce moment. */
  private _selectionRetryAt = 0;
  private _selectionTimer?: number;
  /** Dessin effacé (mémoire rendue) seulement après son fondu vers la carte native. */
  private _clearTimer?: number;
  /** Numéro de la palette dessinée : un thème change toutes ses couleurs, pas seulement deux. */
  private _paletteRef?: Palette;
  private _paletteSerial = 0;

  constructor(private readonly _host: CanvasLayersHost) {}

  draw(r: DrawRequest): void {
    const { canvas, model } = r;
    // La carte n'est redessinée que si les cases, les couleurs, le thème ou la vue changent ;
    // la sélection a son propre calque.
    if (r.palette !== this._paletteRef) {
      this._paletteRef = r.palette;
      this._paletteSerial++;
    }
    // Rotation (sens du relief 3D) et échelle (carte reconstruite plus petite) font partie
    // du dessin : les changer doit le refaire même si les cases sont les mêmes.
    const base = `${model.layersKey}:${this._paletteSerial}:${r.tilted}:${model.rotation}:${model.scale}`;
    const key = `${base}:${model.rooms.map((room) => room.colorIndex).join(",")}`;
    // Canvas refusé (mémoire iOS) : nouvel essai après un délai, pas à chaque image
    // (sinon chaque geste relance tout le dessin et la carte saccade) ; plus du tout si
    // la carte ne peut pas être dessinée plus petite (message affiché).
    if (this._retryTimer !== undefined || r.gaveUp === model) return;
    // Clés mémorisées seulement après un rendu réussi : la carte n'est jamais laissée blanche.
    let mapFailed = false;
    let selectionFailed = false;
    let drew = false;
    const native = this._host.nativeActive();
    if (native) {
      // Carte native : le dessin de Dreame Control n'est plus fait ; celui déjà là s'efface en
      // fondu au-dessus de l'image, puis sa mémoire est rendue.
      if (canvas.width && this._clearTimer === undefined) {
        this._clearTimer = window.setTimeout(() => {
          this._clearTimer = undefined;
          const current = this._host.canvas();
          if (!this._host.nativeActive() || !current) return;
          current.width = current.height = 0;
          this._drawnKey = "";
        }, r.fadeMs + 50);
      }
    } else {
      // Revenu au dessin pendant son fondu : il est encore là (et sa clé aussi).
      window.clearTimeout(this._clearTimer);
      this._clearTimer = undefined;
    }
    if (!native && (key !== this._drawnKey || canvas.width <= 1)) {
      drew = true;
      const ok = renderMap(canvas, model, r.palette, r.relief);
      this._drawnKey = ok ? key : "";
      mapFailed = !ok;
    }
    const selectionKey = `${base}:${[...r.selected].join(",")}`;
    if (r.selectionCanvas && selectionKey !== this._selectionKey && Date.now() >= this._selectionRetryAt) {
      drew = true;
      const ok = renderSelection(r.selectionCanvas, model, r.palette, r.selected, r.relief);
      this._selectionKey = ok ? selectionKey : "";
      selectionFailed = !ok;
      // Calque refusé : vidé (ni sélection à moitié dessinée ni mémoire gardée).
      if (!ok) r.selectionCanvas.width = r.selectionCanvas.height = 0;
    }
    if (mapFailed || selectionFailed) {
      // Les cartes suivantes seront dessinées plus petites (moins de mémoire) ; la carte
      // affichée aussi : sa vue la reconstruit (sinon, robot à la base sans nouvelle carte,
      // elle resterait blanche, retentée chaque seconde à la même taille).
      const before = currentCanvasBudget();
      const decision = renderFailureAction(mapFailed, afterRenderFailure(model, before, reduceCanvasBudget()));
      if (decision === "selection-later") {
        // Seul le calque de sélection est refusé : la carte reste affichée et dessinée
        // normalement ; la sélection est retentée plus tard, sans message.
        this._selectionRetryAt = Date.now() + SELECTION_RETRY_MS;
        window.clearTimeout(this._selectionTimer);
        this._selectionTimer = window.setTimeout(() => {
          this._selectionTimer = undefined;
          this._host.requestUpdate();
        }, SELECTION_RETRY_MS);
        return;
      }
      if (decision === "give-up") {
        this._host.gaveUp(model);
        return;
      }
      if (decision === "rebuild") this._host.tooLarge();
      this._retryTimer = window.setTimeout(() => {
        this._retryTimer = undefined;
        this._host.requestUpdate();
      }, RENDER_RETRY_MS);
    } else if (drew) {
      // Dessin réussi : le budget réduit par un pic de mémoire peut remonter avec le temps.
      noteRenderSuccess();
    }
  }

  /** Carte retirée de la page : essais annulés, mémoire des canvas rendue tout de suite. */
  release(canvases: Array<HTMLCanvasElement | undefined>): void {
    window.clearTimeout(this._retryTimer);
    this._retryTimer = undefined;
    window.clearTimeout(this._selectionTimer);
    this._selectionTimer = undefined;
    this._selectionRetryAt = 0;
    window.clearTimeout(this._clearTimer);
    this._clearTimer = undefined;
    // iOS limite la mémoire totale des canvas.
    for (const canvas of canvases) if (canvas) canvas.width = canvas.height = 0;
    this._drawnKey = this._selectionKey = "";
  }
}
