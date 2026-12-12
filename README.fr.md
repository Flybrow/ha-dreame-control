# Dreame Control

[![English](https://img.shields.io/badge/lang-English-lightgrey)](README.md) [![Français](https://img.shields.io/badge/lang-Fran%C3%A7ais-blue)](README.fr.md)

Intégration Home Assistant gratuite et tout-en-un pour les aspirateurs robots
Dreame, avec une interface entièrement visuelle : carte en direct, nettoyage
par pièce ou par zone, éditeur de carte, programmations, réglages, entretien et
historique — tout ce que fait l'appli mobile, aux couleurs de votre Home
Assistant.

![Carte en direct et nettoyage par pièce](https://raw.githubusercontent.com/Flybrow/ha-dreame-control/main/assets/clean-dark.png)

> **Version 1.6.0.** Testée au quotidien sur un DreameBot D10 Plus ; les
> fonctions propres à d'autres modèles (caméra, lavage des serpillières,
> reconnaissance des tapis…) ne sont pas encore confirmées partout (voir
> [Testé](#testé)). Vos retours sont les bienvenus dans les
> [issues](https://github.com/Flybrow/ha-dreame-control/issues).

## Fonctions

Liste complète, onglet par onglet : [FEATURES.fr.md](FEATURES.fr.md).

- **Autonome** : une seule installation, rien d'autre à installer. Le backend
  de l'appareil est inclus (voir [Crédits](#crédits)).
- **Panneau latéral**, **carte Lovelace** (`custom:dreame-control-card`) et
  **tuile** compacte (`custom:dreame-control-tile-card`, qui ouvre la vue
  complète dans une fenêtre). Style natif Home Assistant (couleurs du thème,
  clair / sombre), pensé pour téléphone, tablette murale et PC. **Léger** : seule
  votre langue est téléchargée, et les onglets moins utilisés (Carte & zones,
  Planning, Réglages, Historique) le sont à leur première ouverture.
  **Retour haptique** (appui long, choix d'une pièce, bascules), selon le
  réglage « Vibration » de votre profil Home Assistant.
- **Carte en direct** : robot qui se déplace en douceur, trajet, pièces, base,
  contours lissés, vue 2D ou 3D ; zoom (pincement / molette), déplacement.
  Bouton **carte native** : l'image dessinée par l'intégration (celle jointe aux
  notifications, au style de l'appli Dreame), avec par-dessus le robot qui se
  déplace en douceur, son trajet, la sélection des pièces, les zones et les
  étiquettes ; passage en fondu entre les deux. Sur la carte Lovelace, les boutons de la carte (localiser,
  verrouiller, 3D, carte native) se rangent dans un **bouton menu**.
  **Appui long** (ou clic droit) sur la carte : nettoyer cette pièce, l'ajouter
  à la sélection, ouvrir ses réglages, aller à ce point, nettoyer autour.
- **Nettoyage** : complet, **par pièces** (touchées sur la carte ou dans la
  liste, ordre des touches = ordre de nettoyage), **par zones** (jusqu'à 5
  rectangles à déplacer et redimensionner, ou créés en touchant une zone de
  nettoyage nommée, un meuble ou un tapis, ou en le cochant dans la liste), point précis, passages, aspiration, pause / arrêt / base, raccourcis,
  **télécommande** (aussi au clavier), progression du nettoyage en cours.
- **Éditeur de carte** : zones interdites, zones sans serpillière, murs
  virtuels, tapis et seuils (modèles compatibles). Chaque enregistrement garde
  la version précédente dans Home Assistant : **restauration** après
  confirmation. Deux sections : **Gestion des zones** et **Gestion de la carte**.
  **Zones de nettoyage nommées** (tous les robots) : rectangles nommés gardés
  dans Home Assistant, lancés en les touchant, par leur bouton, une
  programmation, Assist ou l'action `dreame_control.vacuum_clean_named_zone` ;
  nom affiché sur la carte au choix. **Meubles** du robot (modèles compatibles).
  **Image de fond** : un plan de votre logement affiché sur la carte, par étage.
- **Pièces** : renommer, diviser, fusionner, masquer, type ; aspiration,
  eau, passages, mode, trajet et réglages de serpillière par pièce (selon le
  modèle), **ordre de nettoyage** (touchez les pièces dans l'ordre sur la
  carte), choix de l'étage.
- **Tapis** (modèles qui les reconnaissent) : type de chaque tapis et façon de
  le nettoyer (éviter, retirer la serpillière, ignorer…).
- **Cartes** : les versions de récupération gardées par le robot, **en aperçu
  sur la carte** avant restauration ; renommer, supprimer, cartographie rapide
  ou complète ; carte Wi-Fi avec la position du routeur.
- **Programmations exécutées par Home Assistant** (de vraies automatisations,
  la programmation n'est pas stockée dans le robot) : heure et jours, complet / pièces / zones,
  passages, aspiration, réglages du robot avant le nettoyage (mode, eau,
  renfort sur tapis, réglages par pièce… selon le modèle), *seulement si
  personne n'est à la maison* (ou attendre que la maison soit vide), pas deux
  fois par jour, **plus de déclencheurs et de conditions** dans l'éditeur
  d'automatisations de Home Assistant, lancement immédiat.
- **Programmations du robot** (comme dans l'appli Dreame, elles partent même
  sans Home Assistant) : heure, chaque semaine ou une fois, complet ou pièces,
  aspiration et eau ; activer, créer, modifier, supprimer.
- **Réglages** groupés par thème, avec recherche, adaptés à chaque modèle (ne
  pas déranger, vidage automatique, tapis, serpillière, son, verrouillage
  enfant…). **Raccourcis** de l'appli : lancer, renommer, supprimer.
- **Entretien** : consommables avec barres d'usure et remise à zéro,
  statistiques.
- **Historique** : nettoyages regroupés par jour avec le bilan des 7 derniers
  jours ; les départs annulés tout de suite sont repliés ; **qui a lancé et qui
  a arrêté** chaque nettoyage (personne, script, automatisation, ou hors de
  Home Assistant), les **erreurs** rencontrées avec leur explication, et le
  motif donné par le robot (modèles qui le signalent) ; chaque nettoyage avec
  **sa carte et son trajet** sur la carte principale.
- **Erreurs** : bandeau avec l'explication, l'illustration de la solution et des
  actions ; obstacles détectés par l'IA avec leur photo, à ignorer en cas de
  fausse détection (modèles à caméra).
- **Notifications** (téléphone, appli Home Assistant) : fin de nettoyage avec la
  carte, erreur avec boutons Reprendre / Base, consommable usé ; ajout possible
  à une liste « À faire ».
- **Commandes vocales Assist** : « Nettoie la cuisine », « Aspire le salon deux
  fois », « Nettoie la zone canapé », « Renvoie l'aspirateur à la base »…
- **Sauvegarde dans un fichier** : zones et murs, versions sauvegardées et
  programmations, à exporter et réimporter.
- **Bascule depuis Dreame Vacuum** : un assistant reprend les identifiants
  d'entités d'origine (`vacuum.xxx`, `sensor.xxx`…) et leurs personnalisations,
  pour que vos automatisations et tableaux de bord continuent de fonctionner.
  Les entités sans équivalent sont listées avant de confirmer, ainsi que les
  programmations Dreame Control qui visent une entité renommée : elles sont
  corrigées pendant la bascule. Les scripts, tableaux de bord et automatisations
  écrites en YAML qui visent ces entités sont à modifier à la main.
- Interface en français, anglais, allemand, espagnol, italien et néerlandais.

| Éditeur de carte | Planning | Téléphone |
|---|---|---|
| ![Éditeur](https://raw.githubusercontent.com/Flybrow/ha-dreame-control/main/assets/editor-dark.png) | ![Planning](https://raw.githubusercontent.com/Flybrow/ha-dreame-control/main/assets/planning-light.png) | ![Téléphone](https://raw.githubusercontent.com/Flybrow/ha-dreame-control/main/assets/phone-light.png) |

| Vue 3D | Réglages (avec recherche) | Tuile de tableau de bord |
|---|---|---|
| ![Vue 3D](https://raw.githubusercontent.com/Flybrow/ha-dreame-control/main/assets/3d-dark.png) | ![Réglages](https://raw.githubusercontent.com/Flybrow/ha-dreame-control/main/assets/settings-dark.png) | ![Tuile](https://raw.githubusercontent.com/Flybrow/ha-dreame-control/main/assets/tile-light.png) |

*Les captures montrent un logement fictif (mode démo).*

## Installation

1. HACS → rechercher **Dreame Control**. S'il n'apparaît pas encore (inclusion
   au catalogue par défaut en cours de validation) : *Dépôts personnalisés* →
   ajouter `https://github.com/Flybrow/ha-dreame-control`, type *Intégration*.
2. Télécharger **Dreame Control**, redémarrer Home Assistant (version 2026.10
   ou plus récente).
3. *Paramètres → Appareils et services → Ajouter une intégration → Dreame Control*.
   - Si **Dreame Vacuum** est installé, choisir *Importer depuis Dreame
     Vacuum* : même appareil et mêmes identifiants, rien à saisir.
   - Sinon, se connecter avec un compte Dreamehome, Xiaomi Home, MOVAhome ou
     TROUVER, ou en connexion locale (adresse IP et jeton du robot ; sans
     compte, la carte n'est pas disponible).
4. Ouvrir **Dreame Control** dans la barre latérale, ou ajouter la carte
   `custom:dreame-control-card` ou la tuile `custom:dreame-control-tile-card`
   à un tableau de bord.

Dreame Control a son propre domaine (`dreame_control`) : il peut tourner à
côté de *Dreame Vacuum* le temps de l'essayer. **Retour en arrière** : tant que
vous n'avez pas lancé la bascule, supprimer Dreame Control suffit, Dreame
Vacuum n'est pas touché. **La bascule, elle, est définitive** : elle supprime
l'entrée Dreame Vacuum pour en reprendre les identifiants ; revenir ensuite à
Dreame Vacuum demande de le reconfigurer. Les programmations créées par Dreame
Control sont des automatisations (catégorie et étiquette « Dreame Control ») :
supprimez-les aussi si vous désinstallez, ainsi que la catégorie et l'étiquette
si vous n'en avez plus l'usage.

## Bon à savoir

- **Cadence de la carte en direct** : le cloud envoie une nouvelle position
  toutes les ~2,5 à 4 s (comptes Xiaomi) ; le robot glisse d'une position à
  l'autre, avec environ une position de retard, comme dans l'appli.
- **Cartes de récupération** : la plupart des robots n'en gardent que 3, chaque
  modification de carte chasse la plus ancienne. Les zones et murs sont aussi
  sauvegardés dans Home Assistant (30 versions).
- **Notifications** : si Dreame Vacuum est aussi installé, les deux
  intégrations envoient des notifications ; désactivez-les dans les options de
  l'une d'elles. Une erreur déjà présente au démarrage de Home Assistant n'est
  pas notifiée, et l'information « vidage automatique non effectué (Ne pas
  déranger) » n'est signalée qu'au moment où elle se produit.
- **Modifications de carte protégées** : réservées aux administrateurs, dans
  l'interface Dreame Control et pour les actions Home Assistant qui modifient la
  carte ou le robot en profondeur (`dreame_control.vacuum_delete_map`,
  `vacuum_restore_map`, `vacuum_merge_segments`, `vacuum_set_restricted_zone`,
  `vacuum_set_property`, `vacuum.send_command`…) quand un utilisateur les
  appelle, directement ou par un script qu'il lance ; les automatisations le
  peuvent toujours, et les actions de tous les jours (nettoyer, pièces, aller
  à un point) restent ouvertes à tous ; refusées tout de suite si le
  robot est hors ligne ; une seule à la fois par robot (double clic, deux
  onglets) ; une commande refusée par le robot est signalée comme telle. Si la
  carte change pendant l'édition (autre étage), l'édition est abandonnée plutôt
  qu'écrite sur la mauvaise carte. Avant une fusion, une division ou une
  restauration, la carte est sauvegardée par le robot quand le modèle le permet
  (pas sur le D10 Plus) ; sans confirmation réelle de cette sauvegarde, vous
  choisissez de continuer ou non. Supprimer une carte ou relancer une
  cartographie est irréversible (les versions de récupération de cette carte
  disparaissent avec elle) : une confirmation le rappelle, et ces actions sont
  refusées pendant un nettoyage, comme la fusion, la division, le renommage
  d'une pièce et le changement de carte. Tapis, seuils, meubles et
  rideaux passent aussi par le serveur (une modification à la fois, étage
  vérifié, sauvegarde du robot avant quand le modèle le permet), mais le robot
  n'en accuse pas réception ; pièces masquées, type de sol et réglages des
  tapis aussi (une modification à la fois, étage et connexion vérifiés). Le
  choix de la nouvelle carte après une cartographie passe aussi par le serveur,
  et la réponse du robot y est vérifiée. Les zones et les renommages ne sont
  annoncés « enregistrés » qu'avec l'accusé de réception du robot ; sinon
  l'interface indique qu'ils sont envoyés mais pas encore confirmés.
  Restaurer une version d'un autre étage sélectionne cet étage pour le
  sauvegarder : si la restauration n'aboutit pas, l'étage d'avant est
  resélectionné. Une
  version de récupération est restaurée d'après son fichier : si cette version
  n'existe plus, la restauration est refusée.
- **Commandes vocales** : seules les pièces de la carte sélectionnée sont
  reconnues, par leur nom (jusqu'à 3 par phrase) ; une phrase sans pièce connue
  (« nettoie la vaisselle ») est laissée aux autres intentions. « Lance / arrête l'aspirateur » et « renvoie-le à la base » ne
  fonctionnent que s'il n'y a qu'un aspirateur dans Home Assistant.
- **Sauvegarde dans un fichier** : l'import montre la liste des programmations
  avant de confirmer, met à jour sans doublon, reprend les versions de zones
  dans l'historique et refuse les zones d'un autre robot ou d'une autre carte.
  Depuis un autre robot, seules les programmations de nettoyage complet sont
  reprises (les numéros de pièce et les zones n'ont pas de sens ailleurs).
- **Bascule depuis Dreame Vacuum** : les actions `dreame_vacuum.*` des
  automatisations qui visent ce robot sont réécrites en `dreame_control.*` ;
  celles qui désignent l'appareil ou une entité par son identifiant interne
  (déclencheurs et actions « appareil ») sont listées pour être corrigées à la
  main ; les déclencheurs sur les événements `dreame_vacuum_*` de ce robot
  deviennent `dreame_control_*`. Si la correction des automatisations est
  interrompue (onglet fermé),
  elle peut être relancée depuis le même navigateur.
- **Plusieurs étages** : une programmation par pièces ou zones ne part que si
  sa carte est sélectionnée sur le robot ; ses pièces ne se modifient que
  depuis cet étage.
- **Heures des programmations** : celles du fuseau horaire de Home Assistant
  (rappelé dans le Planning s'il diffère de celui de l'appareil). Une
  automatisation « avancée » (modifiée dans HA hors du modèle du Planning)
  n'est jamais réécrite par Dreame Control, et demande confirmation avant d'être
  lancée.
- **Image de fond et zones de nettoyage nommées** : enregistrées par
  étage dans Home Assistant (l'image dans ses images téléversées) ; le robot
  ne les connaît pas. Supprimer une carte depuis Dreame Control les supprime
  aussi. Réservés aux administrateurs, comme les autres modifications de
  carte.
- **Sur téléphone** : un doigt fait défiler la page, deux doigts déplacent et
  zooment la carte ; les zones, meubles et autres formes se déplacent à un doigt.
- **Tablette murale** : la carte se met en pause quand l'onglet est caché depuis
  30 s, et reprend dès qu'il revient.
- **Après une mise à jour** : une page déjà ouverte propose de se recharger.
  Si un onglet ne peut pas être chargé (connexion perdue, ou anciens fichiers
  remplacés par la mise à jour), il le dit et propose aussi de recharger.
- **Moins d'animations** : si votre système le demande (réglage
  d'accessibilité), les animations de l'interface sont coupées.

## Testé

| Fonction | État |
|---|---|
| Carte en direct, nettoyage pièces / zones, réglages, entretien, historique, programmations, éditeur (zones, murs), erreurs, télécommande, choix de la nouvelle carte après cartographie, restauration d'une carte de récupération | Testé (DreameBot D10 Plus) |
| Division / fusion de pièces, multi-étages | À confirmer |
| Image de fond, zones de nettoyage nommées (bouton, action, Assist, Planning), zone créée en touchant un meuble | Nouveau, à confirmer (DreameBot D10 Plus) |
| Tapis (type et nettoyage par tapis), seuils, meubles, photos d'obstacles et obstacles ignorés, raccourcis (lancer, renommer, supprimer), réglages de serpillière par pièce, position du routeur sur la carte Wi-Fi, cartographie complète | Modèles équipés uniquement, à confirmer |

## Limites connues

- **Vidéo en direct** (modèles à caméra) : indisponible, Dreame la diffuse par un canal propriétaire et chiffré réservé à son appli.
- **Position du robot piloté à la main** : le robot ne la transmet pas (télécommande, arrêt). La carte se remet à jour au prochain nettoyage ou à la prochaine cartographie.
- **Zones basses** : affichées mais non modifiables (non pris en charge par le backend de l'appareil).
- **Zones en biais** (dessinées en biais dans l'appli Dreame, modèles récents) : affichées avec leur angle, mais redressées si vous enregistrez les zones depuis Dreame Control (le backend ne sait écrire que des zones droites ; un avertissement le rappelle avant l'enregistrement).
- **Édition des meubles du robot et des rideaux** (modèles qui en gèrent) : expérimentale, pas encore testée sur un vrai robot (confirmation demandée avant l'envoi). Les zones de nettoyage nommées ne sont pas concernées : rien n'est envoyé au robot.
- **Commandes vocales** (Assist) : phrases en français et en anglais.
- **Packs de voix, patrouilles et points prédéfinis** (modèles à caméra) :
  non proposés (pas de catalogue des packs ; patrouilles liées à la vidéo).

## Développement

- `scripts/sync_upstream.py [tag]` régénère le backend de l'appareil depuis
  Tasshack/dreame-vacuum (version dans `upstream/VERSION`, commit vérifié dans
  `upstream/COMMIT`), sans la carte payante ; chaque transformation est vérifiée
  et échoue clairement si l'amont change.
- Interface : `frontend/` (TypeScript + Lit) : `npm ci && npm run build`. Le
  bundle est versionné dans `custom_components/dreame_control/control/www/` :
  un point d'entrée chargé sur chaque page de Home Assistant, servi sous
  `/dreame_control_static/<empreinte>/dreame-control.js`, et des morceaux
  chargés à la demande (`chunks/`, langues et onglets moins utilisés). Le build
  échoue en cas de dépendance circulaire entre modules.
- **Vérifications** : `scripts/check.sh` lance les vérifications locales
  (types, tests de l'interface avec Vitest — dont des tests de composants dans
  un DOM, `frontend/test/dom/` — et leur couverture, bundle à jour, analyse statique ruff, tests
  pytest ; `CHECK_SYNC=1` ajoute le contrôle du code amont généré).
  Le CI fait de même, plus hassfest et la validation HACS, avec les tests Python sur la version minimale annoncée
  (2026.10) et sur la plus récente que l'outil de test de Home Assistant
  propose (il suit HA avec retard), charge l'intégration avec la **dernière**
  version publiée de Home Assistant (`scripts/import_check.py`, qui échoue si pip n'a pas pu installer cette
  dernière version), et vérifie que
  le code amont généré correspond au script de synchro ; il tourne aussi chaque
  semaine sans nouveau commit.
  Couverture des tests : `npm run coverage` (dans `frontend/`) affiche celle de
  l'interface par fichier, `pytest --cov` celle du serveur (code propre au
  projet, pas le code amont généré) ; `scripts/check.sh` et le CI échouent sous
  les planchers fixés dans `frontend/vitest.config.mjs` et `.coveragerc`, à
  relever quand des tests sont ajoutés. Un test de contrat vérifie que
  chaque commande et action appelée par l'interface existe côté serveur, et un
  autre que les fichiers de workflow du CI sont valides.
- **Comparaison visuelle** (CI, job `visual`) : 13 scènes du mode démo
  (`frontend/demo/visual.mjs`) comparées aux images de référence de
  `frontend/visual/baseline/` ; le CI échoue au-delà de 0,1 % de pixels
  différents et joint les captures et les différences. Les références sont
  produites par le CI (Ubuntu 24.04, Chrome de Puppeteer à version fixe) : après
  un changement voulu de l'interface, `scripts/visual_baseline.sh` reprend les
  captures du dernier passage en échec ; les regarder avant de les commiter.
  `npm run visual` compare aussi en local (les polices diffèrent hors du CI).
- Démo avec un logement fictif : `npm run build`, puis servir `frontend/demo/`
  et ouvrir `index.html?dark=1` (`&narrow=1`, `&tab=1`, `&lang=en`, `&card=1`,
  `&loading=1`…).
  `BROWSER=<chemin de Chrome ou Edge> npm run shots` régénère les captures du
  README (français et anglais) et signale toute erreur JavaScript, une carte
  vide ou un mauvais onglet (`SHOTS_DIR=<dossier>` pour écrire ailleurs).
- `scripts/smoke_ha.py` : contrôle **en lecture seule** d'un Home Assistant
  après une mise à jour (carte, étage, conditions et dernières traces des
  programmations, journal) ; l'abonnement à la carte demande une carte au
  robot ; `HA_INSECURE=1` pour un certificat auto-signé. Jeton d'un compte
  **administrateur** requis : une lecture refusée est signalée comme problème.
  Les messages de Dreame Vacuum (s'il est installé) ne sont pas comptés.

## Crédits

Le backend de communication avec l'appareil et de décodage des cartes provient
de [Tasshack/dreame-vacuum](https://github.com/Tasshack/dreame-vacuum) (licence
MIT, voir `upstream/LICENSE`). La *Dreame Vacuum Card* payante n'est **pas**
incluse. Ce projet n'est ni affilié à Dreame Technology, ni approuvé par elle.

Le backend inclut, tels que fournis par le projet amont, des ressources de
l'appli Dreame (polices, icônes et images de la carte) ; elles restent la
propriété de leurs auteurs. L'interface utilise [Lit](https://lit.dev)
(BSD-3-Clause) et les [Material Design Icons](https://pictogrammers.com)
(Apache-2.0) : voir `THIRD_PARTY_NOTICES`.
