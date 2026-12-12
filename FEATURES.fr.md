# Fonctionnalités de Dreame Control

[![English](https://img.shields.io/badge/lang-English-lightgrey)](FEATURES.md) [![Français](https://img.shields.io/badge/lang-Fran%C3%A7ais-blue)](FEATURES.fr.md)

La liste complète de ce que fait l'intégration, onglet par onglet. Pour
l'installation et les limites connues, voir le [README](README.fr.md).

> Certaines fonctions dépendent du modèle de robot (serpillière, station de
> lavage, caméra, reconnaissance des tapis…). Elles n'apparaissent que si votre
> robot les possède.

## Sommaire

1. [Installation et connexion](#1-installation-et-connexion)
2. [Où afficher Dreame Control](#2-où-afficher-dreame-control)
3. [Onglet Contrôle](#3-onglet-contrôle)
4. [La carte en direct](#4-la-carte-en-direct)
5. [Onglet Carte & zones](#5-onglet-carte--zones)
6. [Onglet Planning](#6-onglet-planning)
7. [Onglet Réglages](#7-onglet-réglages)
8. [Onglet Entretien](#8-onglet-entretien)
9. [Onglet Historique](#9-onglet-historique)
10. [Erreurs, avertissements et obstacles](#10-erreurs-avertissements-et-obstacles)
11. [Notifications](#11-notifications)
12. [Commandes vocales (Assist)](#12-commandes-vocales-assist)
13. [Sauvegarde dans un fichier](#13-sauvegarde-dans-un-fichier)
14. [Bascule depuis Dreame Vacuum](#14-bascule-depuis-dreame-vacuum)
15. [Entités Home Assistant](#15-entités-home-assistant)
16. [Actions pour vos automatisations](#16-actions-pour-vos-automatisations)
17. [Événements](#17-événements)
18. [Options de l'intégration](#18-options-de-lintégration)
19. [Sécurité des modifications](#19-sécurité-des-modifications)
20. [Confort et accessibilité](#20-confort-et-accessibilité)

---

## 1. Installation et connexion

- **Tout-en-un** : une seule intégration à installer (via HACS), le
  pilote du robot est inclus.
- **Comptes acceptés** : Dreamehome, Xiaomi Home, MOVAhome, TROUVER, ou
  **connexion locale** (adresse IP et jeton du robot ; sans compte, la carte
  n'est pas disponible).
- **Assistant d'installation** : région et code de vérification ou captcha
  des comptes Xiaomi, choix du robot parmi ceux du compte, nom du robot, types
  de notifications, style de la carte native (couleurs, icônes, éléments
  masqués, carte carrée, basse résolution), préférer le cloud (Xiaomi) ;
  **nouvelle authentification** si le compte se déconnecte.
- **Import depuis Dreame Vacuum** : si Dreame Vacuum est déjà installé, le robot
  est repris avec ses identifiants et ses options, rien à saisir (choix du
  robot s'il y en a plusieurs).
- **Cohabitation** : Dreame Control peut tourner à côté de Dreame Vacuum le
  temps de l'essayer.
- **Plusieurs robots** gérés en même temps, avec un sélecteur de robot.
- **Diagnostics** téléchargeables depuis la page de l'appareil (pour signaler
  un problème).

## 2. Où afficher Dreame Control

### Panneau latéral
Une entrée **Dreame Control** dans la barre latérale de Home Assistant, avec
six onglets : Contrôle, Carte & zones, Planning, Réglages, Entretien,
Historique. Sur grand écran, les cartes d'état sont à gauche et la carte du
logement à droite ; sur téléphone, tout tient sur une colonne, la carte d'abord.

### Carte de tableau de bord (`custom:dreame-control-card`)
Configurable dans l'éditeur visuel :
- **Robot** affiché par défaut ;
- **Présentation** : complète (carte et tous les onglets), compacte (carte et
  boutons principaux) ou carte seule ;
- **Onglets** à afficher (vide = tous) ;
- **Hauteur** (par exemple `600px`, vide = automatique) ;
- **Sélecteur de robot** : pastilles pour changer de robot (seulement s'il y en
  a plusieurs).

### Tuile compacte (`custom:dreame-control-tile-card`)
- Icône, nom (personnalisable s'il n'y a qu'un robot) et **ligne d'état** :
  pièce en cours, surface nettoyée, ⚡ pendant la charge.
- **Boutons au choix** : Démarrer / Pause, Arrêter, Base, Localiser (son).
- Un appui ouvre la **vue complète dans une fenêtre**.
- Menu de choix du robot sur le nom (s'il y en a plusieurs).

## 3. Onglet Contrôle

### Cartes d'état
- **Robot** vu de dessus, entouré d'un **anneau de batterie** qui tourne pendant
  le nettoyage et pulse pendant la charge ; état et batterie.
- **Agenda** : prochain nettoyage programmé (programmations de Home Assistant,
  même modifiées dans HA, d'après leur heure fixe, et du robot) et dernier
  nettoyage.
- **Entretien** : « tout va bien », ou les alertes en cours (erreur du robot,
  consommables sous le seuil choisi, station : réservoir d'eau vide ou absent,
  réservoir d'eau sale plein, sac à vérifier, détergent bas).
- **Progression** du nettoyage en cours : surface, durée, pourcentage,
  surface restante estimée, **pièces terminées cochées ✓** et pièce en cours
  signalée.

### Commandes
- **Démarrer / Reprendre, Pause, Arrêter, Base** : boutons grisés quand
  l'action n'a pas de sens, « Base » masqué si le robot y est déjà.
- **Localiser (son)** : le robot émet un son (bouton de la tuile).

### Modes de nettoyage
- **Complet** : toute la carte.
- **Pièces** : touchez les pièces sur la carte ou dans la liste ; l'ordre des
  touches est l'ordre de nettoyage.
- **Zone** : jusqu'à **5 rectangles** à ajouter, déplacer et redimensionner
  sur la carte. **Touchez une zone de nettoyage nommée, un meuble ou un tapis** :
  la zone qui l'entoure est créée (toucher de nouveau la retire). Sous « Ajouter
  une zone », la **liste des zones, meubles et tapis** (zones par leur nom, puis
  type et pièce) permet aussi de les cocher.
- **Point** : touchez la carte, ajustez le repère, puis **Aller ici** ou
  **Nettoyer autour** (pendant un nettoyage, confirmation qu'il sera remplacé).
- **Nombre de passages** pour les pièces, les zones et « Nettoyer autour ».

### Réglages du nettoyage
Les réglages courants sont accessibles directement sous les commandes, selon
le modèle : aspiration, CleanGenius et son mode, mode, eau, humidité de la
serpillière, trajet, type de lavage. Tous les autres sont dans l'onglet
Réglages.

### Raccourcis
Les raccourcis créés dans l'appli Dreame : **lancer**, **renommer**,
**supprimer** (renommer et supprimer : administrateurs).

### Télécommande
Pilotage manuel : maintenez et faites glisser le bouton (haut / bas pour
avancer / reculer, gauche / droite pour tourner), ou utilisez le **clavier** :
flèches, ou Z Q S D (W A S D en QWERTY). Relâchez pour arrêter.

## 4. La carte en direct

### Affichage
- **Robot qui glisse en douceur** d'une position à l'autre, **trajet** et
  **surface déjà nettoyée** (bande translucide), pièces colorées avec leur nom,
  base, contours lissés.
- **Destination** d'un « Aller ici » ou d'un nettoyage localisé en cours.
- **État en surimpression** sur la carte de tableau de bord : état, batterie,
  m², minutes et pourcentage. Dans le panneau, le nom de la carte affichée.
- **Vue 2D ou 3D**.
- **Carte native** : l'image dessinée par l'intégration (au style de l'appli
  Dreame), avec par-dessus le robot animé, son trajet, la sélection et les
  zones ; passage en fondu entre les deux affichages.
- **Pièce en cours** signalée par une pastille ; pendant un nettoyage par
  pièces, les pièces non concernées sont estompées.
- Zones interdites, zones sans serpillière, murs virtuels, tapis, seuils
  (franchissables ou non), rampes, meubles, obstacles détectés. Rideaux et
  zones basses : visibles sur la carte native.
- Avertissement si la carte n'est plus actualisée (nouvel essai automatique).

### Navigation
- **Zoom** au pincement ou à la molette, **déplacement** au doigt ou à la
  souris. Sur la carte de tableau de bord et sur téléphone : deux doigts pour
  déplacer et Ctrl + molette pour zoomer, pour ne pas gêner le défilement de
  la page ; les zones, meubles et autres formes se déplacent toujours à un doigt.
- **Localiser le robot** (nouvel appui : toute la carte).
- **Verrouiller la carte** (évite les déplacements involontaires).
- Sur la carte de tableau de bord, ces boutons se rangent dans un **bouton
  menu** ; une pastille signale un réglage actif.
- Les choix verrou, 3D et carte native sont **mémorisés** par robot et par
  navigateur.

### Appui long (ou clic droit) sur la carte
- **Nettoyer cette pièce** ;
- **Ajouter à la sélection** ;
- **Réglages de la pièce** ;
- **Aller ici** / **Nettoyer autour** de ce point ;
- **Le routeur Wi-Fi est ici** (modèles avec carte Wi-Fi, administrateurs).

Si un nettoyage est en cours, lancer une de ces actions demande de confirmer
qu'elle le remplace.

## 5. Onglet Carte & zones

Deux sections repliables, une seule dépliée à la fois, chacune avec une courte
explication : **Gestion des zones** (dépliée à l'arrivée, sur les zones
interdites), ce qu'on dessine sur la carte puis enregistre ; **Gestion de la
carte** (pièces, cartes, image de fond à enregistrer ; les autres actions
s'appliquent tout de suite). Chaque section rouvre son dernier outil ; repliées,
la carte montre ce qu'a le robot sans rien de modifiable.

### Éditeur de zones
- **Zones interdites**, **zones sans serpillière** et **murs virtuels** :
  ajouter, déplacer, redimensionner, supprimer.
- **Tapis** et **seuils** (modèles compatibles).
- **Zone de nettoyage** (tous les robots) : un **nom** est demandé à l'ajout
  (unique sur l'appareil, sans tenir compte des accents ni des majuscules), puis
  le rectangle se déplace et se redimensionne sur la carte. La liste de l'outil
  permet de renommer chaque zone et, avec l'**œil**, d'afficher son nom sur la
  carte (masqué par défaut). Gardées dans Home Assistant, affichées sur tous vos
  écrans ; le robot ne les connaît pas. Une zone se lance en la touchant (mode
  Zone), par son **bouton** « Nettoyer <nom> » (une entité par zone, créée,
  renommée et retirée avec elle ; indisponible si la zone est sur un autre étage
  que celui du robot), une **programmation** (« Zones nommées »), **Assist**
  (« Nettoie la zone canapé ») ou l'action
  **`dreame_control.vacuum_clean_named_zone`** (noms des zones, passages). Les
  anciens meubles gardés dans Home Assistant deviennent des zones nommées
  d'après leur type (« Table à manger »).
- **Meubles** (robots qui en gèrent : lits, canapés, tables, toilettes, gamelle,
  réfrigérateur, lave-linge, armoire…) et **rideaux** (expérimental, confirmation demandée).
- **Enregistrer** ou **annuler les modifications** ; prévient si vous quittez
  l'onglet, la page ou la fenêtre sans enregistrer.
- **Versions précédentes** des zones interdites, zones sans serpillière et
  murs : chaque enregistrement garde l'ancienne version dans Home Assistant
  (30 versions), **restaurables** après confirmation ; seules celles de l'étage
  affiché sont proposées, quand il est sélectionné sur le robot.

### Pièces
- **Renommer**, **diviser** (ligne de coupe à placer), **fusionner** deux
  pièces voisines.
- **Masquer** une pièce ; les pièces masquées sont listées pour les ré-afficher.
- **Type de pièce** (cuisine, chambre…), **type de sol** (parquet, carrelage)
  et **sens des lames**.
- **Réglages par pièce** (selon le modèle) : aspiration, eau, passages, mode,
  trajet ; pour la serpillière : humidité, trajet, pression, température et
  type de serpillière (modèles qui changent de serpillière seuls).
  Ils demandent d'activer le **nettoyage personnalisé**, proposé au même
  endroit, comme le choix de la carte active.
- **Ordre de nettoyage** : « Définir l'ordre », puis touchez les pièces dans
  l'ordre voulu, sur la carte ou dans la liste ; les numéros s'affichent au fur
  et à mesure.

### Tapis (modèles qui les reconnaissent)
Pour chaque tapis, détecté par le robot ou dessiné : **type** (poils moyens, poils ras, tapis, tapis de
sol fin) et **façon de le nettoyer** (par défaut, éviter, adapter, retirer la
serpillière, aspirer et laver, ignorer…).

### Cartes
- **Plusieurs étages** : choisir la carte active.
- **Versions de récupération** gardées par le robot, **en aperçu sur la
  carte** avant de les restaurer.
- **Renommer** ou **supprimer** une carte (la confirmation signale les
  programmations de cette carte, de Home Assistant ou du robot, qui ne
  partiront plus).
- **Nouvelle cartographie** rapide ou complète.
- Après une cartographie : **garder la nouvelle carte** ou **revenir à
  l'ancienne**.
- **Carte de couverture Wi-Fi** (vert = excellent → rouge = mauvais) avec la
  **position du routeur**, que vous pouvez placer (appui long sur la carte).

### Image de fond
- Un **plan de votre logement** (PNG, JPEG, GIF, WebP, SVG) affiché sur la
  carte, **par étage**, à l'**opacité** choisie, sur tous vos écrans.
- **Régler** : faire glisser la poignée centrale (position), tirer un coin (taille),
  quart de tour ou **rotation** fine, **ajuster à la carte**.
- Gardé dans Home Assistant : le robot ne le voit pas. Les très grandes images
  sont réduites (3 000 px de côté au plus).

## 6. Onglet Planning

Deux sortes de programmations, au choix : celles de **Home Assistant** (le plus
d'options) et celles **enregistrées dans le robot** (comme l'appli Dreame). Chacune
a sa **section repliable**, repliée à l'ouverture de l'onglet : son titre donne
le nombre de programmations (« Programmations Home Assistant (3) ») et une
courte description la suit.

### Programmations Home Assistant

Ce sont de **vraies automatisations Home Assistant** (elles ne
sont pas stockées dans le robot), rangées dans la catégorie et l'étiquette
« Dreame Control ». Le Planning liste aussi vos autres automatisations qui
pilotent ce robot (« personnalisée », à modifier dans Home Assistant), avec
leurs déclencheurs et conditions en clair (« quand Alarme passe à Armée », « si
Batterie > 30 »…).

- **Heure** et **jours** (ou tous les jours), nom facultatif.
- **Plus de réglages** : enregistre la programmation avec ce qui est saisi,
  puis ouvre son éditeur dans Home Assistant (tous ses déclencheurs, conditions
  et actions). Les **déclencheurs et conditions ajoutés dans HA** restent
  affichés dans le Planning (« Ajouté dans HA : … ») et sont conservés tels
  quels : la programmation se modifie toujours ici (heure, jours, pièces,
  réglages…). D'autres changements faits dans HA (actions…) la rendent
  « personnalisée », à modifier dans Home Assistant.
- **Zones nommées** : nettoyer des zones de nettoyage de l'étage (5 au plus),
  désignées par leur nom. Une zone renommée ou supprimée depuis reste affichée
  avec un avertissement, pour la retirer.
- Les déclencheurs et conditions déjà présents d'une programmation du Planning
  restent modifiables ici : autres heures, **quand tout le monde part**, **quand
  une entité change d'état**, **état d'une entité**, **valeur numérique**,
  **plage horaire**, **jour ouvré**, **calendrier libre**. L'heure fixe peut être
  retirée s'il reste un autre déclencheur ; les jours s'appliquent alors comme
  condition.
- **Quoi** : nettoyage complet, pièces choisies sur la carte, ou zones.
- **Passages** (1 à 3) et **aspiration**. Nettoyage complet en plusieurs
  passages : les pièces de l'étage affiché au moment de l'enregistrement, dans
  leur ordre (un nettoyage complet ne se répète pas) ; la programmation ne part
  alors que sur cet étage. Après une modification des pièces, le Planning
  signale qu'elle est à réenregistrer.
- **Réglages du robot** appliqués juste avant le nettoyage, ceux que votre
  modèle propose : mode de nettoyage, eau, CleanGenius, trajet, humidité et
  type de lavage, nettoyage des tapis, renfort sur tapis, réglages
  personnalisés par pièce, ordre de nettoyage, aspiration maximale, nettoyage
  des bords et des angles, serpillière sous les meubles… (« Ne pas changer »
  par défaut). Ils restent ensuite sur le robot ; un réglage impossible à ce
  moment-là (serpillière retirée…) n'empêche pas le nettoyage.
- **Présence** : toujours, **annuler si quelqu'un est là**, ou **attendre que
  la maison soit vide** (pendant au plus X heures).
  - Par défaut, basée sur la **zone Maison** de Home Assistant : les personnes
    (entités « personne ») à la maison, d'après leurs appareils suivis.
  - **Entités au choix** : personnes, traceurs, capteurs de présence,
    d'occupation ou de mouvement. La maison est vide quand aucune n'indique une
    présence ; une entité indisponible compte comme une présence.
  - L'éditeur explique la règle et montre ce qui détecte une présence en ce
    moment. Une condition modifiée dans Home Assistant est conservée.
- **Pas deux fois par jour** : ne pas refaire si déjà nettoyé aujourd'hui.
- **Activer / désactiver**, **lancer maintenant**, **modifier**, **supprimer**.
- **Ouvrir dans l'éditeur de Home Assistant** pour aller plus loin (actions,
  autres déclencheurs) ; une automatisation modifiée à la main hors de ce
  modèle n'est jamais réécrite.
- Rappel du fuseau horaire de Home Assistant s'il diffère de celui de
  l'appareil.
- Plusieurs étages : une programmation par pièces ou zones (ou complète en
  plusieurs passages) ne part (et ne se
  lance à la main) que si sa carte est sélectionnée ; depuis un autre étage,
  seuls l'heure, les jours et les options sont modifiables.
- Prévient si vous quittez une programmation modifiée sans l'enregistrer.

### Programmations du robot

Sous celles de Home Assistant, le Planning liste aussi les **programmations
enregistrées dans le robot**, les mêmes que dans l'appli Dreame (sur les
modèles qui en ont).

- **Heure**, **chaque semaine** (jours au choix) ou **une seule fois**.
- **Quoi** : nettoyage complet, ou pièces choisies sur la carte (de l'étage
  affiché ; depuis un autre étage, les pièces d'une programmation ne se
  modifient pas).
- **Aspiration**, et **eau** sur les modèles qui la règlent (proposée même
  quand son réglage est momentanément indisponible, réservoir retiré : le robot
  la garde dans ses programmations). Ce sont toutes les options que le robot
  garde dans une programmation.
- **Activer / désactiver**, **créer**, **modifier**, **supprimer**.
- Elles partent **même si Home Assistant est arrêté**, à l'heure du robot (son
  fuseau est rappelé s'il diffère de celui de Home Assistant). En échange, pas
  de passages, de zones, de condition de présence ni de réglages avant le
  nettoyage : pour cela, une programmation Home Assistant.
- Seule la programmation modifiée change : les autres sont renvoyées au robot
  telles quelles, d'après sa liste relue juste avant. Une programmation ajoutée
  ou supprimée entre-temps dans l'appli est donc respectée.

## 7. Onglet Réglages

### Réglages du robot
Tous les réglages de votre modèle, **groupés par thème** et avec une **barre de
recherche** :
- Ne pas déranger (horaires, comportement) ;
- Station (vidage automatique, lavage et séchage des serpillières…) ;
- Tapis (détection, puissance accrue, évitement…) ;
- Nettoyage (mode, aspiration, eau, trajet, reprise après recharge…) ;
- Son (volume, voix) ;
- Carte (sauvegarde de carte, multi-étages, rotation…) ;
- Sécurité et voyants (verrouillage enfant, lumières…) ;
- Autres.

**Actions de la station et du robot** (selon le modèle) : vidage, autonettoyage,
séchage, vidange, vidage du réservoir, auto-réparation et nettoyage de la base,
repasser, recharger les raccourcis, sauvegarder la carte. Les actions
délicates demandent confirmation.

### Notifications
Choix des appareils qui reçoivent les notifications, des types de messages,
de la liste « À faire » et du seuil d'usure (voir
[Notifications](#11-notifications)).

### Commandes vocales
Rappel des phrases reconnues (voir [Assist](#12-commandes-vocales-assist)).

### Sauvegarde
Export et import dans un fichier (voir [Sauvegarde](#13-sauvegarde-dans-un-fichier)).

### Appareil
Fiche en lecture seule : modèle, micrologiciel, réseau Wi-Fi, **signal Wi-Fi**
(en dBm, avec sa qualité), adresse IP, fuseau horaire, langue de la voix.

### Bascule depuis Dreame Vacuum
Assistant de remplacement (voir [Bascule](#14-bascule-depuis-dreame-vacuum)).

## 8. Onglet Entretien

- **Consommables** (brosse principale, brosse latérale, filtre, serpillière,
  capteurs, et selon le modèle : sac, détergent, filtres de la station…) :
  **barre d'usure** colorée, **heures restantes**, **remise à zéro** après
  remplacement (avec confirmation).
- **Statistiques** : surface totale, durée totale, nombre de nettoyages, date
  du premier nettoyage.
- **Activité** : graphique de la surface, de la durée ou du nombre de
  nettoyages, **par semaine** (12 dernières semaines) ou **par mois** (12
  derniers mois).

## 9. Onglet Historique

- Nettoyages **regroupés par jour** (« Aujourd'hui », « Hier », puis la date).
- **Bilan des 7 derniers jours** : nombre de nettoyages, durée, surface.
- Pour chaque nettoyage : type (complet, pièces, zone, localisé, cartographie,
  patrouille, raccourci, à la demande), heure, durée, surface, terminé ou
  interrompu.
- **Qui l'a lancé** et **qui l'a arrêté** : une personne, un script, une
  automatisation, ou le robot / l'appli Dreame. Quand le robot signale son
  état sans l'origine, seuls les administrateurs la voient (Home Assistant
  leur réserve le journal des actions) ; sinon elle est omise.
- **Pauses** et **erreurs** rencontrées, traduites, avec leur explication.
- **Motif donné par le robot**, **mode de nettoyage** (personnalisé,
  CleanGenius…) et **pièces non atteintes** avec leur motif (porte fermée,
  passage trop bas…), sur les modèles qui le signalent.
- **Départs annulés** tout de suite (0 min, 0 m²) repliés derrière un bouton.
- Touchez un nettoyage pour voir **sa carte et son trajet** ; « Direct » revient
  à la carte en direct.

## 10. Erreurs, avertissements et obstacles

- **Bandeau d'erreur** : explication, **illustration de la solution**
  (« Comment résoudre ») et actions utiles.
- **Avertissements** à effacer d'un appui.
- **Obstacles détectés par l'IA** (modèles à caméra) : type (câble, chaussette,
  déjection animale, jouet…), **photo**, et bouton **ignorer** en cas de fausse
  détection, ou ne plus l'ignorer (administrateurs).

## 11. Notifications

### Sur vos téléphones (appli Home Assistant)
- Choix des **destinataires** parmi les services de notification de Home
  Assistant.
- **Nettoyage terminé**, avec la **carte** du nettoyage.
- **Erreur**, avec des boutons **Reprendre** et **Base** dans la notification.
- **Consommable usé**, au **seuil choisi**.
- Ajout automatique du consommable à remplacer à une **liste « À faire »**
  (par exemple la liste de courses).

### Dans Home Assistant
Notifications persistantes (cloche de Home Assistant), 5 types à choisir dans
les options : nettoyage terminé, consommable, information (vidage automatique
non effectué, reprise différée par « Ne pas déranger »…), avertissement (dont
réservoir d'eau presque vide), erreur. S'y ajoutent le résultat de la vidange
et la nouvelle carte en attente de votre choix. Fermer l'avertissement
l'efface aussi sur le robot.

## 12. Commandes vocales (Assist)

En français et en anglais, avec l'assistant vocal de Home Assistant :
- « Nettoie la cuisine », « Aspire le salon et la cuisine deux fois » (jusqu'à
  3 pièces, avec le nombre de passages) ;
- « Lance l'aspirateur », « Arrête l'aspirateur », « Renvoie l'aspirateur à la
  base » (s'il n'y a qu'un aspirateur dans Home Assistant).
- « Nettoie la zone canapé », « Clean the sofa zone » : une zone de nettoyage
  nommée (le mot « zone » est nécessaire), avec le nombre de passages.
- Seules les pièces de la carte sélectionnée sont reconnues ; une zone d'un
  autre étage est refusée avec une explication.

## 13. Sauvegarde dans un fichier

Les données de Dreame Control font déjà partie des sauvegardes de Home
Assistant. En plus :
- **Exporter** dans un fichier : zones et murs, versions sauvegardées,
  programmations créées par le Planning (les zones en biais sont redressées,
  après confirmation).
- **Importer** : aperçu du contenu avant de confirmer, mise à jour sans
  doublon, zones refusées si elles viennent d'un autre robot ou d'une autre
  carte. Depuis un autre robot, seules les programmations de nettoyage complet
  sont reprises.

## 14. Bascule depuis Dreame Vacuum

Un assistant remplace Dreame Vacuum par Dreame Control sans casser
l'existant :
- reprend les **identifiants d'entités** (`vacuum.xxx`, `sensor.xxx`…) avec
  leurs noms, icônes, pièces, étiquettes, alias vocaux, catégories, options
  (exposition à Assist, unités, précision), état masqué ou désactivé ; ainsi
  que le nom, la pièce et les étiquettes de l'appareil ;
- liste avant de confirmer les **entités sans équivalent** ;
- **met à jour les automatisations** : actions `dreame_vacuum.*` →
  `dreame_control.*`, événements `dreame_vacuum_*` → `dreame_control_*`,
  identifiants renommés ;
- liste celles à corriger à la main (écrites en YAML, ou passant par
  l'appareil) ;
- une bascule interrompue (Home Assistant arrêté) se termine depuis l'onglet
  Réglages ;
- signale dans l'onglet Réglages les automatisations restant à corriger
  (« Corriger les automatisations ») ; une correction interrompue se reprend
  depuis le même navigateur.

## 15. Entités Home Assistant

Toutes utilisables dans vos tableaux de bord et automatisations.

| Type | Exemples |
|---|---|
| **Aspirateur** | état, démarrer, pause, arrêter, base, localiser, puissance d'aspiration |
| **Capteurs** | état, statut, batterie, charge, erreur, pièce en cours, progression, surface et durée du nettoyage, totaux, nombre de nettoyages, premier nettoyage, historique des nettoyages, usure et temps restant de chaque consommable, état de la station, des réservoirs et du sac, firmware |
| **Interrupteurs** | ne pas déranger, vidage automatique, reprise du nettoyage, verrouillage enfant, nettoyage personnalisé, ordre de nettoyage, reconnaissance et puissance tapis, évitement d'obstacles, sauvegarde de carte, multi-étages, lavage et séchage des serpillières… |
| **Listes de choix** | aspiration, eau, mode, passages, trajet, fréquence de vidage, sensibilité tapis, carte sélectionnée, rotation de la carte ; **par pièce** : nom, ordre, visibilité, aspiration, eau, mode, passages, trajet, sol, serpillière |
| **Nombres** | volume, surface de vidage automatique, temps de séchage, luminosité… |
| **Heures** | début et fin de « Ne pas déranger » et des heures creuses |
| **Boutons** | remise à zéro de chaque consommable, vidage, autonettoyage, séchage, cartographie, raccourcis, sauvegarde de la carte, effacer l'avertissement… |
| **Capteurs binaires** | en charge, problème, entretien… |
| **Caméras (images)** | carte en direct, cartes sauvegardées, carte Wi-Fi |

## 16. Actions pour vos automatisations

Utilisables dans les automatisations et scripts (`dreame_control.*`) :

| Catégorie | Actions |
|---|---|
| Nettoyage | `vacuum_clean_segment` (pièces), `vacuum_clean_zone`, `vacuum_clean_spot`, `vacuum_goto`, `vacuum_follow_path`, `vacuum_start_shortcut`, `vacuum_remote_control_move_step` |
| Cartes | `vacuum_request_map`, `vacuum_select_map`, `vacuum_rename_map`, `vacuum_delete_map`, `vacuum_backup_map`, `vacuum_restore_map`, `vacuum_restore_map_from_file`, `vacuum_save_temporary_map`, `vacuum_discard_temporary_map`, `vacuum_replace_temporary_map` |
| Pièces | `vacuum_rename_segment`, `vacuum_merge_segments`, `vacuum_split_segments`, `vacuum_set_cleaning_sequence`, `vacuum_set_custom_cleaning`, `vacuum_set_segment_type`, `vacuum_set_hidden_segments`, `vacuum_set_floor_material`, `vacuum_set_mop_type` |
| Zones et objets | `vacuum_set_restricted_zone`, `vacuum_set_walls`, `vacuum_set_carpet_area`, `vacuum_set_carpet_type`, `vacuum_set_custom_carpet_cleaning`, `vacuum_set_threshold`, `vacuum_set_virtual_threshold`, `vacuum_set_low_lying_area`, `vacuum_set_furniture`, `vacuum_set_curtain`, `vacuum_set_predefined_points`, `vacuum_set_router_position` |
| Divers | `vacuum_reset_consumable`, `vacuum_rename_shortcut`, `vacuum_delete_shortcut`, `vacuum_set_obstacle_ignore`, `vacuum_install_voice_pack` |
| Avancé | `vacuum_set_property`, `vacuum_call_action` (accès direct aux propriétés et actions du robot) |

Celles qui modifient la carte ou le robot en profondeur (Cartes sauf
`vacuum_request_map` et `vacuum_select_map` ; renommer, fusionner, diviser,
masquer des pièces et type de sol ; Zones et objets sauf
`vacuum_set_custom_carpet_cleaning` ; renommer et supprimer un raccourci, pack
vocal, Avancé), ainsi que la commande brute `vacuum.send_command`, sont
réservées aux administrateurs quand un utilisateur les appelle, directement ou
par un script qu'il lance ; les automatisations peuvent toujours s'en servir.
Les autres (nettoyage, réglages des pièces, consommables, obstacles) restent
ouvertes à quiconque peut appeler des actions dans Home Assistant, comme les
entités de l'intégration (listes de choix, boutons). Les autres protections
de l'interface (ci-dessous : verrou, contrôle d'étage, sauvegarde) ne
s'appliquent pas aux actions.

## 17. Événements

Pour déclencher vos propres automatisations : `dreame_control_task_status`
(début et fin d'une tâche, avec surface et durée), `dreame_control_error`,
`dreame_control_warning`, `dreame_control_information`,
`dreame_control_consumable`, `dreame_control_low_water`,
`dreame_control_drainage_status`.

## 18. Options de l'intégration

Dans *Paramètres → Appareils et services → Dreame Control → Configurer* :
- notifications persistantes à afficher ;
- avec un compte : **couleurs** et **icônes** de la carte native, éléments à
  masquer, carte **carrée** ou en **basse résolution** ;
- avec un compte Xiaomi : **préférer le cloud** à la connexion locale.

## 19. Sécurité des modifications

- **Réservé aux administrateurs** dans l'interface : modifications de carte,
  création, modification et suppression des programmations (les autres
  utilisateurs peuvent les activer, les désactiver et les lancer), renommer
  ou supprimer un raccourci, ignorer un obstacle, notifications, sauvegardes
  et bascule.
- **Une modification à la fois** par robot ; refusée tout de suite si le robot
  est **hors ligne** ; une commande refusée par le robot est signalée comme
  telle.
- **Étage vérifié** : si la carte change pendant l'édition, l'édition est
  abandonnée plutôt qu'écrite sur la mauvaise carte.
- **Sauvegarde de la carte** par le robot avant une fusion, une division, une
  restauration ou l'enregistrement des tapis, seuils, meubles et rideaux (quand
  le modèle le permet) ; si elle échoue, vous choisissez de continuer ou non.
- **Confirmation** avant les actions irréversibles (supprimer une carte,
  nouvelle cartographie).
- **Refusé pendant un nettoyage** : supprimer ou changer de carte, nouvelle
  cartographie, restauration, fusion, division, renommage d'une pièce,
  enregistrement des tapis et objets.
- **Zones en biais** (dessinées dans l'appli Dreame) : l'enregistrement les
  redresse, après confirmation.
- Zones, murs et renommages : « Enregistré » n'est affiché qu'avec l'accusé de
  réception du robot ; sinon « envoyé, pas encore confirmé » (tapis, seuils,
  meubles et rideaux : le robot n'en accuse pas réception).

## 20. Confort et accessibilité

- **Style natif** Home Assistant : couleurs du thème, clair ou sombre.
- Pensé pour **téléphone**, **tablette murale** et **PC**.
- **6 langues** pour l'interface : français, anglais, allemand, espagnol,
  italien, néerlandais (notifications et commandes vocales : français et
  anglais). Noms des entités, des réglages et des erreurs : **40 langues**.
- **Léger** : seule votre langue est téléchargée, les onglets moins utilisés
  sont chargés à leur première ouverture.
- **Retour haptique** (appui long, choix d'une pièce, bascules), selon le
  réglage « Vibration » de votre profil.
- **Moins d'animations** si votre système le demande.
- **Tablette murale** : la carte se met en pause quand l'onglet est caché, et
  reprend dès qu'il revient.
- **Après une mise à jour**, une page déjà ouverte propose de se recharger.
- Utilisable **au clavier** (télécommande, menus, Échap pour fermer).
