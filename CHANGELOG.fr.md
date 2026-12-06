# Journal des modifications

## Non publié

- Modifications de carte plus sûres : refus clair si le robot est hors ligne, une seule modification à la fois (double clic, deux onglets), commande refusée par le robot signalée au lieu d'être annoncée réussie, sauvegarde avant fusion / division attendue jusqu'à son vrai succès.
- Progression du nettoyage en cours : barre d'avancement et surface restante (carte d'état), pièces terminées cochées, pièce en cours mise en avant sur la carte, pièces hors de la tâche atténuées.
- Appui long (ou clic droit) sur la carte : nettoyer cette pièce, l'ajouter à la sélection, ouvrir ses réglages, aller à ce point, nettoyer autour.
- Carte 3D plus lisible (pieds de meubles en points discrets, ombre au pied des murs, épaisseur du plancher) ; sélecteur de robot dans la carte complète et dans la tuile.
- Carte : couleurs pastel douces (thèmes clair et sombre), trajet lissé et plus marqué vers la fin, surface déjà nettoyée affichée en clair.
- Vue 3D (bouton 2D / 3D, mémorisé par robot) : carte inclinée en perspective, murs en relief, noms des pièces toujours droits ; gestes et édition fonctionnent aussi en 3D.
- Boutons de commande selon l'état du robot (tuile, carte Lovelace, page) : Arrêter grisé sans tâche en cours, Base masqué à la station et grisé pendant le retour, Pause pendant un retour, tout grisé si le robot est indisponible. Tuile : pièce en cours et surface pendant le nettoyage, ⚡ en charge, pas de double appui.
- Audit : nombreuses corrections (changement de robot, reconnexion de la carte après un redémarrage de HA, notifications de fin de nettoyage, sauvegarde avant fusion / division, programmations modifiées dans HA conservées, fuseau horaire, mémoire).

## 0.9.0 (bêta) — 2026-12-06

Première bêta publique.

- Première bêta : intégration autonome (backend Tasshack v2.0.3, sans la carte
  payante), import depuis Dreame Vacuum, panneau latéral et carte Lovelace avec
  carte en direct, nettoyage complet / par pièce et commandes de base.
- Nettoyage par zone comme dans l'appli : jusqu'à 5 zones, déplacées et redimensionnées sur la carte, 1 à 3 passages (aussi pour les pièces). Commandes en colonne latérale sur grand écran.
- Déplacement fluide du robot : interpolé entre deux positions à la cadence mesurée, le tracé suit le robot.
- Éditeur de carte : zones interdites, zones sans serpillière, murs virtuels (ajout, déplacement, redimensionnement, suppression, enregistrement) ; chaque enregistrement garde la version précédente dans Home Assistant, restaurable depuis l'historique.
- Pièces : renommer, diviser (ligne pointillée), fusionner deux pièces ; sauvegarde de la carte par le robot d'abord quand il le permet.
- Programmations exécutées par Home Assistant : heure, jours ou une seule fois, complet / pièces / zones, passages, aspiration, « seulement si personne n'est à la maison » ; lancement immédiat, activation / désactivation. Événement `dreame_control_schedule` après chaque exécution.
- Interface en onglets : Nettoyage, Carte, Programmes. Bundle servi en no-cache (mises à jour sans vider le cache du navigateur).
- Tests automatiques (parcours de configuration, programmations, historique) en CI.
- Onglet Réglages (groupés, s'adapte à chaque modèle), onglet Entretien (consommables avec usure et remise à zéro, statistiques), onglet Historique (chaque nettoyage avec sa carte et son trajet sur la carte principale).
- Réglages par pièce (aspiration / passages personnalisés, ordre de nettoyage) et choix de l'étage pour les cartes multi-étages, dans Carte → Pièces.
- Gestion des cartes (versions de récupération avec aperçu et restauration, renommer, supprimer, choisir, cartographie rapide), télécommande, raccourcis, tapis / seuils / meubles / obstacles IA avec photo (modèles compatibles). Rendu lissé de la carte (contours arrondis, diagonales nettes), redessiné seulement quand la carte change vraiment.
- Erreurs et avertissements : bandeau sur la carte avec l'explication traduite, l'illustration de la solution et des actions (reprendre, retour base, effacer l'avertissement). Icône de l'intégration (brand).
- Après une cartographie, un bandeau demande de garder la nouvelle carte ou de revenir à la précédente (le robot attend ce choix). La confirmation de la cartographie rapide prévient que la nouvelle carte remplace l'actuelle.
- Robot affiché sur sa base quand il y est et que la carte n'a pas de position (ex. après restauration d'une carte). Télécommande : mention que le robot n'envoie pas sa position pendant le pilotage manuel.
- Les programmations sont désormais de vraies automatisations Home Assistant (catégorie et étiquette « Dreame Control ») : visibles dans la liste des automatisations, toutes les options, traces. L'onglet Planning liste toutes les automatisations du robot ; éditeur simple avec présence (annuler / attendre que la maison soit vide) et « ne pas refaire si déjà nettoyé aujourd'hui » ; les automatisations personnalisées s'ouvrent dans l'éditeur de Home Assistant. Le planificateur interne est retiré.
- Assistant de bascule (Réglages) : remplace Dreame Vacuum et donne ses identifiants d'entités et personnalisations à Dreame Control, les automatisations et tableaux de bord continuent de fonctionner.
- Éditeur visuel de la carte Lovelace (robot, présentation, onglets, hauteur) avec variantes compacte et carte seule. Mode Point (aller ici, nettoyer autour). Modes de nettoyage rapides. Pièces avancées (type, masquer, type de sol et sens des lames, ordre sur la carte). Graphique d'activité (semaine / mois). Export / import. Notifications téléphone (fin avec la carte, erreurs avec boutons Reprendre / Base, consommables usés), pièces usées ajoutées à une liste « À faire ». Commandes vocales Assist (FR / EN). Carte de couverture Wi-Fi (modèles compatibles).
- Interface en allemand, espagnol, italien et néerlandais. Édition expérimentale des meubles et rideaux (modèles compatibles). Limites connues dans le README.
- Carte Lovelace : onglets fixes, seul le contenu de l'onglet défile ; hauteur automatique (sans hauteur fixée) : la carte s'agrandit selon son contenu ; un doigt fait défiler la page, deux doigts déplacent / zooment la carte (Ctrl + molette sur PC) ; bouton cadenas ; le bouton de localisation centre sur le robot (nouvel appui : toute la carte). Nouvelle carte tuile (état et boutons) qui ouvre la vue complète dans une fenêtre.
- Nouvelle disposition façon appli pour la page Dreame Control et la fenêtre de la tuile : en-tête d'état (robot avec anneau de batterie, état, prochain et dernier nettoyage, alertes d'entretien), grande carte, contenu de l'onglet dans un panneau qui monte depuis le bas (poignée à glisser ou toucher), barre d'onglets en bas ; cartes Home Assistant séparées, toute la largeur. La carte Lovelace garde sa disposition.
- La page Dreame Control devient une console de contrôle : onglets de pages en haut (Contrôle, Carte & zones, Planning, Réglages, Entretien, Historique) ; sur grand écran, une colonne de cartes (état avec batterie / surface / durée, nettoyage, réglages du nettoyage, agenda, entretien) à côté d'une grande carte avec son en-tête ; sur téléphone, une colonne, la carte d'abord ; Réglages et Entretien en grille de cartes. Remplace la disposition façon appli.
