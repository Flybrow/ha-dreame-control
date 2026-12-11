# Journal des modifications

## Non publié

- **Image de fond de la carte** (Carte & zones › Image de fond) : un plan de votre logement affiché sur la carte, par étage, sur tous vos écrans. Faites glisser sa poignée centrale pour la placer, tirez un coin pour la taille ; quart de tour, rotation fine, opacité, « Ajuster à la carte ». Gardée dans Home Assistant : le robot ne la voit pas.
- **Toucher un meuble ou un tapis en mode Zone** : la zone de nettoyage qui l'entoure est créée (toucher de nouveau la retire). Meubles du robot ou de Home Assistant, tapis dessinés ou détectés.
- **Meubles pour les robots qui n'en gèrent pas** (comme le D10 Plus) : l'outil Meubles de Carte & zones les garde dans Home Assistant. Ils s'affichent sur la carte et servent à créer des zones ; le robot ne les connaît pas.
- **Planning : plus d'options** : nombre de passages aussi pour un nettoyage complet (toutes les pièces de l'étage), et **réglages du robot** appliqués juste avant le nettoyage, selon le modèle (mode de nettoyage, eau, CleanGenius, trajet, renfort sur tapis, réglages personnalisés par pièce, ordre de nettoyage, serpillière…).
- **Zone : liste des meubles et tapis** sous « Ajouter une zone », à cocher pour créer leur zone, en plus du toucher sur la carte.
- **Planning : plus de déclencheurs et de conditions** pour les programmations Home Assistant. Déclencheurs : autres heures, quand tout le monde part, quand une entité change d'état (l'heure fixe devient facultative). Conditions : état d'une entité, valeur numérique, plage horaire, jour ouvré, calendrier libre. Les automatisations personnalisées affichent leurs déclencheurs et conditions en clair.
- **Programmations du robot** dans le Planning, sous celles de Home Assistant : celles enregistrées dans le robot, comme dans l'appli Dreame (elles partent même si Home Assistant est arrêté). Heure, chaque semaine ou une fois, nettoyage complet ou pièces choisies sur la carte, aspiration et eau ; activer, créer, modifier, supprimer. Seule la programmation modifiée change, les autres sont renvoyées telles quelles.
- **Correction — déplacer une forme au doigt** : sur téléphone, une zone, un meuble, un mur virtuel… ne se déplaçait pas en le faisant glisser (le navigateur prenait le geste pour un défilement de la page et l'annulait).

- **Planning repensé** : deux sections repliables, repliées à l'ouverture de l'onglet, avec le nombre de programmations dans le titre et une courte description dessous (le texte de comparaison du haut disparaît). « Plus de déclencheurs » et « Plus de conditions » enregistrent la programmation puis ouvrent son éditeur dans Home Assistant (ce qui y est ajouté la rend personnalisée) ; ceux déjà présents restent modifiables dans le Planning. Programmations du robot : l'eau est proposée même quand son réglage est indisponible (réservoir retiré).
- **Corrections — audit** :
  - Éditeur de carte : une fusion de pièces ou un changement de tapis refait « sans sauvegarde » après un changement d'étage du robot partait sur l'autre étage ; il reste maintenant sur l'étage où il a été fait.
  - Une pièce masquée peut être ré-affichée : liste « Pièces masquées » dans Carte & zones › Pièces.
  - « Prochain nettoyage » de l'Agenda compte aussi les programmations du robot, et les automatisations modifiées dans Home Assistant (d'après leur heure fixe) : il affichait « Aucun » pour elles.
  - « Aller ici » et « Nettoyer autour » demandent avant de remplacer le nettoyage en cours, comme le menu d'appui long ; « Démarrer » ne part plus deux fois sur un double clic.
  - Historique des zones : « Restaurer » demande confirmation et ne propose que les versions de l'étage affiché.
  - Programmations du robot : la liste est relue sur le robot avant chaque modification (sauf dans les 30 s qui suivent la précédente, qu'elle contient déjà) ; une programmation supprimée dans l'appli Dreame ne revient plus.
  - Sauvegarde de carte : une sauvegarde précédente apparue en retard ne peut plus servir de preuve à la nouvelle.
  - Les actions `dreame_control.*` qui modifient la carte ou le robot en profondeur, et `vacuum.send_command`, sont réservées aux administrateurs quand un utilisateur les appelle, directement ou par un script qu'il lance (les automatisations le peuvent toujours).
  - Petites corrections : menu d'appui long fermé au changement d'étage ; avec des modifications non enregistrées, la fenêtre de la tuile demande avant de se fermer et le navigateur avant de quitter la page ; un réglage refusé ne laisse plus d'erreur dans la console ; noms des pièces d'un nettoyage passé tirés de sa propre carte ; la suppression d'une carte compte aussi les programmations du robot sur ses pièces ; noms de carte ou de pièce vides refusés ; une image de fond utilisée par un autre robot est gardée ; une modification interrompue par un rechargement de l'intégration n'envoie rien ; une erreur de préparation de Dreame Control ne bloque plus le robot.

## 1.5.0 — 2026-12-08

- **Présence des programmations expliquée et au choix** : l'éditeur du Planning indique sur quoi se base « maison vide » (par défaut la zone Maison de Home Assistant, c'est-à-dire les personnes à la maison) et ce qui détecte une présence en ce moment. Vous pouvez la baser sur les entités de votre choix : personnes, traceurs, capteurs de présence, d'occupation ou de mouvement (une entité indisponible compte comme une présence). Une condition modifiée dans Home Assistant reste conservée.
- **Fiche Appareil** (Réglages) : modèle, micrologiciel, réseau et signal Wi-Fi, adresse IP, fuseau horaire, langue de la voix.
- **Alertes de la station** dans la carte Entretien : réservoir d'eau propre vide ou absent, réservoir d'eau sale plein, sac à poussière à vérifier, détergent bas (modèles équipés).
- **Historique** : mode de nettoyage (personnalisé, CleanGenius…) et pièces que le robot n'a pas pu atteindre, avec le motif (porte fermée, passage trop bas…), sur les modèles qui le signalent.
- **Télécommande** : aussi au clavier avec Z Q S D (W A S D en QWERTY).
- **Réglages par pièce** : type de serpillière, pour les modèles qui en changent seuls.
- **Correction — réglages rapides du nettoyage** : le type de lavage n'apparaissait jamais sous les commandes (nom erroné) ; le mode CleanGenius y est ajouté. Un test vérifie désormais que chaque réglage lu par l'interface existe dans l'intégration.

