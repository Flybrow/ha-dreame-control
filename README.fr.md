# Dreame Control

[![English](https://img.shields.io/badge/lang-English-lightgrey)](README.md) [![Français](https://img.shields.io/badge/lang-Fran%C3%A7ais-blue)](README.fr.md)

Intégration Home Assistant gratuite et tout-en-un pour les aspirateurs robots
Dreame, avec une interface entièrement visuelle : carte en direct, nettoyage
par pièce ou par zone, édition de la carte (zones interdites, zones sans
serpillière, murs virtuels, pièces), programmations Home Assistant, réglages,
entretien et historique.

> **État : bêta.** En développement actif, pas encore publiée dans le
> catalogue HACS par défaut.

## Fonctions (bêta actuelle)

- **Autonome** : une seule installation, aucune autre intégration requise.
- **Panneau latéral** et **carte Lovelace** (`custom:dreame-control-card`) avec
  une carte en direct dessinée aux couleurs de votre thème (clair / sombre).
- Zoom, déplacement et pincement fluides ; position du robot en temps réel.
- Nettoyage complet ou **par pièce** en touchant les pièces sur la carte
  (ordre de nettoyage = ordre des touches), pause, arrêt, retour à la base,
  puissance d'aspiration.
- Français et anglais.

## Installation (bêta)

1. HACS → ⋮ → *Dépôts personnalisés* → ajouter `https://github.com/Flybrow/ha-dreame-control`
   (type *Intégration*).
2. Télécharger **Dreame Control**, redémarrer Home Assistant.
3. *Paramètres → Appareils et services → Ajouter une intégration → Dreame Control*.
   Si l'intégration *Dreame Vacuum* est installée, vous pouvez **importer** son
   appareil sans ressaisir vos identifiants.

Dreame Control utilise son propre domaine (`dreame_control`) et peut tourner à
côté de *Dreame Vacuum*. Supprimer Dreame Control ne touche à rien d'autre.

## Crédits

Le backend de communication avec l'appareil et de décodage des cartes provient
de [Tasshack/dreame-vacuum](https://github.com/Tasshack/dreame-vacuum) (licence
MIT, voir `upstream/LICENSE`), synchronisé par `scripts/sync_upstream.py`. La
*Dreame Vacuum Card* payante n'est **pas** incluse. Ce projet n'est pas affilié
à Dreame Technology.
