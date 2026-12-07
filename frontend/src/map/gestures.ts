// Règles des gestes sur la carte (sans DOM, testables).

/**
 * Le doigt d'un appui long (menu ouvert à sa position) ne fait plus glisser la carte :
 * sinon la carte bougeait sous le menu resté en place. Deux doigts (pincement) : toujours.
 */
export const dragsMap = (holdPointer: number | undefined, pointerId: number, pointers: number): boolean =>
  !(pointers === 1 && holdPointer === pointerId);
