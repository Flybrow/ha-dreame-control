# Dreame Control

[![English](https://img.shields.io/badge/lang-English-blue)](README.md) [![Français](https://img.shields.io/badge/lang-Fran%C3%A7ais-lightgrey)](README.fr.md)

A free, all-in-one Home Assistant integration for Dreame robot vacuums, with a
full visual interface: live map, room / zone cleaning, map editing (no-go
zones, no-mop zones, virtual walls, rooms), Home Assistant schedules, settings,
maintenance and history.

> **Status: early beta.** Under active development, not yet published in the
> HACS default store.

## Features (current beta)

- **Standalone**: one install, no other integration needed.
- **Sidebar panel** and **Lovelace card** (`custom:dreame-control-card`) with a
  live map drawn in your Home Assistant theme colours (light / dark).
- Smooth zoom, pan and pinch; robot position updated in real time.
- Full clean or **room cleaning** by tapping rooms on the map (cleaning order =
  tap order), pause, stop, return to dock, suction level.
- English and French.

## Installation (beta)

1. HACS → ⋮ → *Custom repositories* → add `https://github.com/Flybrow/ha-dreame-control`
   (type *Integration*).
2. Download **Dreame Control**, restart Home Assistant.
3. *Settings → Devices & services → Add integration → Dreame Control*.
   If the *Dreame Vacuum* integration is installed, you can **import** its
   device without typing your credentials again.

Dreame Control uses its own domain (`dreame_control`) and can run next to
*Dreame Vacuum*. Removing Dreame Control leaves everything else untouched.

## Credits

The device communication and map decoding backend comes from
[Tasshack/dreame-vacuum](https://github.com/Tasshack/dreame-vacuum) (MIT
licence, see `upstream/LICENSE`), synchronised with `scripts/sync_upstream.py`.
The paid *Dreame Vacuum Card* is **not** included. This project is not
affiliated with Dreame Technology.
