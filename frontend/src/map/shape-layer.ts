// Calque des formes éditables de la carte (zones, murs, meubles, point visé, cadre de l'image
// de fond) : corps, poignées, croix de suppression. Les gestes restent à <dc-map-view>.

import { html, nothing, svg } from "lit";
import type { Shape } from "./shapes";

/** Ce que tient le pointeur : toute la forme, ou l'une de ses deux poignées. */
export type DragMode = "move" | 0 | 1;

export interface ShapeLayerHost {
  /** mm → coordonnées écran (px). */
  project(x: number, y: number): [number, number];
  onDown(ev: PointerEvent, shape: Shape, mode: DragMode): void;
  onMove(ev: PointerEvent): void;
  onUp(ev: PointerEvent): void;
  onDelete(ev: Event, shape: Shape): void;
  deleteLabel: string;
}

/**
 * Formes à l'écran. Déplacement et relâchement : la forme tenue a capturé le pointeur, ses
 * événements remontent au calque (un seul jeu d'écouteurs pour toutes les formes et poignées).
 */
export const renderShapeLayer = (shapes: readonly Shape[], host: ShapeLayerHost) =>
  html`<svg
    class="shapes"
    @pointermove=${host.onMove}
    @pointerup=${host.onUp}
    @pointercancel=${host.onUp}
  >
    ${shapes.map((shape) => {
      const [x0, y0, x1, y1] = shape.points;
      const a = host.project(x0, y0);
      const b = host.project(x1, y1);
      const down = (mode: DragMode) => (ev: PointerEvent) => host.onDown(ev, shape, mode);
      const handle = (p: [number, number], mode: 0 | 1) => svg`
        <circle class="handle" cx=${p[0]} cy=${p[1]} r="11" @pointerdown=${down(mode)} />`;
      if (shape.kind === "point") {
        return svg`<g class="target" transform="translate(${a[0]} ${a[1]})" @pointerdown=${down("move")}>
          <circle class="target-halo" r="22" /><circle class="target-dot" r="9" />
        </g>`;
      }
      let body;
      let del: [number, number];
      if (shape.kind === "rect") {
        const c = host.project(x1, y0);
        const d = host.project(x0, y1);
        // Cadre de l'image de fond : il couvre souvent toute la carte, son intérieur laisse
        // donc passer les gestes de la carte (zoom, déplacement) ; poignée centrale pour le déplacer.
        body =
          shape.style === "background"
            ? svg`<polygon class="frame ${shape.style}" points="${a} ${c} ${b} ${d}" />`
            : svg`<polygon class="body ${shape.style}" points="${a} ${c} ${b} ${d}" @pointerdown=${down("move")} />`;
        del = c;
      } else {
        body = svg`<line class="body ${shape.style}" x1=${a[0]} y1=${a[1]} x2=${b[0]} y2=${b[1]} @pointerdown=${down("move")} />`;
        del = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 22];
      }
      // Cadre de l'image de fond : on la retire depuis l'onglet, pas d'un geste sur la carte.
      if (shape.style === "background") {
        const mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
        return svg`<g>${body}${handle(a, 0)}${handle(b, 1)}
          <g class="move-handle" transform="translate(${mid[0]} ${mid[1]})" @pointerdown=${down("move")}>
            <circle r="16" /><path d="M0 -10 L0 10 M-10 0 L10 0 M-3 -7 L0 -10 L3 -7 M-3 7 L0 10 L3 7 M-7 -3 L-10 0 L-7 3 M7 -3 L10 0 L7 3" />
          </g>
        </g>`;
      }
      // Zone de nettoyage dont le nom est affiché (œil) : nom au centre, comme sur la carte.
      const label =
        shape.label && shape.meta?.show
          ? svg`<text class="shape-label" x=${(a[0] + b[0]) / 2} y=${(a[1] + b[1]) / 2}>${shape.label}</text>`
          : nothing;
      return svg`<g>
        ${body}${label}${handle(a, 0)}${handle(b, 1)}
        <g class="delete" transform="translate(${del[0]} ${del[1]})" role="button" tabindex="0" aria-label=${host.deleteLabel}
          @pointerdown=${(ev: PointerEvent) => ev.stopPropagation()} @click=${(ev: Event) => host.onDelete(ev, shape)}
          @keydown=${(ev: KeyboardEvent) => {
            if (["Enter", " ", "Delete", "Backspace"].includes(ev.key)) {
              ev.preventDefault();
              host.onDelete(ev, shape);
            }
          }}>
          <circle r="11" /><path d="M-4 -4 L4 4 M4 -4 L-4 4" />
        </g>
      </g>`;
    })}
  </svg>`;;
