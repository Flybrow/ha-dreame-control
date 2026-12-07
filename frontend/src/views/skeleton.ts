// Squelettes de chargement : silhouette grisée qui pulse doucement à la place d'un texte
// « Chargement… » (carte, onglet). Le texte reste annoncé aux lecteurs d'écran.

import { css, html } from "lit";

/** Pièces de la silhouette de plan : gauche, haut, largeur, hauteur (en % du cadre). */
const ROOMS: Array<[number, number, number, number]> = [
  [0, 0, 44, 54],
  [47, 0, 53, 34],
  [47, 37, 31, 63],
  [0, 57, 44, 43],
  [81, 37, 19, 30],
];

/** Carte en cours de chargement : un plan d'appartement stylisé. */
export function renderMapSkeleton(label: string) {
  return html`<div class="skeleton-map" role="status" aria-label=${label}>
    <div class="skeleton-plan" aria-hidden="true">
      ${ROOMS.map(
        ([l, t, w, h], i) => html`<span class="skeleton-block" style="left:${l}%;top:${t}%;width:${w}%;height:${h}%;--i:${i}"></span>`,
      )}
    </div>
  </div>`;
}

/** Contenu (onglet, panneau) en cours de chargement : quelques lignes. */
export function renderLinesSkeleton(label: string) {
  return html`<div class="skeleton-lines" role="status" aria-label=${label}>
    ${[78, 56, 68].map((w, i) => html`<span class="skeleton-block" aria-hidden="true" style="width:${w}%;--i:${i}"></span>`)}
  </div>`;
}

export const skeletonStyles = css`
  .skeleton-map {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    /* Place des puces d'état et du bouton menu, en haut de la carte. */
    padding: 56px 24px 24px;
    box-sizing: border-box;
  }
  .skeleton-plan {
    position: relative;
    height: min(100%, 320px);
    max-width: 100%;
    aspect-ratio: 4 / 3;
  }
  .skeleton-plan .skeleton-block {
    position: absolute;
    box-sizing: border-box;
    border: 3px solid transparent;
    background-clip: padding-box;
    border-radius: 10px;
  }
  .skeleton-lines {
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding: 20px 16px;
  }
  .skeleton-lines .skeleton-block {
    height: 14px;
    border-radius: 7px;
  }
  .skeleton-block {
    display: block;
    background-color: rgba(127, 127, 127, 0.16);
    animation: dc-skeleton-pulse 1.6s ease-in-out infinite;
    animation-delay: calc(var(--i, 0) * 120ms);
  }
  @keyframes dc-skeleton-pulse {
    0%,
    100% {
      opacity: 0.55;
    }
    50% {
      opacity: 1;
    }
  }
  /* Onglet qui s'affiche : léger fondu montant. */
  .section {
    /* Sans remplissage : aucune transformation ne reste après l'animation (fenêtres fixes). */
    animation: dc-section-in 0.22s ease-out;
  }
  @keyframes dc-section-in {
    from {
      opacity: 0;
      transform: translateY(6px);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .skeleton-block,
    .section {
      animation: none;
    }
  }
`;
