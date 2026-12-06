# Dreame Control

[![English](https://img.shields.io/badge/lang-English-lightgrey)](README.md) [![Français](https://img.shields.io/badge/lang-Fran%C3%A7ais-blue)](README.fr.md)

Intégration Home Assistant gratuite et tout-en-un pour les aspirateurs robots
Dreame, avec une interface entièrement visuelle : carte en direct, nettoyage
par pièce ou par zone, éditeur de carte, programmations, réglages, entretien et
historique — tout ce que fait l'appli mobile, aux couleurs de votre Home
Assistant.

![Carte en direct et nettoyage par pièce](https://raw.githubusercontent.com/Flybrow/ha-dreame-control/main/assets/clean-dark.png)

> **Version 1.0.** Testée au quotidien sur un DreameBot D10 Plus ; les
> fonctions propres à d'autres modèles (caméra, lavage des serpillières,
> reconnaissance des tapis…) ne sont pas encore confirmées partout (voir
> [Testé](#testé)). Vos retours sont les bienvenus dans les
> [issues](https://github.com/Flybrow/ha-dreame-control/issues).

## Fonctions

- **Autonome** : une seule installation, rien d'autre à installer. Le backend
  de l'appareil est inclus (voir [Crédits](#crédits)).
- **Panneau latéral** et **carte Lovelace** (`custom:dreame-control-card`),
  style natif Home Assistant (couleurs du thème, clair / sombre), pensés pour
  téléphone, tablette murale et PC.
- **Carte en direct** : robot qui se déplace en douceur, trajet, pièces, base,
  contours lissés ; zoom (pincement / molette), déplacement.
- **Nettoyage** : complet, **par pièces** (touchées sur la carte, ordre des
  touches = ordre de nettoyage), **par zones** (jusqu'à 5 rectangles à déplacer
  et redimensionner), passages, aspiration, pause / arrêt / base, raccourcis,
  **télécommande**.
- **Éditeur de carte** : zones interdites, zones sans serpillière, murs
  virtuels, tapis et seuils (modèles compatibles). Chaque enregistrement garde
  la version précédente dans Home Assistant : **restauration en un clic**.
- **Pièces** : renommer, diviser, fusionner, masquer, type ; aspiration,
  eau, passages, mode, trajet et réglages de serpillière par pièce (selon le
  modèle), ordre de nettoyage, choix de l'étage.
- **Tapis** (modèles qui les reconnaissent) : type de chaque tapis et façon de
  le nettoyer (éviter, retirer la serpillière, ignorer…).
- **Cartes** : les versions de récupération gardées par le robot, **en aperçu
  sur la carte** avant restauration ; renommer, supprimer, cartographie rapide
  ou complète ; carte Wi-Fi avec la position du routeur.
- **Programmations exécutées par Home Assistant** (rien n'est écrit dans le
  robot) : heure, jours ou une seule fois, complet / pièces / zones, passages,
  aspiration, *seulement si personne n'est à la maison*, lancement immédiat.
  Événement `dreame_control_schedule` après chaque exécution.
- **Réglages** groupés par thème, avec recherche, adaptés à chaque modèle (ne
  pas déranger, vidage automatique, tapis, serpillière, son, verrouillage
  enfant…). **Raccourcis** de l'appli : lancer, renommer, supprimer.
- **Entretien** : consommables avec barres d'usure et remise à zéro,
  statistiques.
- **Historique** : chaque nettoyage avec **sa carte et son trajet** sur la carte
  principale.
- **Erreurs** : bandeau avec l'explication, l'illustration de la solution et des
  actions ; obstacles détectés par l'IA avec leur photo, à ignorer en cas de
  fausse détection (modèles à caméra).
- Interface en français, anglais, allemand, espagnol, italien et néerlandais.

| Éditeur de carte | Planning | Téléphone |
|---|---|---|
| ![Éditeur](https://raw.githubusercontent.com/Flybrow/ha-dreame-control/main/assets/editor-dark.png) | ![Planning](https://raw.githubusercontent.com/Flybrow/ha-dreame-control/main/assets/planning-light.png) | ![Téléphone](https://raw.githubusercontent.com/Flybrow/ha-dreame-control/main/assets/phone-light.png) |

| Vue 3D | Réglages (avec recherche) | Tuile de tableau de bord |
|---|---|---|
| ![Vue 3D](https://raw.githubusercontent.com/Flybrow/ha-dreame-control/main/assets/3d-dark.png) | ![Réglages](https://raw.githubusercontent.com/Flybrow/ha-dreame-control/main/assets/settings-dark.png) | ![Tuile](https://raw.githubusercontent.com/Flybrow/ha-dreame-control/main/assets/tile-light.png) |

*Les captures montrent un logement fictif (mode démo).*

## Installation

1. HACS (ou le **Marketplace** de Home Assistant) → rechercher
   **Dreame Control**. S'il n'apparaît pas encore (inclusion au catalogue par
   défaut en cours de validation) : *Dépôts personnalisés* → ajouter
   `https://github.com/Flybrow/ha-dreame-control`, type *Intégration*.
2. Télécharger **Dreame Control**, redémarrer Home Assistant.
3. *Paramètres → Appareils et services → Ajouter une intégration → Dreame Control*.
   - Si **Dreame Vacuum** est installé, choisir *Importer depuis Dreame
     Vacuum* : même appareil et mêmes identifiants, rien à saisir.
   - Sinon, se connecter avec un compte Dreamehome, Xiaomi Home ou MOVAhome.
4. Ouvrir **Dreame Control** dans la barre latérale, ou ajouter la carte
   `custom:dreame-control-card` à un tableau de bord.

Dreame Control a son propre domaine (`dreame_control`) : il peut tourner à
côté de *Dreame Vacuum* le temps de l'essayer. **Retour en arrière** :
supprimer Dreame Control, rien d'autre n'est touché.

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
  pas notifiée.
- **Modifications de carte protégées** : réservées aux administrateurs ;
  refusées tout de suite si le robot est hors ligne ; une seule à la fois par
  robot (double clic, deux onglets) ; une commande refusée par le robot est
  signalée comme telle. Si la carte change pendant l'édition (autre étage),
  l'édition est abandonnée plutôt qu'écrite sur la mauvaise carte. Avant une
  fusion, une division ou une restauration, la carte est sauvegardée par le
  robot quand le modèle le permet (pas sur le D10 Plus).
- **Commandes vocales** : seules les pièces de la carte sélectionnée sont
  reconnues. « Lance / arrête l'aspirateur » et « renvoie-le à la base » ne
  fonctionnent que s'il n'y a qu'un aspirateur dans Home Assistant.
- **Sauvegarde dans un fichier** : l'import montre la liste des programmations
  avant de confirmer, reprend les versions de zones dans l'historique et refuse
  les zones d'un autre robot ou d'une autre carte.
- **Plusieurs étages** : une programmation par pièces ou zones ne part que si
  sa carte est sélectionnée sur le robot.
- **Tablette murale** : la carte se met en pause quand l'onglet est caché depuis
  30 s, et reprend dès qu'il revient.

## Testé

| Fonction | État |
|---|---|
| Carte en direct, nettoyage pièces / zones, réglages, entretien, historique, programmations, éditeur (zones, murs), erreurs, télécommande, choix de la nouvelle carte après cartographie, restauration d'une carte de récupération | Testé (DreameBot D10 Plus) |
| Division / fusion de pièces, multi-étages | À confirmer |
| Tapis (type et nettoyage par tapis), seuils, meubles, photos d'obstacles et obstacles ignorés, raccourcis (lancer, renommer, supprimer), réglages de serpillière par pièce, position du routeur sur la carte Wi-Fi, cartographie complète | Modèles équipés uniquement, à confirmer |

## Limites connues

- **Vidéo en direct** (modèles à caméra) : indisponible, Dreame la diffuse par un canal propriétaire et chiffré réservé à son appli.
- **Position du robot piloté à la main** : le robot ne la transmet pas (télécommande, arrêt). La carte se remet à jour au prochain nettoyage ou à la prochaine cartographie.
- **Zones basses** : affichées mais non modifiables (non pris en charge par le backend de l'appareil).
- **Édition des meubles et rideaux** : expérimentale, pas encore testée sur un vrai robot (confirmation demandée avant l'envoi).
- **Commandes vocales** (Assist) : phrases en français et en anglais.
- **Packs de voix, patrouilles et points prédéfinis** (modèles à caméra) :
  non proposés (pas de catalogue des packs ; patrouilles liées à la vidéo).

## Développement

- `scripts/sync_upstream.py [tag]` régénère le backend de l'appareil depuis
  Tasshack/dreame-vacuum (version dans `upstream/VERSION`), sans la carte
  payante ; chaque transformation est vérifiée et échoue clairement si l'amont
  change.
- Interface : `frontend/` (TypeScript + Lit) : `npm ci && npm run build`. Le
  bundle est versionné dans `custom_components/dreame_control/control/www/`.
- Démo avec un logement fictif : `npm run build`, puis servir `frontend/demo/`
  et ouvrir `index.html?dark=1` (`&narrow=1`, `&tab=1`…).
- Tests : `pytest tests` (Linux / CI).

## Crédits

Le backend de communication avec l'appareil et de décodage des cartes provient
de [Tasshack/dreame-vacuum](https://github.com/Tasshack/dreame-vacuum) (licence
MIT, voir `upstream/LICENSE`). La *Dreame Vacuum Card* payante n'est **pas**
incluse. Ce projet n'est ni affilié à Dreame Technology, ni approuvé par elle.
