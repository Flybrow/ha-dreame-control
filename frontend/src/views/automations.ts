// Programmations = vraies automatisations Home Assistant.
//
// L'éditeur simple du Planning génère une automatisation standard ; chaque
// condition / action générée porte un alias « dc:… » qui permet de la relire.
// Toute automatisation qui ne suit pas ce modèle (modifiée dans HA, créée à la
// main) est « avancée » : listée, activable et lançable, modifiable dans HA.

//
// Découpées par thème ; ce fichier les réexporte (imports existants inchangés).

export * from "./automation-model";
export * from "./automation-build";
export * from "./automation-parse";
export * from "./automation-store";
export * from "./automation-agenda";
