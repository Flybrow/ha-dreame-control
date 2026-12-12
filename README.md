# Dreame Control

[![English](https://img.shields.io/badge/lang-English-blue)](README.md) [![Français](https://img.shields.io/badge/lang-Fran%C3%A7ais-lightgrey)](README.fr.md)

A free, all-in-one Home Assistant integration for Dreame robot vacuums, with a
complete visual interface: live map, room / zone cleaning, map editor,
schedules, settings, maintenance and history — everything the mobile app does,
in your Home Assistant theme.

![Live map and room cleaning](https://raw.githubusercontent.com/Flybrow/ha-dreame-control/main/assets/en/clean-dark.png)

> **Version 1.6.0.** Used daily on a DreameBot D10 Plus; features specific to
> other models (camera, mop washing, carpet recognition…) are not yet
> confirmed everywhere (see [Tested](#tested)). Feedback welcome in the
> [issues](https://github.com/Flybrow/ha-dreame-control/issues).

## Features

Full list, tab by tab: [FEATURES.md](FEATURES.md).

- **Standalone**: a single install, nothing else needed. The device backend is
  included (see [Credits](#credits)).
- **Sidebar panel**, **Lovelace card** (`custom:dreame-control-card`) and a
  compact **tile** (`custom:dreame-control-tile-card`, which opens the full view
  in a pop-up). Native Home Assistant style (theme colours, light / dark), made
  for phone, wall tablet and PC. **Lightweight**: only your language is
  downloaded, and the less used tabs (Map & zones, Schedules, Settings, History)
  are loaded the first time they are opened. **Haptic feedback** (long press,
  picking a room, toggles), following the "Vibrate" setting of your Home
  Assistant profile.
- **Live map**: smoothly moving robot, path, rooms, dock, smoothed outlines, 2D
  or 3D view; zoom (pinch / wheel), pan. **Native map** button: the image drawn
  by the integration (the one attached to notifications, in the Dreame app
  style), with the robot moving smoothly, its path, room selection, zones and
  labels on top; cross-fade between the two. On the Lovelace card, the map buttons (locate, lock, 3D,
  native map) fold into a **menu button**. **Long press** (or right click) on the
  map: clean this room, add it to the selection, open its settings, go to this
  point, clean around it.
- **Cleaning**: full, **by rooms** (tapped on the map or in the list, tap order
  = cleaning order), **by zones** (up to 5 rectangles to move and resize, or
  created by tapping a named cleaning zone, a piece of furniture or a rug, or
  ticking it in the list), exact spot, passes,
  suction, pause / stop / dock, shortcuts, **remote control** (keyboard too),
  live cleaning progress.
- **Map editor**: no-go zones, no-mop zones, virtual walls, carpets and
  thresholds (supported models). Each save keeps the previous version in Home
  Assistant: **restore** after confirmation. Two sections: **Zone
  management** and **Map management**. **Named cleaning zones** (all
  robots): named rectangles kept in Home Assistant, started by tapping them, from
  their button, a schedule, Assist or the `dreame_control.vacuum_clean_named_zone`
  action; name shown on the map if you wish. The robot's **furniture**
  (supported models). **Background image**: a plan of your home
  shown on the map, per floor.
- **Rooms**: rename, split, merge, hide, type; per-room suction, water,
  passes, mode, route and mop settings (depending on the model), **cleaning
  order** (tap the rooms in order on the map), floor selection.
- **Carpets** (models that recognise them): type of each carpet and how to
  clean it (avoid, remove the mop, ignore…).
- **Maps**: the recovery versions kept by the robot, **previewed on the map**
  before restoring; rename, delete, fast or full mapping; Wi-Fi map with the
  router position.
- **Schedules run by Home Assistant** (real automations, the schedule is
  not stored in the robot): time and days, full / rooms / zones, passes, suction, robot
  settings before cleaning (mode, water, carpet boost, per-room settings…
  depending on the model), *only when nobody is home* (or wait until the home
  is empty), not twice a day, **more triggers and conditions** in Home
  Assistant's automation editor, run now.
- **Robot schedules** (like in the Dreame app, they run even without Home
  Assistant): time, every week or once, full or rooms, suction and water; turn
  on / off, create, edit, delete.
- **Settings** grouped by theme, with search, adapting to each model (do not
  disturb, auto empty, carpets, mop, sound, child lock…). App **shortcuts**:
  run, rename, delete.
- **Care**: consumables with wear bars and reset, statistics.
- **History**: cleanings grouped by day with the totals of the last 7 days;
  starts cancelled right away are folded; **who started and who stopped**
  each cleaning (person, script, automation, or outside Home Assistant), the
  **errors** met with their explanation, and the reason given by the robot
  (models that report it); every cleaning with **its map and path** on the
  main map.
- **Errors**: banner with the explanation, the illustration of the fix and
  actions; AI obstacles with their photo, which can be ignored when wrongly
  detected (camera models).
- **Notifications** (phone, Home Assistant app): cleaning finished with the
  map, error with Resume / Dock buttons, worn consumable; optionally added to a
  to-do list.
- **Assist voice commands**: "Clean the kitchen", "Vacuum the living room
  twice", "Clean the sofa zone", "Send the vacuum home"…
- **Backup file**: zones and walls, saved versions and schedules, to export
  and import again.
- **Switch from Dreame Vacuum**: a wizard takes over the original entity IDs
  (`vacuum.xxx`, `sensor.xxx`…) and their customisations, so your automations
  and dashboards keep working. Entities without an equivalent are listed before
  confirming, as well as Dreame Control schedules that target a renamed entity:
  they are fixed during the switch. Scripts, dashboards and YAML automations
  that target these entities must be edited by hand.
- Interface in English, French, German, Spanish, Italian and Dutch.

| Map editor | Schedules | Phone |
|---|---|---|
| ![Editor](https://raw.githubusercontent.com/Flybrow/ha-dreame-control/main/assets/en/editor-dark.png) | ![Schedules](https://raw.githubusercontent.com/Flybrow/ha-dreame-control/main/assets/en/planning-light.png) | ![Phone](https://raw.githubusercontent.com/Flybrow/ha-dreame-control/main/assets/en/phone-light.png) |

| 3D view | Settings (with search) | Dashboard tile |
|---|---|---|
| ![3D view](https://raw.githubusercontent.com/Flybrow/ha-dreame-control/main/assets/en/3d-dark.png) | ![Settings](https://raw.githubusercontent.com/Flybrow/ha-dreame-control/main/assets/en/settings-dark.png) | ![Tile](https://raw.githubusercontent.com/Flybrow/ha-dreame-control/main/assets/en/tile-light.png) |

*Screenshots show a fictional home (demo mode).*

## Installation

1. HACS → search for **Dreame Control**. If it is not listed yet (inclusion in
   the default catalogue pending): *Custom repositories* → add
   `https://github.com/Flybrow/ha-dreame-control`, type *Integration*.
2. Download **Dreame Control**, restart Home Assistant (2026.10 or newer).
3. *Settings → Devices & services → Add integration → Dreame Control*.
   - If **Dreame Vacuum** is installed, choose *Import from Dreame Vacuum*:
     same device and credentials, nothing to type.
   - Otherwise, sign in with a Dreamehome, Xiaomi Home, MOVAhome or TROUVER
     account, or use a local connection (robot IP address and token; without an
     account the map is not available).
4. Open **Dreame Control** in the sidebar, or add the
   `custom:dreame-control-card` card or the `custom:dreame-control-tile-card`
   tile to a dashboard.

Dreame Control has its own domain (`dreame_control`): it can run next to
*Dreame Vacuum* while you try it. **Going back**: as long as you have not run
the switch, removing Dreame Control is enough, Dreame Vacuum is untouched.
**The switch itself is final**: it removes the Dreame Vacuum entry to take over
its IDs; going back to Dreame Vacuum then means setting it up again. Schedules
created by Dreame Control are automations (category and label "Dreame
Control"): remove them too if you uninstall, and the category and label if you
no longer need them.

## Good to know

- **Live map rate**: the cloud sends a new robot position every ~2.5–4 s
  (Xiaomi accounts); the robot glides between positions, about one position
  behind reality, like the app.
- **Recovery maps**: most robots keep only 3 versions, each map change pushes
  out the oldest one. Zones and walls are also saved in Home Assistant (30
  versions).
- **Notifications**: if Dreame Vacuum is installed too, both integrations send
  notifications; turn them off in the options of one of them. An error already
  present when Home Assistant starts is not notified, and the "auto empty not
  performed (Do not disturb)" information is only reported when it happens.
- **Protected map changes**: admins only, in the Dreame Control interface and
  for the Home Assistant actions that change the map or the robot deeply
  (`dreame_control.vacuum_delete_map`, `vacuum_restore_map`,
  `vacuum_merge_segments`, `vacuum_set_restricted_zone`, `vacuum_set_property`,
  `vacuum.send_command`…) when a user calls them, directly or through a script
  they run; automations still can, and everyday actions (cleaning,
  rooms, go to a point) stay open to everyone; refused right away when the robot is offline; one at a
  time per robot (double click, two tabs); a command refused by the robot is
  reported as such. If the map changes while editing (another floor), the edit
  is dropped instead of being written to the wrong map. Before a merge, split or
  restore, the robot backs up its map when the model supports it (not the D10
  Plus); without a real confirmation of that backup, you choose whether to go
  on. Deleting a map or mapping again cannot be undone (the recovery versions of
  that map go with it): a confirmation says so, and these actions are refused
  while cleaning, like merging, splitting or renaming a room and switching
  maps. Carpets, thresholds, furniture and curtains also go through the server
  (one change at a time, floor checked, robot backup first when the model
  supports it), but the robot does not acknowledge them; hidden rooms, floor
  type and carpet settings too (one change at a time, floor and connection
  checked). The new map choice after mapping also goes through the server,
  where the robot's answer is checked. Zones and renames are only reported
  "saved" once the robot acknowledges them; otherwise the interface says they
  were sent but not yet confirmed. Restoring a version of another floor selects
  that floor to back it up: if the restore does not go through, the previous
  floor is selected again. A recovery version is restored by its file: if that version no
  longer exists, the restore is refused.
- **Voice commands**: only rooms of the selected map are recognised, by name
  (up to 3 per sentence); a sentence without a known room ("clean the dishes")
  is left to other intents. "Start /
  stop the vacuum" and "send the vacuum home" only work when Home Assistant has a single
  vacuum.
- **Backup file**: import lists the schedules before confirming, updates
  without duplicates, brings the zone versions back into the history and
  refuses zones from another robot or another map. From another robot, only
  full-clean schedules are taken over (room numbers and zones make no sense
  elsewhere).
- **Switching from Dreame Vacuum**: `dreame_vacuum.*` actions in automations
  targeting this robot are rewritten to `dreame_control.*`; automations that
  refer to the device or to an entity by its internal id (device triggers and
  actions) are listed to be fixed by hand; triggers on this robot's
  `dreame_vacuum_*` events become `dreame_control_*`. If fixing the automations is
  interrupted (tab closed), it can be run again from the same browser.
- **Several floors**: a room or zone schedule only runs when its map is
  selected on the robot; its rooms can only be changed from that floor.
- **Schedule times**: in the Home Assistant time zone (shown in Schedules when
  it differs from the device's). An "advanced" automation (changed in HA
  outside the Schedules template) is never rewritten by Dreame Control and asks
  for confirmation before running.
- **Background image and named cleaning zones**: saved per floor
  in Home Assistant (the image among its uploaded images); the robot does not
  know about them. Deleting a map from Dreame Control deletes them too.
  Administrators only, like the other map changes.
- **On phones**: one finger scrolls the page, two fingers pan and zoom the map;
  zones, furniture and other shapes move with one finger.
- **Wall tablet**: the map pauses when the tab has been hidden for 30 s and
  resumes as soon as it comes back.
- **After an update**: an already open page offers to reload. If a tab cannot
  be loaded (connection lost, or old files replaced by the update), it says so
  and also offers to reload.
- **Reduced motion**: when your system asks for it (accessibility setting), the
  interface's animations are turned off.

## Tested

| Feature | Status |
|---|---|
| Live map, rooms / zone cleaning, settings, care, history, schedules, editor (zones, walls), errors, remote control, new map choice after mapping, recovery map restore | Tested (DreameBot D10 Plus) |
| Room split / merge, multi-floor | To be confirmed |
| Background image, named cleaning zones (button, action, Assist, Schedules), zone created by tapping furniture | New, to be confirmed (DreameBot D10 Plus) |
| Carpets (type and cleaning per carpet), thresholds, furniture, obstacle photos and ignored obstacles, shortcuts (run, rename, delete), per-room mop settings, router position on the Wi-Fi map, full mapping | Models with these features only, to be confirmed |

## Known limitations

- **Live video** (camera models) is not available: Dreame streams it through a proprietary, encrypted channel reserved to its app.
- **Robot position while driving by hand**: the robot does not report it (remote control, idle). The map updates again at the next cleaning or mapping.
- **Low-lying areas** are shown but cannot be edited (not supported by the device backend).
- **Angled zones** (drawn at an angle in the Dreame app, recent models): shown with their angle, but straightened if you save zones from Dreame Control (the backend can only write straight zones; a warning says so before saving).
- **Editing the robot's furniture and curtains** (models that handle them) is experimental: not yet tested on a real robot (a confirmation is asked before sending). Named cleaning zones are not affected: nothing is sent to the robot.
- **Voice commands** (Assist): French and English sentences.
- **Voice packs, patrols and predefined points** (camera models): not offered
  (no catalogue of packs; patrols are tied to the video).

## Development

- `scripts/sync_upstream.py [tag]` regenerates the device backend from
  Tasshack/dreame-vacuum (version in `upstream/VERSION`, commit checked against
  `upstream/COMMIT`), without the paid card; each transformation is checked and
  fails loudly if upstream changes.
- Interface: `frontend/` (TypeScript + Lit): `npm ci && npm run build`. The
  bundle is committed in `custom_components/dreame_control/control/www/`: an
  entry loaded on every Home Assistant page, served under
  `/dreame_control_static/<fingerprint>/dreame-control.js`, and chunks loaded on
  demand (`chunks/`, languages and less used tabs). The build fails on a
  circular dependency between modules.
- **Checks**: `scripts/check.sh` runs the local checks (types, interface tests
  with Vitest — including component tests in a DOM, `frontend/test/dom/` — and
  their coverage, bundle up to date, ruff static analysis, pytest; `CHECK_SYNC=1`
  adds the generated upstream code check). CI does the same, plus hassfest and
  HACS validation,
  with the Python tests on the announced minimum version (2026.10) and on the
  newest one the Home Assistant test tooling offers (it lags behind HA), loads
  the integration with the **latest** Home Assistant release
  (`scripts/import_check.py`, which fails if pip could not install that latest
  release), and checks that the generated upstream code
  matches the sync script; it also runs weekly without new commits.
  Test coverage: `npm run coverage` (in `frontend/`) shows the interface's per
  file, `pytest --cov` the server's (project code only, not the generated
  upstream code); `scripts/check.sh` and CI fail below the floors set in
  `frontend/vitest.config.mjs` and `.coveragerc`, to be raised when tests are
  added. A contract test checks that every command and action called by the
  interface exists on the server, and another that the CI workflow files are
  valid.
- **Visual comparison** (CI, `visual` job): 13 demo-mode scenes
  (`frontend/demo/visual.mjs`) compared with the reference images in
  `frontend/visual/baseline/`; CI fails above 0.1 % of differing pixels and
  attaches the screenshots and diffs. References are produced by CI (Ubuntu
  24.04, Puppeteer's pinned Chrome): after an intended interface change,
  `scripts/visual_baseline.sh` takes the screenshots of the last failed run;
  look at them before committing. `npm run visual` also compares locally (fonts
  differ outside CI).
- Demo with a fictional home: `npm run build`, then serve `frontend/demo/` and
  open `index.html?dark=1` (`&narrow=1`, `&tab=1`, `&lang=en`, `&card=1`,
  `&loading=1`…).
  `BROWSER=<path to Chrome or Edge> npm run shots` regenerates the README
  screenshots (French and English) and reports any JavaScript error, a blank
  map or a wrong tab (`SHOTS_DIR=<folder>` to write elsewhere).
- `scripts/smoke_ha.py`: **read-only** check of a Home Assistant after an
  update (map, floor, schedule conditions and last traces, log); the map
  subscription asks the robot for a map; `HA_INSECURE=1` for a self-signed
  certificate. An **administrator** token is required: a refused read is
  reported as a problem. Messages from Dreame Vacuum (if installed) are not
  counted.

## Credits

The device communication and map decoding backend comes from
[Tasshack/dreame-vacuum](https://github.com/Tasshack/dreame-vacuum) (MIT
licence, see `upstream/LICENSE`). The paid *Dreame Vacuum Card* is **not**
included. This project is not affiliated with or endorsed by Dreame
Technology.

The backend includes, as provided by the upstream project, resources from the
Dreame app (fonts, icons and map images); they remain the property of their
authors. The interface uses [Lit](https://lit.dev) (BSD-3-Clause) and the
[Material Design Icons](https://pictogrammers.com) (Apache-2.0): see
`THIRD_PARTY_NOTICES`.
