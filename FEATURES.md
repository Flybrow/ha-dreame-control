# Dreame Control features

[![English](https://img.shields.io/badge/lang-English-blue)](FEATURES.md) [![Français](https://img.shields.io/badge/lang-Fran%C3%A7ais-lightgrey)](FEATURES.fr.md)

Everything the integration does, tab by tab. For installation and known
limits, see the [README](README.md).

> Some features depend on the robot model (mopping, washing station, camera,
> carpet recognition…). They only show up if your robot has them.

## Contents

1. [Installation and connection](#1-installation-and-connection)
2. [Where to show Dreame Control](#2-where-to-show-dreame-control)
3. [Control tab](#3-control-tab)
4. [The live map](#4-the-live-map)
5. [Map & zones tab](#5-map--zones-tab)
6. [Schedules tab](#6-schedules-tab)
7. [Settings tab](#7-settings-tab)
8. [Care tab](#8-care-tab)
9. [History tab](#9-history-tab)
10. [Errors, warnings and obstacles](#10-errors-warnings-and-obstacles)
11. [Notifications](#11-notifications)
12. [Voice commands (Assist)](#12-voice-commands-assist)
13. [Backup to a file](#13-backup-to-a-file)
14. [Switching from Dreame Vacuum](#14-switching-from-dreame-vacuum)
15. [Home Assistant entities](#15-home-assistant-entities)
16. [Actions for your automations](#16-actions-for-your-automations)
17. [Events](#17-events)
18. [Integration options](#18-integration-options)
19. [Safe changes](#19-safe-changes)
20. [Comfort and accessibility](#20-comfort-and-accessibility)

---

## 1. Installation and connection

- **All-in-one**: a single integration to install (through HACS); the robot
  driver is included.
- **Accounts**: Dreamehome, Xiaomi Home, MOVAhome, TROUVER, or **local
  connection** (robot IP address and token; without an account, the map is not
  available).
- **Setup assistant**: region and verification code or captcha for Xiaomi
  accounts, choice of the robot among the account's devices, robot name,
  notification types, native map style (colours, icons, hidden elements,
  square map, low resolution), prefer the cloud (Xiaomi);
  **re-authentication** if the account gets signed out.
- **Import from Dreame Vacuum**: if Dreame Vacuum is already installed, the
  robot is taken over with its credentials and options, nothing to type
  (choice of the robot when there are several).
- **Side by side**: Dreame Control can run next to Dreame Vacuum while you try
  it.
- **Several robots** at once, with a robot selector.
- **Diagnostics** downloadable from the device page (to report a problem).

## 2. Where to show Dreame Control

### Sidebar panel
A **Dreame Control** entry in the Home Assistant sidebar, with six tabs:
Control, Map & zones, Schedules, Settings, Care, History. On a large
screen, the status cards are on the left and the floor map on the right; on a
phone, everything fits in one column, map first.

### Dashboard card (`custom:dreame-control-card`)
Set up in the visual editor:
- **Robot** shown by default;
- **Layout**: full (map and all tabs), compact (map and main buttons) or map
  only;
- **Tabs** to show (empty = all);
- **Height** (for example `600px`, empty = automatic);
- **Robot selector**: chips to switch robots (only when there are several).

### Compact tile (`custom:dreame-control-tile-card`)
- Icon, name (customisable when there is a single robot) and a **status
  line**: current room, cleaned area, ⚡ while charging.
- **Buttons of your choice**: Start / Pause, Stop, Dock, Locate (sound).
- A tap opens the **full view in a dialog**.
- Robot menu on the name (when there are several).

## 3. Control tab

### Status cards
- **Robot** seen from above, surrounded by a **battery ring** that spins while
  cleaning and pulses while charging; state and battery.
- **Agenda**: next scheduled cleaning (Home Assistant schedules, even changed in
  HA, from their set time, and robot schedules) and last cleaning.
- **Care**: "all good", or the current alerts (robot error, consumables
  below the chosen threshold, station: clean water tank empty or missing,
  dirty water tank full, dust bag to check, detergent low).
- **Progress** of the current cleaning: area, time, percentage, estimated
  area left, **finished rooms ticked ✓** and current room marked.

### Commands
- **Start / Resume, Pause, Stop, Dock**: greyed out when the action makes no
  sense, "Dock" hidden when the robot is already there.
- **Locate (sound)**: the robot plays a sound (tile button).

### Cleaning modes
- **Full**: the whole map.
- **Rooms**: tap rooms on the map or in the list; the tap order is the
  cleaning order.
- **Zone**: up to **5 rectangles** to add, move and resize on the map. **Tap a
  named cleaning zone, a piece of furniture or a rug**: the zone around it is
  created (tap it again to remove it). Below "Add zone", the **list of zones,
  furniture and rugs** (zones by name, then type and room) lets you tick them too.
- **Point**: tap the map, adjust the marker, then **Go here** or **Clean
  around** (during a cleaning, you confirm it will be replaced).
- **Number of passes** for rooms, zones and "Clean around".

### Cleaning settings
The everyday settings are right below the commands, depending on the model:
suction, CleanGenius and its mode, mode, water, mop humidity, route, mopping
type. All the others are in the Settings tab.

### Shortcuts
Shortcuts created in the Dreame app: **start**, **rename**, **delete**
(rename and delete: administrators).

### Remote control
Manual driving: hold and drag the button (up / down to move forward / back,
left / right to turn), or use the **keyboard**: arrows, or W A S D (Z Q S D on
AZERTY). Release to stop.

## 4. The live map

### Display
- **Robot gliding smoothly** from one position to the next, **path** and
  **area already cleaned** (translucent band), coloured rooms with their names,
  dock, smoothed outlines.
- **Destination** of a running "Go here" or spot cleaning.
- **Status overlay** on the dashboard card's map: state, battery, m², minutes
  and percentage. In the panel, the name of the map shown.
- **2D or 3D view**.
- **Native map**: the image drawn by the integration (Dreame app style), with
  the animated robot, its path, the selection and the zones on top; cross-fade
  between both displays.
- **Current room** marked with a dot; during a room cleaning, the other rooms
  are dimmed.
- No-go zones, no-mop zones, virtual walls, carpets, thresholds (passable or
  not), ramps, furniture, detected obstacles. Curtains and low-lying areas:
  shown on the native map.
- Warning when the map is no longer refreshed (automatic retry).

### Navigation
- **Zoom** with pinch or mouse wheel, **pan** with a finger or the mouse. On
  the dashboard card and on phones: two fingers to pan and Ctrl + wheel to
  zoom, so the page still scrolls; zones, furniture and other shapes always
  move with one finger.
- **Locate the robot** (tap again: whole map).
- **Lock the map** (no accidental moves).
- On the dashboard card, these buttons fold into a **menu button**; a dot shows
  when a setting is on.
- The lock, 3D and native map choices are **remembered** per robot and per
  browser.

### Long press (or right click) on the map
- **Clean this room**;
- **Add to selection**;
- **Room settings**;
- **Go here** / **Clean around** this point;
- **The Wi-Fi router is here** (models with a Wi-Fi map, administrators).

If a cleaning is running, these actions ask to confirm that they replace it.

## 5. Map & zones tab

Two collapsible sections, one open at a time, each with a short explanation:
**Zone management** (open on arrival, on no-go zones), what you draw on the map
then save; **Map management** (rooms, maps, background image to save; the
other actions apply right away). Each section reopens its last tool; when both
are collapsed, the map shows what the robot has, with nothing editable.

### Zone editor
- **No-go zones**, **no-mop zones** and **virtual walls**: add, move, resize,
  delete.
- **Carpets** and **thresholds** (supported models).
- **Cleaning zone** (all robots): a **name** is asked when adding one (unique
  on the device, ignoring accents and case), then the rectangle is moved and
  resized on the map. The tool's list lets you rename each zone and, with the
  **eye**, show its name on the map (hidden by default). Kept in Home Assistant,
  shown on all your screens; the robot does not know about them. A zone is
  started by tapping it (Zone mode), from its **button** "Clean <name>" (one
  entity per zone, created, renamed and removed with it; unavailable when the
  zone is on another floor than the robot's), a **schedule** ("Named zones"),
  **Assist** ("Clean the sofa zone") or the
  **`dreame_control.vacuum_clean_named_zone`** action (zone names, passes). The
  former furniture kept in Home Assistant becomes named zones after its type
  ("Dining table").
- **Furniture** (robots that handle it: beds, sofas, tables, toilet, food bowl,
  fridge, washing machine, wardrobe…) and **curtains** (experimental, asks for confirmation).
- **Save** or **discard changes**; warns if you leave the tab, the page or the
  window without saving.
- **Previous versions** of no-go zones, no-mop zones and walls: each save
  keeps the previous version in Home Assistant (30 versions), **restored**
  after confirmation; only those of the floor shown are offered, when it is the
  one selected on the robot.

### Rooms
- **Rename**, **split** (place the cut line), **merge** two neighbouring rooms.
- **Hide** a room; hidden rooms are listed to show them again.
- **Room type** (kitchen, bedroom…), **floor type** (wood, tile) and **plank
  direction**.
- **Per-room settings** (depending on the model): suction, water, passes,
  mode, route; for mopping: humidity, route, pressure, temperature and mop
  type (models that change mops by themselves). They
  need **customised cleaning** turned on, offered in the same place, like the
  choice of the active map.
- **Cleaning order**: "Set the order", then tap the rooms in the order you
  want, on the map or in the list; the numbers show as you go.

### Carpets (models that recognise them)
For each carpet, detected by the robot or drawn: **type** (medium pile, low pile, carpet, thin floor
mat) and **how to clean it** (default, avoid, adapt, remove the mop, vacuum and
mop, ignore…).

### Maps
- **Several floors**: choose the active map.
- **Recovery versions** kept by the robot, **previewed on the map** before
  restoring.
- **Rename** or **delete** a map (the confirmation names the schedules of that
  map, from Home Assistant or the robot, that will no longer run).
- **New mapping**, fast or full.
- After a mapping: **keep the new map** or **go back to the old one**.
- **Wi-Fi coverage map** (green = excellent → red = poor) with the **router
  position**, which you can set (long press on the map).

### Background image
- A **plan of your home** (PNG, JPEG, GIF, WebP, SVG) shown on the map, **per
  floor**, at the **opacity** you choose, on all your screens.
- **Adjust**: drag the centre handle (position), pull a corner (size), quarter turn or
  fine **rotation**, **fit to map**.
- Kept in Home Assistant: the robot does not see it. Very large images are
  scaled down (3,000 px per side at most).

## 6. Schedules tab

Two kinds of schedules, your choice: **Home Assistant** ones (the most options)
and the ones **stored in the robot** (like the Dreame app). Each has its
**collapsible section**, collapsed when the tab opens: its title gives the
number of schedules ("Home Assistant schedules (3)") and a short description
follows it.

### Home Assistant schedules

They are **real Home Assistant automations** (they are not stored in the
robot), filed under the "Dreame Control" category and label. The Schedules tab
also lists your other automations that drive this robot ("custom", to edit in
Home Assistant), with their triggers and conditions in plain words ("when Alarm
changes to Armed away", "if Battery > 30"…).

- **Time** and **days** (or every day), optional name.
- **More settings**: saves the schedule with what was entered, then opens its
  editor in Home Assistant (all its triggers, conditions and actions).
  **Triggers and conditions added in HA** stay shown in the Schedules tab
  ("Added in HA: …") and are kept as they are: the schedule is still edited here
  (time, days, rooms, settings…). Other changes made in HA (actions…) make it
  "custom", to edit in Home Assistant.
- **Named zones**: clean named cleaning zones of the floor (up to 5), referred
  to by name. A zone renamed or deleted since stays shown with a warning, to
  remove it.
- The triggers and conditions a Schedules-tab schedule already has stay
  editable here: other times, **when everyone leaves**, **when an entity
  changes state**, **entity state**, **numeric value**, **time range**,
  **workday**, **calendar free**. The set time can be removed when another
  trigger remains; the days then apply as a condition.
- **What**: full cleaning, rooms picked on the map, or zones.
- **Passes** (1 to 3) and **suction**. Full cleaning with several passes: all
  the rooms of the floor shown when saving, in their order (a full cleaning
  cannot be repeated); the schedule then only runs on that floor. After the
  rooms change, the Schedules tab shows it needs saving again.
- **Robot settings** applied just before cleaning, those your model offers:
  cleaning mode, water, CleanGenius, route, mop humidity and mopping type,
  carpet cleaning, carpet boost, customised per-room settings, cleaning
  sequence, max suction, edge and corner cleaning, mopping under furniture…
  ("Don't change" by default). They then stay on the robot; a setting that
  cannot be applied at that moment (mop removed…) does not stop the cleaning.
- **Presence**: always, **skip if someone is home**, or **wait until the
  house is empty** (for at most X hours).
  - By default, based on Home Assistant's **Home zone**: the people (person
    entities) at home, from their tracked devices.
  - **Entities of your choice**: people, trackers, presence, occupancy or
    motion sensors. The home is empty when none of them shows a presence; an
    unavailable entity counts as a presence.
  - The editor explains the rule and shows what detects a presence right now.
    A condition changed in Home Assistant is kept.
- **Not twice a day**: skip if already cleaned today.
- **Enable / disable**, **run now**, **edit**, **delete**.
- **Open in the Home Assistant editor** to go further (actions, other
  triggers); an automation changed by hand outside this model is never
  rewritten.
- Reminder of the Home Assistant time zone when it differs from the device's.
- Several floors: a room or zone schedule (or a full one with several passes)
  only runs (or can be started by
  hand) when its map is selected; from another floor, only the time, days and
  options can be changed.
- Warns if you leave a changed schedule without saving it.

### Robot schedules

Below the Home Assistant ones, the Schedules tab also lists the **schedules
stored in the robot**, the same as in the Dreame app (on models that have
them).

- **Time**, **every week** (days of your choice) or **once**.
- **What**: full cleaning, or rooms picked on the map (of the floor shown;
  from another floor, the rooms of a schedule cannot be changed).
- **Suction**, and **water** on models that set it (offered even when its
  setting is briefly unavailable, tank removed: the robot keeps it in its
  schedules). These are all the options the robot keeps in a schedule.
- **Turn on / off**, **create**, **edit**, **delete**.
- They run **even when Home Assistant is off**, at the robot's time (its time
  zone is shown when it differs from Home Assistant's). In exchange, no passes,
  zones, presence condition or settings before cleaning: use a Home Assistant
  schedule for those.
- Only the edited schedule changes: the others are sent back to the robot as
  they are, from its list read again just before. A schedule added or deleted
  meanwhile in the app is therefore respected.

## 7. Settings tab

### Robot settings
All the settings of your model, **grouped by theme** and with a **search
bar**:
- Do not disturb (hours, behaviour);
- Station (auto-empty, mop washing and drying…);
- Carpets (detection, boost, avoidance…);
- Cleaning (mode, suction, water, route, resume after charging…);
- Sound (volume, voice);
- Map (map saving, multi-floor, rotation…);
- Security & lights (child lock, lights…);
- Other.

**Station and robot actions** (depending on the model): auto-empty, self-clean,
drying, draining, empty the water tank, base self-repair and cleaning,
re-clean, reload shortcuts, back up the map. Sensitive actions ask for
confirmation.

### Notifications
Which devices receive notifications, which messages, the to-do list and the
wear threshold (see [Notifications](#11-notifications)).

### Voice commands
Reminder of the recognised sentences (see [Assist](#12-voice-commands-assist)).

### Backup
Export and import to a file (see [Backup](#13-backup-to-a-file)).

### Device
Read-only card: model, firmware, Wi-Fi network, **Wi-Fi signal** (in dBm, with
its quality), IP address, time zone, voice language.

### Switching from Dreame Vacuum
Replacement assistant (see [Switching](#14-switching-from-dreame-vacuum)).

## 8. Care tab

- **Consumables** (main brush, side brush, filter, mop, sensors, and depending
  on the model: dust bag, detergent, station filters…): coloured **wear bar**,
  **hours left**, **reset** after replacement (with confirmation).
- **Statistics**: total area, total time, number of cleanings, date of the
  first cleaning.
- **Activity**: chart of area, time or number of cleanings, **per week**
  (last 12 weeks) or **per month** (last 12 months).

## 9. History tab

- Cleanings **grouped by day** ("Today", "Yesterday", then the date).
- **Last 7 days totals**: cleanings, time, area.
- For each cleaning: type (full, rooms, zone, spot, mapping, cruising,
  shortcut, on demand), time, duration, area, completed or interrupted.
- **Who started it** and **who stopped it**: a person, a script, an
  automation, or the robot / the Dreame app. When the robot reports its state
  without the origin, only administrators see it (Home Assistant restricts the
  action log to them); otherwise it is left out.
- **Pauses** and **errors** met, translated, with their explanation.
- **Reason given by the robot**, **cleaning mode** (customised, CleanGenius…)
  and **rooms not reached** with their reason (closed door, passage too
  low…), on models that report them.
- **Starts cancelled right away** (0 min, 0 m²) folded behind a button.
- Tap a cleaning to see **its map and path**; "Live" goes back to the live map.

## 10. Errors, warnings and obstacles

- **Error banner**: explanation, **picture of the fix** ("How to fix") and
  useful actions.
- **Warnings** cleared in one tap.
- **Obstacles detected by AI** (camera models): type (cable, sock, pet waste,
  toy…), **photo**, and an **ignore** button for false detections, or stop ignoring
  (administrators).

## 11. Notifications

### On your phones (Home Assistant app)
- Choose the **recipients** among Home Assistant's notification services.
- **Cleaning finished**, with the cleaning's **map**.
- **Error**, with **Resume** and **Dock** buttons in the notification.
- **Worn consumable**, at the **chosen threshold**.
- The consumable to replace is added automatically to a **to-do list** (for
  example the shopping list).

### In Home Assistant
Persistent notifications (Home Assistant bell), 5 types chosen in the
options: cleaning finished, consumable, information (auto-empty skipped,
resume delayed by "Do not disturb"…), warning (including water tank almost
empty), error. On top of these: the draining result and a new map waiting for
your choice. Dismissing the warning also clears it on the robot.

## 12. Voice commands (Assist)

In English and French, with the Home Assistant voice assistant:
- "Clean the kitchen", "Vacuum the living room and the kitchen twice" (up to 3
  rooms, with the number of passes);
- "Start the vacuum", "Stop the vacuum", "Send the vacuum back to the dock"
  (when there is a single vacuum in Home Assistant).
- "Clean the sofa zone", "Nettoie la zone canapé": a named cleaning zone (the
  word "zone" is required), with the number of passes.
- Only the rooms of the selected map are recognised; a zone on another floor
  is refused with an explanation.

## 13. Backup to a file

Dreame Control's data is already part of Home Assistant backups. On top of
that:
- **Export** to a file: zones and walls, saved versions, schedules made in
  the Schedules tab (angled zones are straightened, after confirmation).
- **Import**: preview of the content before confirming, update without
  duplicates, zones refused if they come from another robot or another map.
  From another robot, only full-cleaning schedules are taken over.

## 14. Switching from Dreame Vacuum

An assistant replaces Dreame Vacuum with Dreame Control without breaking what
you have:
- takes over the **entity IDs** (`vacuum.xxx`, `sensor.xxx`…) with their
  names, icons, areas, labels, voice aliases, categories, options (Assist
  exposure, units, precision), hidden or disabled state; and the device's
  name, area and labels;
- lists the **entities without an equivalent** before you confirm;
- **updates automations**: `dreame_vacuum.*` actions → `dreame_control.*`,
  `dreame_vacuum_*` events → `dreame_control_*`, renamed IDs;
- lists those to fix by hand (written in YAML, or going through the device);
- an interrupted switch (Home Assistant stopped) can be finished from the
  Settings tab;
- shows the automations still to fix in the Settings tab ("Fix the
  automations"); an interrupted fix can be resumed from the same browser.

## 15. Home Assistant entities

All usable in your dashboards and automations.

| Type | Examples |
|---|---|
| **Vacuum** | state, start, pause, stop, dock, locate, suction power |
| **Sensors** | state, status, battery, charging, error, current room, progress, cleaning area and time, totals, cleaning count, first cleaning, cleaning history, wear and time left of each consumable, station, tanks and dust bag status, firmware |
| **Switches** | do not disturb, auto-empty, resume cleaning, child lock, customised cleaning, cleaning order, carpet recognition and boost, obstacle avoidance, map saving, multi-floor, mop washing and drying… |
| **Selects** | suction, water, mode, passes, route, auto-empty frequency, carpet sensitivity, selected map, map rotation; **per room**: name, order, visibility, suction, water, mode, passes, route, floor, mop |
| **Numbers** | volume, auto-empty area, drying time, brightness… |
| **Times** | start and end of "Do not disturb" and off-peak charging |
| **Buttons** | reset of each consumable, auto-empty, self-clean, drying, mapping, shortcuts, map backup, clear warning… |
| **Binary sensors** | charging, problem, maintenance… |
| **Cameras (images)** | live map, saved maps, Wi-Fi map |

## 16. Actions for your automations

Usable in automations and scripts (`dreame_control.*`):

| Category | Actions |
|---|---|
| Cleaning | `vacuum_clean_segment` (rooms), `vacuum_clean_zone`, `vacuum_clean_spot`, `vacuum_goto`, `vacuum_follow_path`, `vacuum_start_shortcut`, `vacuum_remote_control_move_step` |
| Maps | `vacuum_request_map`, `vacuum_select_map`, `vacuum_rename_map`, `vacuum_delete_map`, `vacuum_backup_map`, `vacuum_restore_map`, `vacuum_restore_map_from_file`, `vacuum_save_temporary_map`, `vacuum_discard_temporary_map`, `vacuum_replace_temporary_map` |
| Rooms | `vacuum_rename_segment`, `vacuum_merge_segments`, `vacuum_split_segments`, `vacuum_set_cleaning_sequence`, `vacuum_set_custom_cleaning`, `vacuum_set_segment_type`, `vacuum_set_hidden_segments`, `vacuum_set_floor_material`, `vacuum_set_mop_type` |
| Zones and objects | `vacuum_set_restricted_zone`, `vacuum_set_walls`, `vacuum_set_carpet_area`, `vacuum_set_carpet_type`, `vacuum_set_custom_carpet_cleaning`, `vacuum_set_threshold`, `vacuum_set_virtual_threshold`, `vacuum_set_low_lying_area`, `vacuum_set_furniture`, `vacuum_set_curtain`, `vacuum_set_predefined_points`, `vacuum_set_router_position` |
| Other | `vacuum_reset_consumable`, `vacuum_rename_shortcut`, `vacuum_delete_shortcut`, `vacuum_set_obstacle_ignore`, `vacuum_install_voice_pack` |
| Advanced | `vacuum_set_property`, `vacuum_call_action` (direct access to the robot's properties and actions) |

Those that change the map or the robot deeply (Maps except `vacuum_request_map`
and `vacuum_select_map`; renaming, merging, splitting, hiding rooms and floor
type; Zones and objects except `vacuum_set_custom_carpet_cleaning`; shortcut
renaming and deletion, voice pack, Advanced), as well as the raw
`vacuum.send_command`, are reserved for administrators when a user calls them,
directly or through a script they run; automations can still use them. The
others (cleaning, room settings, consumables, obstacles) stay open to anyone who
can call actions in Home Assistant, as do the integration's entities (selects,
buttons). The interface's other protections (below: lock, floor check, backup)
do not apply to actions.

## 17. Events

To trigger your own automations: `dreame_control_task_status` (start and end
of a task, with area and time), `dreame_control_error`,
`dreame_control_warning`, `dreame_control_information`,
`dreame_control_consumable`, `dreame_control_low_water`,
`dreame_control_drainage_status`.

## 18. Integration options

In *Settings → Devices & services → Dreame Control → Configure*:
- persistent notifications to show;
- with an account: **colours** and **icons** of the native map, elements to
  hide, **square** or **low-resolution** map;
- with a Xiaomi account: **prefer the cloud** over the local connection.

## 19. Safe changes

- **Administrators only** in the interface: map edits, creating, editing and
  deleting schedules (other users can turn them on or off and run them),
  renaming or deleting a shortcut, ignoring an obstacle, notifications,
  backups and the switch.
- **One change at a time** per robot; refused at once when the robot is
  **offline**; a command refused by the robot is reported as such.
- **Floor checked**: if the map changes while editing, the edit is dropped
  rather than written to the wrong map.
- **Map backup** by the robot before a merge, a split, a restore or saving
  carpets, thresholds, furniture and curtains (when the model allows it); if it
  fails, you choose whether to go on.
- **Confirmation** before irreversible actions (deleting a map, new mapping).
- **Refused during a cleaning**: deleting or switching maps, new mapping,
  restore, merge, split, renaming a room, saving carpets and objects.
- **Angled zones** (drawn in the Dreame app): saving straightens them, after
  confirmation.
- Zones, walls and renames: "Saved" is only shown once the robot
  acknowledges; otherwise "sent, not yet confirmed" (carpets, thresholds,
  furniture and curtains: the robot does not acknowledge them).

## 20. Comfort and accessibility

- **Native Home Assistant style**: theme colours, light or dark.
- Designed for **phone**, **wall tablet** and **desktop**.
- **6 languages** for the interface: English, French, German, Spanish,
  Italian, Dutch (notifications and voice commands: English and French).
  Entity, setting and error names: **40 languages**.
- **Lightweight**: only your language is downloaded, less used tabs load the
  first time they are opened.
- **Haptic feedback** (long press, room pick, toggles), following the
  "Vibrate" setting of your profile.
- **Reduced motion** when your system asks for it.
- **Wall tablet**: the map pauses when the tab is hidden and resumes as soon as
  it is back.
- **After an update**, an already open page offers to reload.
- **Keyboard** friendly (remote control, menus, Escape to close).