## 1.4.0 — 2026-12-08

- **Ordre de nettoyage** : dans Carte & zones › Pièces, « Définir l'ordre » permet de toucher les pièces dans l'ordre voulu, sur la carte ou dans la liste ; les numéros s'affichent sur la carte au fur et à mesure. Les pièces non touchées suivent, dans leur ordre actuel. Envoi par la même commande protégée que les autres réglages de pièces (robot joignable, une modification à la fois, étage vérifié).
- **Historique plus lisible** : nettoyages regroupés par jour (« Aujourd'hui », « Hier », puis la date), bilan des 7 derniers jours (nettoyages, durée, surface), et départs annulés tout de suite (0 min, 0 m²) repliés derrière un bouton.
- **Motif d'arrêt** : chaque nettoyage indique qui l'a lancé et, s'il a été interrompu, qui l'a arrêté (personne, script, automatisation, ou le robot / hors de Home Assistant), les pauses, les erreurs rencontrées (traduites, avec leur explication quand le nettoyage est ouvert) et le motif donné par le robot sur les modèles qui le signalent. Lu dans le journal de bord de Home Assistant (conservé 10 jours par défaut). Quand le robot signale son état après coup, sans l'origine, l'action appelée juste avant sur ce robot est utilisée (administrateurs seulement, comme le veut Home Assistant) ; sinon l'origine est omise plutôt que devinée.
- **Correction — notifications « Nettoyage terminé »** : au départ d'un nettoyage, les téléphones pouvaient recevoir plusieurs fois « Nettoyage terminé : 0 m² en 0 min » (le robot renvoie un moment son état précédent « tâche terminée », pris pour une fin de tâche) ; et la vraie fin était parfois notifiée deux fois. Désormais une seule notification par nettoyage, à sa vraie fin.
- **Nettoyage du code** : retrait de la notification des programmations de la bêta 0.9 et du bandeau « Réenregistrer » des programmations enregistrées par la 1.0.0, ainsi que du code inutilisé. Une programmation par pièces ou zones enregistrée par la 1.0.0 n'est plus signalée : réenregistrez-la une fois depuis le Planning.

## 1.3.0 — 2026-12-07

- **Chargement plus léger** : le fichier chargé sur chaque page de HA passe de 416 à 243 Ko. Seule la langue de l'utilisateur est téléchargée, et les onglets Carte & zones, Planning, Réglages et Historique ne sont chargés qu'à leur première ouverture. Si l'un d'eux ne peut pas être chargé (connexion perdue, ou fichiers remplacés par une mise à jour de l'intégration), l'interface le dit et propose de recharger la page.
- **Chargement plus doux** : une silhouette de plan grisée qui pulse doucement remplace « Chargement de la carte… », et chaque onglet apparaît en léger fondu.
- **Carte native** : passage en fondu enchaîné entre l'image de l'intégration et le dessin de Dreame Control, dans les deux sens.
- **Moins d'animations** : si le système le demande, les animations continues (anneau du robot, pastille de la pièce en cours) sont coupées, comme les autres.
- **Vibration** : un retour haptique bref accompagne l'appui long sur la carte, le choix d'une pièce, les bascules (verrou, 3D, carte native) et le bouton menu. Home Assistant s'en charge (vibration du navigateur ou appli compagnon), selon le réglage « Vibration » du profil.
- **Carte Lovelace** : les boutons flottants de la carte (localiser, verrouiller, 3D, carte native) se rangent dans un bouton menu. Un appui le déplie en cascade, un nouvel appui, un appui sur la carte ou Échap le replie. Une pastille sur le bouton menu signale qu'un réglage est actif (verrou, 3D ou carte native). L'animation est coupée si le système demande moins d'animations. L'en-tête du panneau garde ses boutons.

## 1.2.1 — 2026-12-07

- **Carte native** : le robot avance désormais en douceur au lieu de sauter d'une position à l'autre, et son trajet le suit, comme sur le dessin de Dreame Control. L'intégration dessine l'image sans le robot ni le trajet, avec les mêmes réglages que la caméra de carte (couleurs, icônes, objets masqués). Dreame Control les dessine par-dessus, et l'image n'est renvoyée que lorsqu'elle change. Les notifications et la caméra de carte ne changent pas.

## 1.2.0 — 2026-12-07

- **Carte native** : nouveau bouton sur la carte (panneau et carte Lovelace, choix mémorisé par robot et par appareil). Il affiche l'image dessinée par l'intégration, la même que celle des notifications, au style de l'appli Dreame, à la place du dessin de Dreame Control. La sélection des pièces, les zones, les étiquettes et l'appui long restent disponibles par-dessus. La vue 3D, les aperçus (historique, récupération) et l'édition des zones gardent le dessin de Dreame Control.

## 1.1.0 — 2026-12-07

**Changement important** : Home Assistant **2026.10** minimum (la 1.0.0 annonçait 2025.1, jamais testée) ; HACS ne proposera pas cette version à une installation plus ancienne.

- Dernières corrections :
  - **Membre du foyer non administrateur** : le Planning, l'Agenda et « Lancer maintenant » (avec sa protection contre les pièces d'un autre étage) lisent de nouveau les programmations, par une commande en lecture seule limitée aux automatisations de ce robot (détail des seules programmations Dreame Control simples).
  - **Bascule depuis Dreame Vacuum** : déclencheurs sur les événements `dreame_vacuum_*` de ce robot réécrits en `dreame_control_*` (les autres, et ceux sans filtre d'entité sauf s'il est certain qu'aucun autre robot ne reste sous Dreame Vacuum, listés pour correction à la main) ; entités que vous aviez activées sous Dreame Vacuum réactivées ; « Afficher comme » et catégories repris ; historique plus long de Dreame Vacuum de nouveau utilisé par les statistiques.
  - **Programmations** : une action ou condition « dc: » dupliquée dans l'éditeur de HA rend la programmation « avancée » (elle n'est plus supprimée au prochain enregistrement) ; nom par défaut avec le nom du robot ; liste qui n'est plus écrasée par une réponse ancienne.
  - **Carte** : modifications refusées tant que la carte du robot n'est pas chargée (au démarrage de HA, une restauration pouvait écrire les zones sur un autre étage sans instantané) ; étage revérifié après l'instantané ; murs rattachés à une pièce dessinés comme des murs (relief 3D) ; plus de faux « impossible de dessiner la carte » quand seul le calque de sélection est refusé ; couleur principale du profil et formats de couleur récents pris en compte ; plus de glissement de la carte sous le menu de l'appui long ; confirmation avant que l'appui long remplace une tâche en cours ; carte en direct de nouveau envoyée après un rendu raté.
  - **Accessibilité** : choix des pièces au clavier dans le Planning et l'outil Pièces ; réglages à choix nommés pour les lecteurs d'écran ; cibles des obstacles agrandies.
  - **Assist** : « renvoie-le à la base » (avec ou sans tiret) et « send the vacuum home » reconnus ; seules les pièces de la carte sélectionnée de chaque robot sont inscrites, lues par l'identifiant de la carte (deux cartes de même nom ne se confondent plus).
  - **Serveur** : `maps/action` refuse un identifiant de carte inconnu ou nul. Un non-administrateur n'obtient le détail que des programmations Dreame Control simples (une programmation complétée dans HA, par exemple d'une notification, s'affiche « personnalisée »).
  - **Outillage** : contrôle après mise à jour : lecture refusée (jeton non administrateur) signalée au lieu de « aucun problème », messages de Dreame Vacuum ignorés ; CI : la dernière version de HA est vérifiée réellement installée, actions GitHub en version Node 24, mises à jour de dépendances hebdomadaires (Dependabot, vers la branche dev) ; outils de développement à jour (vitest 5, puppeteer 26 : plus aucune vulnérabilité connue) ; serveur des captures limité à la machine locale.
- Nouvelles corrections :
  - **Bascule depuis Dreame Vacuum** : les actions `dreame_vacuum.*` des automatisations de ce robot sont réécrites en `dreame_control.*` (elles ne pilotaient plus rien après la bascule) ; automatisations « appareil » listées pour correction à la main ; correction des automatisations relançable si l'onglet a été fermé pendant la bascule ; texte d'explication corrigé ; la carte « Automatisations à corriger » peut être ignorée (elle ne revient que pour une automatisation nouvellement concernée).
  - **Utilisateur non administrateur** : plus d'appel à une API réservée aux administrateurs (risque de « tentative de connexion échouée » répétée, voire de bannissement d'IP).
  - **« Reprendre »** : n'est plus proposé (bandeau d'erreur, bouton principal) quand aucune tâche n'est en cours, au lieu de lancer un nettoyage complet.
  - **Carte** : carte blanche sur iPhone après agrandissement détectée et redessinée plus petite ; aperçu réduit enfin affiché ; cartes tournées de 90°/270° dans le même sens que l'image de la caméra ; disposition téléphone sur les anciens Safari ; repli des couleurs sur iOS < 16.2 (toute l'interface) ; erreur d'obstacle affichée dans la bonne fenêtre ; fenêtre de la tuile à jour après la bascule ; étiquettes masquées pendant le passage 2D/3D ; éditeurs de carte qui réessaient si HA ne répond pas.
  - **Serveur** : restauration d'un autre étage qui échoue → étage d'avant resélectionné ; nouveaux instantanés de zones comparés strictement à l'étage, versions sans étage ignorées à l'import ; pièces masquées, type de sol, tapis et choix de la nouvelle carte protégés (verrou, étage, connexion) ; renommages confirmés par le robot ; preuve de sauvegarde plus stricte ; renommer une pièce sans changer son nom ne bloque plus l'éditeur ; Assist ne reconnaît que les pièces connues (« nettoie la vaisselle » n'est plus intercepté) et un nom de pièce avec un caractère spécial (`\`, `;`…) ne casse plus les commandes vocales de HA ; noms de pièces avec tiret ou dans d'autres écritures (thaï, devanagari…) reconnus ; deux pièces de même nom ne sont plus devinées (aucune n'est nettoyée) ; renommer une pièce absente de la carte est refusé tout de suite.
  - **Planning** : « Lancer maintenant » prévient de l'attente d'une maison vide ; import qui ne prend plus une programmation différente pour un doublon ; nom par défaut qui suit l'heure ; automatisation YAML de paquet en lecture seule ; suppression d'une carte : programmations concernées signalées.
  - **Outillage** : contrôle CI avec la dernière version de Home Assistant et exécution hebdomadaire ; captures qui échouent sur carte vide ou mauvais onglet ; contrôle après mise à jour qui lit les traces des programmations ; test de compatibilité appliqué au bundle publié ; texte complet d'Apache-2.0 dans les licences.
- Corrections complémentaires :
  - Tapis : enregistrer un tapis garde l'identifiant (donc le type, les franges et le nettoyage réglés) et la forme ovale de tous les tapis ; les zones ne sont renvoyées au robot que si elles ont changé.
  - Bascule depuis Dreame Vacuum : les programmations Dreame Control qui visaient une entité renommée sont listées puis corrigées ; correspondance des entités par plateforme.
  - Fusion, division et éléments de carte refusés si l'étage change pendant la sauvegarde, et fusion, division et tapis refusés si un nettoyage démarre pendant celle-ci ; restauration sans réponse du robot signalée clairement ; renommer une carte exige un nom (dans l'interface).
  - Import : un robot réinstallé est reconnu ; une automatisation d'un autre robot n'est jamais écrasée ; fichier malformé sans plantage.
  - Carte : obstacle d'un aperçu sans photo ni « Ignorer » erronés ; aperçu trop grand réduit ou abandonné proprement ; choix de robot ignoré quand le sélecteur est désactivé ; cible d'un « aller ici » affichée ; zoom conservé au redimensionnement ; focus rendu à la fermeture des fenêtres.
  - Tapis détectés que vous aviez ignorés : restent ignorés après un enregistrement. Identifiant de robot des sauvegardes propre à votre installation de Home Assistant (une sauvegarde plus ancienne est reconnue par l'appareil ou par son nom).
  - Anciennes programmations 0.9 supprimées avec l'appareil ; avis de licence tiers (Lit, icônes MDI) dans le paquet.
- Fiabilité des modifications de carte et de l'import :
  - Zones « enregistrées » seulement avec l'accusé de réception du robot ; tapis, seuils, meubles et rideaux passés par le serveur (verrou, étage, sauvegarde, refus pendant un nettoyage s'il y a des tapis) ; fusion, division, renommage de pièce et choix de carte refusés pendant un nettoyage ; restauration d'après le fichier de la version (refusée si cette version n'existe plus).
  - Import d'un autre robot : seulement les nettoyages complets ; ancien fichier d'un autre robot reconnu ; doublons évités même si l'identifiant a disparu ; deux programmations importées dans la même milliseconde ne s'écrasent plus.
  - « Attendre que la maison soit vide » ne démarre plus si la présence est inconnue (programmations nouvelles ou réenregistrées ; celles enregistrées avant sont signalées dans le Planning avec un bouton « Réenregistrer ») ; secondes d'une heure réglée dans HA conservées ; Enregistrer désactivé sans heure valide.
  - Bascule : entités sans équivalent listées avant de confirmer. Programmations de la bêta 0.9 (non reprises par la 1.0.0) signalées une fois au démarrage par une notification qui les liste en détail (heure, jours, pièces ou zones, passages, aspiration, présence), pour les recréer.
  - Carte et gestes : voir les corrections de la carte (3D sur carte tournée, photos d'obstacles, canvas refusé sur iPhone, accessibilité de la fenêtre et des onglets).
  - Assist ne réagit plus à « lave… » (« lave la vaisselle »). Licences (projet, amont) incluses dans le paquet installé.
  - Outillage : contrôle CI que le code amont généré correspond au script de synchro ; test de contrat élargi ; contrôle après mise à jour avec certificat vérifié par défaut.
- **Correctifs importants**
  - Programmations par pièces ou zones : elles comparaient le mauvais identifiant de carte (carte en direct au lieu de l'étage) et ne partaient jamais. Une programmation enregistrée avec l'ancien identifiant est signalée dans le Planning, avec un bouton « Réenregistrer » (rien n'est modifié sans votre clic).
  - Fusion et division de pièces : le mauvais identifiant de carte était envoyé au robot (échec probable sur un seul étage).
  - Plusieurs étages : modifier une programmation d'un autre étage ne la rattache plus à l'étage affiché ; « Lancer » refuse une programmation d'un autre étage ; noms de pièces qui ne sont plus mélangés entre étages ; fusion ou division refusée si l'étage a changé pendant l'édition.
  - Sauvegarde du robot avant une modification : un ancien « réussi » n'est plus pris pour le nouveau, une réussite brève n'est plus manquée. La sauvegarde n'est considérée faite que sur une preuve réelle (sinon vous choisissez de continuer sans) ; restauration précédée d'une sauvegarde quel que soit l'étage ; suppression, restauration et cartographie refusées pendant un nettoyage ; confirmations de suppression et de cartographie plus explicites (irréversible, versions de récupération perdues).
  - Import d'une sauvegarde : met à jour sans écraser les modifications faites dans HA, sans doublon, ignore une puissance inconnue du robot.
  - Version d'historique d'un autre étage : message clair. Seuil d'usure modifié pris en compte immédiatement. Appui long sur une carte d'aperçu (récupération, historique) : plus d'action envoyée au robot ; sur la carte Wi-Fi, seule « Le routeur Wi-Fi est ici » reste proposée.
  - La notification « vidage automatique non effectué (Ne pas déranger) » ne revient plus à chaque démarrage de Home Assistant.
- **Carte** : zones en biais affichées avec leur angle (avertissement avant de les enregistrer, le robot ne reçoit que des zones droites) ; tapis ovales ; carte Wi-Fi sans fausses pièces ; pincement qui déplace aussi la carte ; deux doigts fiables en mode coopératif ; mode coopératif correct sur iPad en paysage ; carte qui ne reste plus blanche si l'iPhone refuse un canvas ; animation reprise correctement au retour sur la page.
- **Interface** : modifications non enregistrées signalées aussi en fermant la fenêtre ou en changeant de robot ; Planning en lecture seule pour un non-administrateur ; messages d'erreur lisibles ; unités du capteur respectées ; seuil d'usure réglé utilisé partout (pour un administrateur ; seuil par défaut sinon) ; historique sans « Interrompu » à tort ; sélection des pièces possible au clavier (liste de pièces) ; accessibilité (rôles, libellés, menu au clavier).
- **Serveur** : bascule depuis Dreame Vacuum plus sûre (reprise conservée en cas d'échec partiel, pas de double exécution, alias et exposition à Assist repris, entités désactivées par l'utilisateur seulement) ; panneau latéral retiré quand il n'y a plus d'appareil ; Assist : noms de pièces contenant « et », phrases retirées sans appareil ; notifications distinctes par type ; restes inactifs de la carte payante retirés.
- **Traductions** : assistant de configuration traduit en allemand, espagnol, italien et néerlandais ; allemand au vouvoiement, interface en espagnol au tutoiement ; clés inutilisées retirées.
- **Qualité** : Home Assistant 2026.10 minimum (version testée) ; tests de l'interface (Vitest), test de contrat interface ↔ serveur, analyse statique (ruff), tests sur la version minimale de HA dans le CI, script de vérification complet, contrôle en lecture seule après mise à jour, captures du README en anglais.

## 1.0.0 — 2026-12-06

Première version stable. Tout ce qui suit a été ajouté ou corrigé depuis la bêta 0.9.0.

**Changement important depuis la 0.9.0** : les programmations de la bêta (planificateur interne, événement `dreame_control_schedule`) sont remplacées par de vraies automatisations Home Assistant ; les anciennes ne sont pas reprises automatiquement, il faut les recréer dans le Planning.

Arrivé entre la bêta et la 1.0.0 :

- Après une cartographie, un bandeau demande de garder la nouvelle carte ou de revenir à la précédente (le robot attend ce choix). La confirmation de la cartographie rapide prévient que la nouvelle carte remplace l'actuelle.
- Robot affiché sur sa base quand il y est et que la carte n'a pas de position (ex. après restauration d'une carte). Télécommande : mention que le robot n'envoie pas sa position pendant le pilotage manuel.
- Les programmations sont désormais de vraies automatisations Home Assistant (catégorie et étiquette « Dreame Control ») : visibles dans la liste des automatisations, toutes les options, traces. L'onglet Planning liste toutes les automatisations du robot ; éditeur simple avec présence (annuler / attendre que la maison soit vide) et « ne pas refaire si déjà nettoyé aujourd'hui » ; les automatisations personnalisées s'ouvrent dans l'éditeur de Home Assistant. Le planificateur interne est retiré.
- Assistant de bascule (Réglages) : remplace Dreame Vacuum et donne ses identifiants d'entités et personnalisations à Dreame Control, les automatisations et tableaux de bord continuent de fonctionner.
- Éditeur visuel de la carte Lovelace (robot, présentation, onglets, hauteur) avec variantes compacte et carte seule. Mode Point (aller ici, nettoyer autour). Modes de nettoyage rapides. Pièces avancées (type, masquer, type de sol et sens des lames, ordre sur la carte). Graphique d'activité (semaine / mois). Export / import. Notifications téléphone (fin avec la carte, erreurs avec boutons Reprendre / Base, consommables usés), pièces usées ajoutées à une liste « À faire ». Commandes vocales Assist (FR / EN). Carte de couverture Wi-Fi (modèles compatibles).
- Interface en allemand, espagnol, italien et néerlandais. Édition expérimentale des meubles et rideaux (modèles compatibles). Limites connues dans le README.
- Carte Lovelace : onglets fixes, seul le contenu de l'onglet défile ; hauteur automatique (sans hauteur fixée) : la carte s'agrandit selon son contenu ; un doigt fait défiler la page, deux doigts déplacent / zooment la carte (Ctrl + molette sur PC) ; bouton cadenas ; le bouton de localisation centre sur le robot (nouvel appui : toute la carte). Nouvelle carte tuile (état et boutons) qui ouvre la vue complète dans une fenêtre.
- Nouvelle disposition façon appli pour la page Dreame Control et la fenêtre de la tuile : en-tête d'état (robot avec anneau de batterie, état, prochain et dernier nettoyage, alertes d'entretien), grande carte, contenu de l'onglet dans un panneau qui monte depuis le bas (poignée à glisser ou toucher), barre d'onglets en bas ; cartes Home Assistant séparées, toute la largeur. La carte Lovelace garde sa disposition.
- La page Dreame Control devient une console de contrôle : onglets de pages en haut (Contrôle, Carte & zones, Planning, Réglages, Entretien, Historique) ; sur grand écran, une colonne de cartes (état avec batterie / surface / durée, nettoyage, réglages du nettoyage, agenda, entretien) à côté d'une grande carte avec son en-tête ; sur téléphone, une colonne, la carte d'abord ; Réglages et Entretien en grille de cartes. Remplace la disposition façon appli.

Corrections et ajouts de la 1.0.0 :

- Fonctions de l'appli ajoutées (modèles équipés ; non testées sur le D10 Plus) : type et nettoyage de chaque tapis ; obstacle détecté par erreur à ignorer (ou plus) ; réglages de serpillière par pièce (humidité, trajet, pression, température) ; raccourcis renommés ou supprimés ; nouvelle carte par cartographie complète ; position du routeur sur la carte Wi-Fi ; recherche dans les réglages.
- Compléments :
  - Programmations par pièces ou zones liées à leur carte : sur un autre étage, elles ne partent pas (signalé dans la liste). Sélection du Nettoyage et brouillon de programmation vidés au changement de carte.
  - Carte suspendue quand l'onglet est caché depuis 30 s (tablette murale, écran éteint) : le robot n'est plus interrogé pour rien ; reprise au retour.
  - Historique : la carte d'un nettoyage est retrouvée par sa date exacte (deux nettoyages dans la même minute ne décalent plus l'affichage).
  - Télécommande : ordres envoyés dans l'ordre, arrêt toujours en dernier ; au premier échec elle s'arrête avec un message ; pilotage aux flèches du clavier.
  - Import d'une sauvegarde : les versions de zones du fichier rejoignent l'historique (même robot).
  - Programmations : un délai d'attente enregistré autrement par HA (objet, secondes, 1 h 30) n'est plus écrasé à l'enregistrement.
- Actions (nettoyer des pièces, des zones…) : le choix de l'aspirateur fonctionne de nouveau dans l'éditeur visuel de HA (il cherchait les entités de Dreame Vacuum).
- Corrections :
  - Éditeur et cartes : réservés aux administrateurs (message à la place des outils sinon) ; édition abandonnée si la carte change, zones envoyées avec la carte attendue ; sauvegarde avant restauration (modèles compatibles) ; confirmation avant vidange, vidage du réservoir, auto-réparation de la base et sauvegarde de carte ; avertissement avant de quitter un onglet avec des modifications non enregistrées.
  - Carte : pièces masquées ni dessinées ni cliquables, cadrage sans elles ; trajets avec serpillière reconnus comme nettoyage ; sélection dans un calque séparé et trajet mémorisé (gestes plus fluides) ; la vue ne dérive plus quand la carte s'agrandit, et revient à l'ensemble au changement d'étage ; murs 3D plus coupés aux bords ; gestes corrigés (double-clic, stylet, trois doigts, geste interrompu sur une forme, suppression d'une forme au clic).
  - Nettoyage : « Reprendre » seulement en pause ou en erreur, et reprend vraiment en erreur ; progression sans pourcentage pour un nettoyage localisé ou un « aller ici ».
  - Planning : état activé à jour, carte Agenda rafraîchie après un enregistrement, chargement plus rapide ; import de sauvegarde vérifié (liste affichée avant confirmation, programmations reconstruites pour le robot, zones d'un autre robot ou d'une autre carte refusées).
  - Assist : pièces de la carte sélectionnée seulement ; réponses claires (aucun robot, plusieurs aspirateurs, échec).
  - Notifications : pas d'alerte pour une erreur déjà présente au démarrage ni au retour d'une indisponibilité.
  - Divers : bascule depuis Dreame Vacuum reprenable si HA s'arrête au milieu ; robots pas encore chargés écartés, carte rechargée après un rechargement de l'appareil ; « Chargement » au lieu de « Aucun appareil » ; dates dans le fuseau du profil HA ; unités des durées respectées ; pop-up libéré à la fermeture, adapté à l'encoche de l'iPhone, Échap sans effet sous une boîte de dialogue HA ; accessibilité (clavier sur la tuile, rôles, libellés).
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
- Programmations exécutées par Home Assistant : heure, jours ou une seule fois, complet / pièces / zones, passages, aspiration, « seulement si personne n'est à la maison » ; lancement immédiat, activation / désactivation. Événement `dreame_control_schedule` après chaque exécution (retiré en 1.0.0).
- Interface en onglets : Nettoyage, Carte, Programmes. Bundle servi en no-cache (mises à jour sans vider le cache du navigateur).
- Tests automatiques (parcours de configuration, programmations, historique) en CI.
- Onglet Réglages (groupés, s'adapte à chaque modèle), onglet Entretien (consommables avec usure et remise à zéro, statistiques), onglet Historique (chaque nettoyage avec sa carte et son trajet sur la carte principale).
- Réglages par pièce (aspiration / passages personnalisés, ordre de nettoyage) et choix de l'étage pour les cartes multi-étages, dans Carte → Pièces.
- Gestion des cartes (versions de récupération avec aperçu et restauration, renommer, supprimer, choisir, cartographie rapide), télécommande, raccourcis, tapis / seuils / meubles / obstacles IA avec photo (modèles compatibles). Rendu lissé de la carte (contours arrondis, diagonales nettes), redessiné seulement quand la carte change vraiment.
- Erreurs et avertissements : bandeau sur la carte avec l'explication traduite, l'illustration de la solution et des actions (reprendre, retour base, effacer l'avertissement). Icône de l'intégration (brand).
