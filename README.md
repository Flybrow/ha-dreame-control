# Dreame Control

[![English](https://img.shields.io/badge/lang-English-blue)](README.md) [![Français](https://img.shields.io/badge/lang-Fran%C3%A7ais-lightgrey)](README.fr.md)

A free, all-in-one Home Assistant integration for Dreame robot vacuums, with a
complete visual interface: live map, room / zone cleaning, map editor,
schedules, settings, maintenance and history — everything the mobile app does,
in your Home Assistant theme.

![Live map and room cleaning](https://raw.githubusercontent.com/Flybrow/ha-dreame-control/main/assets/clean-dark.png)

> **Version 1.0.** Used daily on a DreameBot D10 Plus; features specific to
> other models (camera, mop washing, carpet recognition…) are not yet
> confirmed everywhere (see [Tested](#tested)). Feedback welcome in the
> [issues](https://github.com/Flybrow/ha-dreame-control/issues).

## Features

- **Standalone**: one install, nothing else needed. The device backend is
  included (see [Credits](#credits)).
- **Sidebar panel** and **Lovelace card** (`custom:dreame-control-card`),
  native Home Assistant look (theme colours, light / dark), made for phone,
  wall tablet and desktop.
- **Live map**: robot moving smoothly, path, rooms, dock, smooth outlines;
  pinch / wheel zoom, pan.
- **Cleaning**: full clean, **rooms** (tap them on the map, tap order = cleaning
  order), **zones** (up to 5 rectangles to move and resize), passes, suction,
  pause / stop / dock, shortcuts, **remote control**.
- **Map editor**: no-go zones, no-mop zones, virtual walls, carpets and
  thresholds (supported models). Every save keeps the previous version in Home
  Assistant: **one click to restore**.
- **Rooms**: rename, split, merge, hide, type; per-room suction, water,
  passes, mode, route and mop settings (depending on the model), cleaning
  order, floor selection.
- **Carpets** (models that recognise them): type of each carpet and how to
  clean it (avoid, remove the mop, ignore…).
- **Maps**: the recovery versions kept by the robot, **previewed on the map**
  before restoring; rename, delete, fast or full mapping; Wi-Fi map with the
  router position.
- **Schedules run by Home Assistant** (nothing written to the robot): time,
  days or once, full / rooms / zones, passes, suction, *only when nobody is
  home*, run now. Event `dreame_control_schedule` after each run.
- **Settings** grouped by theme, with search, adapting to each model (do not
  disturb, auto empty, carpets, mop, sound, child lock…). App **shortcuts**:
  run, rename, delete.
- **Care**: consumables with wear bars and reset, statistics.
- **History**: every cleaning with **its map and path** on the main map.
- **Errors**: banner with the explanation, the illustration of the fix and
  actions; AI obstacles with their photo, which can be ignored when wrongly
  detected (camera models).
- Interface in English, French, German, Spanish, Italian and Dutch.

| Map editor | Schedules | Phone |
|---|---|---|
| ![Editor](https://raw.githubusercontent.com/Flybrow/ha-dreame-control/main/assets/editor-dark.png) | ![Schedules](https://raw.githubusercontent.com/Flybrow/ha-dreame-control/main/assets/planning-light.png) | ![Phone](https://raw.githubusercontent.com/Flybrow/ha-dreame-control/main/assets/phone-light.png) |

| 3D view | Settings (with search) | Dashboard tile |
|---|---|---|
| ![3D view](https://raw.githubusercontent.com/Flybrow/ha-dreame-control/main/assets/3d-dark.png) | ![Settings](https://raw.githubusercontent.com/Flybrow/ha-dreame-control/main/assets/settings-dark.png) | ![Tile](https://raw.githubusercontent.com/Flybrow/ha-dreame-control/main/assets/tile-light.png) |

*Screenshots use a fictitious home (demo mode).*

## Installation

1. HACS (or the Home Assistant **Marketplace**) → search for **Dreame Control**.
   If it is not listed yet (inclusion in the default catalogue pending):
   *Custom repositories* → add `https://github.com/Flybrow/ha-dreame-control`,
   type *Integration*.
2. Download **Dreame Control**, restart Home Assistant.
3. *Settings → Devices & services → Add integration → Dreame Control*.
   - If **Dreame Vacuum** is installed, choose *Import from Dreame Vacuum*:
     same device and credentials, nothing to type.
   - Otherwise sign in with your Dreamehome, Xiaomi Home or MOVAhome account.
4. Open **Dreame Control** in the sidebar, or add the card
   `custom:dreame-control-card` to a dashboard.

Dreame Control uses its own domain (`dreame_control`), so it can run next to
*Dreame Vacuum* while you try it. **Rollback**: remove Dreame Control, nothing
else is touched.

## Good to know

- **Live map rate**: the cloud sends a new robot position every ~2.5–4 s
  (Xiaomi accounts); the robot glides between positions, about one position
  behind reality, like the app.
- **Recovery maps**: most robots keep only 3 versions, each map change pushes
  out the oldest one. Zones and walls are also saved in Home Assistant (30
  versions).
- **Notifications**: if Dreame Vacuum is installed too, both integrations send
  notifications; turn them off in the options of one of them. An error already
  present when Home Assistant starts is not notified.
- **Protected map changes**: admins only; refused right away when the robot is
  offline; one at a time per robot (double click, two tabs); a command refused
  by the robot is reported as such. If the map changes while editing (another
  floor), the edit is dropped instead of being written to the wrong map. Before
  a merge, split or restore, the robot backs up its map when the model supports
  it (not the D10 Plus).
- **Voice commands**: only rooms of the selected map are recognised. "Start /
  stop the vacuum" and "send it home" only work when Home Assistant has a single
  vacuum.
- **Backup file**: import lists the schedules before confirming, brings the
  zone versions back into the history and refuses zones from another robot or
  another map.
- **Several floors**: a room or zone schedule only runs when its map is
  selected on the robot.
- **Wall tablet**: the map pauses when the tab has been hidden for 30 s and
  resumes as soon as it comes back.

## Tested

| Feature | Status |
|---|---|
| Live map, rooms / zone cleaning, settings, care, history, schedules, editor (zones, walls), errors, remote control, new map choice after mapping, recovery map restore | Tested (DreameBot D10 Plus) |
| Room split / merge, multi-floor | To be confirmed |
| Carpets (type and cleaning per carpet), thresholds, furniture, obstacle photos and ignored obstacles, shortcuts (run, rename, delete), per-room mop settings, router position on the Wi-Fi map, full mapping | Models with these features only, to be confirmed |

## Known limitations

- **Live video** (camera models) is not available: Dreame streams it through a proprietary, encrypted channel reserved to its app.
- **Robot position while driving by hand**: the robot does not report it (remote control, idle). The map updates again at the next cleaning or mapping.
- **Low-lying areas** are shown but cannot be edited (not supported by the device backend).
- **Furniture and curtain editing** is experimental: not yet tested on a real robot (a confirmation is asked before sending).
- **Voice commands** (Assist): French and English sentences.
- **Voice packs, patrols and predefined points** (camera models): not offered
  (no catalogue of packs; patrols are tied to the video).

## Development

- `scripts/sync_upstream.py [tag]` regenerates the device backend from
  Tasshack/dreame-vacuum (version in `upstream/VERSION`), without the paid card;
  each change is checked and fails loudly if upstream changes.
- Interface: `frontend/` (TypeScript + Lit): `npm ci && npm run build`. The
  bundle is committed in `custom_components/dreame_control/control/www/`.
- Demo with a fictitious home: `npm run build`, then serve `frontend/demo/`
  and open `index.html?dark=1` (`&narrow=1`, `&tab=1`…).
- Tests: `pytest tests` (Linux / CI).

## Credits

The device communication and map decoding backend comes from
[Tasshack/dreame-vacuum](https://github.com/Tasshack/dreame-vacuum) (MIT
licence, see `upstream/LICENSE`). The paid *Dreame Vacuum Card* is **not**
included. This project is not affiliated with or endorsed by Dreame
Technology.
