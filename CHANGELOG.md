# Changelog

## 1.6.0 — 2026-12-12

- **Map background image** (Map & zones › Background image): a plan of your home shown on the map, per floor, on all your screens. Drag its centre handle to place it, pull a corner to resize it; quarter turn, fine rotation, opacity, "Fit to map". Kept in Home Assistant: the robot does not see it.
- **Tap a piece of furniture or a rug in Zone mode**: the cleaning zone around it is created (tap again to remove it). Robot or Home Assistant furniture, drawn or detected rugs.
- **Named cleaning zones** (Map & zones › Cleaning zone, all robots): a name is asked when adding one, each zone can be renamed in the tool's list and its name shown on the map (eye, hidden by default). Kept in Home Assistant (the robot does not know them), they are started by tapping them in Zone mode, from their **button** "Clean <name>" (one entity per zone), a **schedule** ("Named zones"), **Assist** ("Clean the sofa zone") or the `dreame_control.vacuum_clean_named_zone` action. Furniture already kept in Home Assistant becomes named zones after its type. The **Furniture** tool (furniture type, saved in the robot) is still offered to robots that handle it.
- **Schedules: more options**: number of passes for a full cleaning too (all the rooms of the floor), and **robot settings** applied just before cleaning, depending on the model (cleaning mode, water, CleanGenius, route, carpet boost, customised per-room settings, cleaning sequence, mop…).
- **Zone: list of furniture and rugs** below "Add zone", to tick to create their zone, besides tapping the map.
- **Schedules: more triggers and conditions** for Home Assistant schedules. Triggers: other times, when everyone leaves, when an entity changes state (the set time becomes optional). Conditions: entity state, numeric value, time range, workday, calendar free. Custom automations show their triggers and conditions in plain words.
- **Robot schedules** in the Schedules tab, below the Home Assistant ones: those stored in the robot, as in the Dreame app (they run even when Home Assistant is off). Time, every week or once, full cleaning or rooms picked on the map, suction and water; turn on / off, create, edit, delete. Only the edited schedule changes, the others are sent back as they are.
- **Fix — moving a shape with a finger**: on phones, a zone, a piece of furniture, a virtual wall… did not move when dragged (the browser took the gesture for a page scroll and cancelled it).

- **Map & zones in two sections**, collapsible, one open at a time, with a short explanation: "Zone management" (open on arrival, on no-go zones) and "Map management" (rooms, maps, background image).
- **Schedules tab redesigned**: two collapsible sections, collapsed when the tab opens, with the number of schedules in the title and a short description below (the comparison text at the top is gone). "More settings" saves the schedule then opens its editor in Home Assistant. A schedule to which triggers or conditions were added in HA stays editable in the Schedules tab: those additions are shown there and kept as they are. Sections open and close with an animation. Robot schedules: water is offered even when its setting is unavailable (tank removed).
- **Fix — audit**:
  - Map editor: a room merge or a carpet change retried "without backup" after the robot switched floors went to the other floor; it now stays on the floor it was made on.
  - A hidden room can be shown again: a "Hidden rooms" list in Map & zones › Rooms.
  - The Agenda's "Next cleaning" also counts the robot schedules, and the automations changed in Home Assistant (from their set time): it showed "None" for them.
  - "Go here" and "Clean around" ask before replacing the current cleaning, like the long-press menu; "Start" can no longer be sent twice by a double click.
  - Zone history: "Restore" asks for confirmation and only lists the versions of the floor shown.
  - Robot schedules: the list is read again from the robot before each change (except within 30 s of the previous one, which it already includes), so a schedule deleted in the Dreame app no longer comes back.
  - Map backup: a late-listed earlier backup can no longer be taken as proof of a new one.
  - The `dreame_control.*` actions that change the map or the robot deeply, and `vacuum.send_command`, are admin-only when a user calls them, directly or through a script they run (automations still can).
  - Smaller fixes: long-press menu closed on a floor change; with unsaved changes, the tile's window asks before closing and the browser asks before leaving the page; refused settings no longer leave errors in the console; room names of a past cleaning taken from its own map; map deletion also counts the robot schedules on its rooms; empty map or room names refused; a background image used by another robot is kept; a change interrupted by a reload of the integration sends nothing; Dreame Control setup errors no longer block the robot.

## 1.5.0 — 2026-12-08

- **Schedule presence explained and configurable**: the Schedules editor shows what "home empty" is based on (by default Home Assistant's Home zone, i.e. the people at home) and what detects a presence right now. You can base it on the entities of your choice: people, trackers, presence, occupancy or motion sensors (an unavailable entity counts as a presence). A condition changed in Home Assistant is still kept.
- **Device card** (Settings): model, firmware, Wi-Fi network and signal, IP address, time zone, voice language.
- **Station alerts** in the Care card: clean water tank empty or missing, dirty water tank full, dust bag to check, detergent low (models with a station).
- **History**: cleaning mode (customised, CleanGenius…) and the rooms the robot could not reach, with the reason (closed door, passage too low…), on models that report them.
- **Remote control**: also with the keyboard's W A S D (Z Q S D on AZERTY).
- **Per-room settings**: mop type, for models that change mops by themselves.
- **Fix — quick cleaning settings**: the mopping type never showed below the commands (wrong name); the CleanGenius mode is added. A test now checks that every setting read by the interface exists in the integration.

## 1.4.0 — 2026-12-08

- **Cleaning order**: in Map & zones › Rooms, "Set the order" lets you tap the rooms in the order you want, on the map or in the list; the numbers show on the map as you go. Rooms you skip follow in their current order. Sent through the same protected command as the other room settings (robot reachable, one change at a time, floor checked).
- **History easier to read**: cleanings grouped by day ("Today", "Yesterday", then the date), totals of the last 7 days (cleanings, time, area), and starts cancelled right away (0 min, 0 m²) folded behind a button.
- **Why a cleaning stopped**: each cleaning shows who started it and, when interrupted, who stopped it (person, script, automation, or the robot / outside Home Assistant), the pauses, the errors met (translated, with their explanation when the cleaning is open) and the reason given by the robot on models that report it. Read from the Home Assistant logbook (kept 10 days by default). When the robot reports its state late, without the origin, the action called just before on this robot is used (administrators only, as Home Assistant restricts it); otherwise the origin is left out rather than guessed.
- **Fix — "Cleaning finished" notifications**: when a cleaning started, phones could receive "Cleaning finished: 0 m² in 0 min" several times (the robot briefly reports its previous "task completed" state and the integration took it for the end of a task); and the real end was sometimes notified twice. Now one notification per cleaning, at its real end.
- **Clean-up**: removed the notification for schedules from the 0.9 beta and the "Save again" banner for schedules saved by 1.0.0, along with unused code. A room or zone schedule saved by 1.0.0 is no longer flagged: save it again once from Schedules.

## 1.3.0 — 2026-12-07

- **Lighter loading**: the file loaded on every HA page drops from 416 to 243 KB. Only the user's language is downloaded, and the Map & zones, Schedules, Settings and History tabs are loaded the first time they are opened. If one cannot be loaded (connection lost, or files replaced by an integration update), the interface says so and offers to reload the page.
- **Smoother loading**: a softly pulsing grey floor-plan outline replaces "Loading map…", and each tab fades in.
- **Native map**: cross-fade between the integration's image and Dreame Control's drawing, both ways.
- **Reduced motion**: when the system asks for it, continuous animations (robot ring, current room dot) are turned off, like the others.
- **Vibration**: a short haptic feedback accompanies a long press on the map, picking a room, the toggles (lock, 3D, native map) and the menu button. Home Assistant handles it (browser vibration or companion app), following the "Vibrate" setting of the profile.
- **Lovelace card**: the map's floating buttons (locate, lock, 3D, native map) fold into a menu button. One tap unfolds them in a cascade; another tap, a tap on the map or Escape folds them back. A dot on the menu button shows when a setting is on (lock, 3D or native map). The animation is skipped when the system asks for reduced motion. The panel header keeps its buttons.

## 1.2.1 — 2026-12-07

- **Native map**: the robot now moves smoothly instead of jumping from one position to the next, and its path follows it, as on Dreame Control's drawing. The image is drawn by the integration without the robot or path, with the same settings as the map camera (colours, icons, hidden objects). Dreame Control draws them on top, and the image is only sent again when it changes. Notifications and the map camera are unchanged.

## 1.2.0 — 2026-12-07

- **Native map**: new button on the map (panel and Lovelace card, choice remembered per robot and per device). It shows the image drawn by the integration, the same as in notifications, in the Dreame app style, instead of Dreame Control's drawing. Room selection, zones, labels and long press still work on top. The 3D view, previews (history, recovery) and zone editing keep Dreame Control's drawing.

## 1.1.0 — 2026-12-07

**Breaking change**: Home Assistant **2026.10** minimum (1.0.0 announced 2025.1, never tested); HACS will not offer this version to an older install.

- Latest fixes:
  - **Non-admin household member**: Schedules, Agenda and "Run now" (with its protection against rooms of another floor) read the schedules again, through a read-only command limited to this robot's automations (details only for plain Dreame Control schedules).
  - **Switching from Dreame Vacuum**: triggers on this robot's `dreame_vacuum_*` events rewritten to `dreame_control_*` (others, and unfiltered ones unless no other robot is known to stay under Dreame Vacuum, listed to be fixed by hand); entities you had enabled under Dreame Vacuum enabled again; "Show as" and categories kept; Dreame Vacuum's longer history used again by the statistics.
  - **Schedules**: a "dc:" action or condition duplicated in the HA editor makes the schedule "advanced" (no longer removed on the next save); default name with the robot's name; list no longer overwritten by an older answer.
  - **Map**: changes refused while the robot's map is not loaded (at HA startup, a restore could write the zones to another floor without a snapshot); floor checked again after the snapshot; walls attached to a room drawn as walls (3D relief); no more false "cannot draw the map" when only the selection layer is refused; profile primary colour and recent colour formats used; the map no longer slides under the long-press menu; confirmation before a long press replaces a running task; live map sent again after a failed render.
  - **Accessibility**: rooms selectable with the keyboard in Schedules and the Rooms tool; choice settings named for screen readers; larger obstacle targets.
  - **Assist**: "send the vacuum home" and "renvoie-le à la base" (with or without hyphen) recognised; only rooms of each robot's selected map are registered, read by map id (two maps with the same name no longer mix).
  - **Server**: `maps/action` refuses an unknown or zero map id. Non-admins only get the details of plain Dreame Control schedules (a schedule completed in HA, e.g. with a notification, shows as "custom").
  - **Tooling**: post-update check: a refused read (non-admin token) is reported instead of "no problem", Dreame Vacuum messages ignored; CI: the latest HA release is checked to be really installed, GitHub actions on Node 24, weekly dependency updates (Dependabot, to the dev branch); development tools updated (vitest 5, puppeteer 26: no known vulnerability left); screenshot server limited to the local machine.
- More fixes:
  - **Switching from Dreame Vacuum**: `dreame_vacuum.*` actions in this robot's automations are rewritten to `dreame_control.*` (they no longer controlled anything after the switch); "device" automations listed to be fixed by hand; fixing the automations can be run again if the tab was closed during the switch; explanation text corrected; the "Automations to fix" card can be dismissed (it only comes back for a newly affected automation).
  - **Non-admin user**: no more calls to an admin-only API (risk of repeated "login attempt failed" notifications, or even an IP ban).
  - **"Resume"**: no longer offered (error banner, main button) when no task is in progress, instead of starting a full clean.
  - **Map**: blank map on iPhone after growing detected and drawn smaller; reduced preview now shown; maps rotated by 90°/270° turn the same way as the camera image; phone layout on older Safari; colour fallback on iOS < 16.2 (whole interface); obstacle error shown in the right window; tile popup up to date after the switch; labels hidden during the 2D/3D transition; map card editors retry when HA does not answer.
  - **Server**: a failed restore of another floor selects the previous floor again; new zone snapshots strictly checked against the floor, versions without floor skipped on import; hidden rooms, floor type, carpets and the new map choice protected (lock, floor, connection); renames confirmed by the robot; stricter backup proof; renaming a room without changing its name no longer blocks the editor; Assist only recognises known rooms ("clean the dishes" is no longer caught) and a room name with a special character (`\`, `;`…) no longer breaks HA voice commands; room names with a hyphen or in other scripts (Thai, Devanagari…) recognised; two rooms with the same name are no longer guessed (neither is cleaned); renaming a room missing from the map is refused at once.
  - **Schedules**: "Run now" warns about waiting for an empty home; import no longer takes a different schedule for a duplicate; default name follows the time; YAML package automation read-only; deleting a map warns about its schedules.
  - **Tooling**: CI check with the latest Home Assistant release and weekly run; screenshots fail on a blank map or wrong tab; post-update check reads schedule traces; compatibility test applied to the published bundle; full Apache-2.0 text in the licences.
- Further fixes:
  - Carpets: saving a carpet keeps the ID (so the type, fringe and cleaning settings) and the oval shape of every carpet; zones are only sent again when they changed.
  - Switch from Dreame Vacuum: Dreame Control schedules targeting a renamed entity are listed then fixed; entities matched by platform.
  - Merge, split and map objects refused if the floor changes during the backup, and merge, split and carpets refused if cleaning starts during it; restore without robot answer reported clearly; renaming a map requires a name (in the interface).
  - Import: a reinstalled robot is recognised; another robot's automation is never overwritten; malformed file without crash.
  - Map: obstacle of a preview without wrong photo or "Ignore"; oversized preview reduced or given up cleanly; robot choice ignored when the selector is off; "go here" target shown; zoom kept on resize; focus returned when pop-ups close.
  - Detected carpets you had ignored stay ignored after saving. Robot identifier in backups specific to your Home Assistant installation (an older backup is recognised by its device entry or name).
  - 0.9 schedules removed with the device; third-party licence notices (Lit, MDI icons) in the package.
- Reliability of map changes and import:
  - Zones only reported "saved" with the robot's acknowledgement; carpets, thresholds, furniture and curtains go through the server (lock, floor, backup, refused while cleaning when carpets are involved); merge, split, room rename and map switch refused while cleaning; restore by the version's file (refused if that version no longer exists).
  - Import from another robot: full cleans only; old file from another robot recognised; duplicates avoided even when the ID disappeared; two schedules imported in the same millisecond no longer overwrite each other.
  - "Wait until the home is empty" no longer starts when presence is unknown (new or saved-again schedules; older ones are flagged in Schedules with a "Save again" button); seconds of a time set in HA kept; Save disabled without a valid time.
  - Switch: entities without an equivalent listed before confirming. 0.9 beta schedules (not migrated by 1.0.0) reported once at startup by a notification listing them in detail (time, days, rooms or zones, passes, suction, presence), so they can be recreated.
  - Map and gestures: see the map fixes (3D on a rotated map, obstacle photos, refused canvas on iPhone, accessibility of the pop-up and tabs).
  - Assist no longer reacts to "lave…" (French "wash"). Licences (project, upstream) included in the installed package.
  - Tooling: CI check that the generated upstream code matches the sync script; wider contract test; post-update check with certificate verification by default.
- **Important fixes**
  - Room or zone schedules: they compared the wrong map identifier (live map instead of the floor) and never ran. A schedule saved with the old identifier is flagged in Schedules, with a "Save again" button (nothing changes without your click).
  - Room merge and split: the wrong map identifier was sent to the robot (likely failure on a single floor).
  - Several floors: editing a schedule of another floor no longer moves it to the displayed floor; "Run" refuses a schedule of another floor; room names no longer mixed between floors; merge or split refused if the floor changed while editing.
  - Robot backup before a change: an old "success" is no longer taken for the new one, a brief success is no longer missed. The backup only counts as done on real proof (otherwise you choose to go on without it); restore always preceded by a backup whatever the floor; deletion, restore and mapping refused while cleaning; clearer deletion and mapping confirmations (cannot be undone, recovery versions lost).
  - Backup import: updates without overwriting changes made in HA, without duplicates, ignores a suction level the robot does not know.
  - History version of another floor: clear message. Changed wear threshold applied immediately. Long press on a preview map (recovery, history): no more action sent to the robot; on the Wi-Fi map only "The Wi-Fi router is here" is offered.
  - The "auto empty not performed (Do not disturb)" notification no longer comes back at every Home Assistant start.
- **Map**: angled zones shown with their angle (warning before saving, the robot only accepts straight zones); oval carpets; Wi-Fi map without fake rooms; pinch also pans; reliable two-finger gesture in cooperative mode; cooperative mode correct on a landscape iPad; map no longer stays blank if the iPhone refuses a canvas; animation resumes correctly when coming back to the page.
- **Interface**: unsaved changes also reported when closing the pop-up or switching robots; Schedules read-only for non-admins; readable error messages; sensor units respected; user wear threshold used everywhere (for an admin; default threshold otherwise); history without wrong "Interrupted"; rooms selectable with the keyboard (room list); accessibility (roles, labels, keyboard menu).
- **Server**: safer switch from Dreame Vacuum (resume kept after a partial failure, no double run, aliases and Assist exposure kept, only user-disabled entities stay disabled); sidebar panel removed when there is no device left; Assist: room names containing "and", sentences removed without a device; notifications separated by type; inactive leftovers of the paid card removed.
- **Translations**: setup wizard translated into German, Spanish, Italian and Dutch; German formal, Spanish interface informal; unused keys removed.
- **Quality**: Home Assistant 2026.10 minimum (tested version); interface tests (Vitest), interface ↔ server contract test, static analysis (ruff), tests on the minimum HA version in CI, full check script, read-only post-update check, English README screenshots.

## 1.0.0 — 2026-12-06

First stable release. Everything below was added or fixed since the 0.9.0 beta.

**Breaking change since 0.9.0**: beta schedules (internal scheduler, `dreame_control_schedule` event) are replaced by real Home Assistant automations; old ones are not migrated automatically, recreate them in Schedules.

Added between the beta and 1.0.0:

- After a mapping, a banner asks to keep the new map or go back to the previous one (the robot waits for this choice). The fast mapping confirmation now warns that the new map replaces the current one.
- Robot shown on its dock when docked and the map has no position (e.g. after restoring a map). Remote control: note that the robot does not report its position while driven by hand.
- Schedules are now real Home Assistant automations (category and label "Dreame Control"): visible in the automation list, every automation option, traces. The Planning tab lists every automation of the robot; simple editor with presence (skip / wait until home is empty) and "skip if already cleaned today"; custom automations open in the Home Assistant editor. The internal scheduler is removed.
- Switch assistant (Settings): replaces Dreame Vacuum and gives its entity IDs and customizations to Dreame Control, so automations and dashboards keep working.
- Lovelace card editor (robot, layout, tabs, height) with compact and map-only variants. Point mode (go here, clean around). Quick cleaning modes. Advanced rooms (room type, hide, floor type and board direction, cleaning order on the map). Activity chart (week / month). Export / import. Phone notifications (finished with map, errors with Resume / Dock buttons, worn consumables), worn parts added to a to-do list. Assist voice commands (FR / EN). Wi-Fi coverage map (supported models).
- Interface in German, Spanish, Italian and Dutch. Experimental furniture and curtain editing (supported models). Known limitations in the README.
- Lovelace card: tabs stay fixed while the tab content scrolls; automatic height (no height set) makes the card grow with its content; one finger scrolls the page, two fingers move / zoom the map (Ctrl + wheel on desktop); lock button; the locate button centres on the robot (tap again: whole map). New tile card (state and buttons) opening the full view in a pop-up.
- New app-style layout for the Dreame Control page and the tile pop-up: status header (robot with battery ring, state, next and last cleaning, maintenance alerts), large map, tab content in a bottom sheet (drag or tap the handle), bottom navigation bar; separate Home Assistant cards, full width. The Lovelace card keeps its layout.
- The Dreame Control page becomes a control console: page tabs at the top (Control, Map & zones, Planning, Settings, Care, History); on large screens a column of cards (status with battery / area / time, cleaning, cleaning settings, agenda, maintenance) next to a large map card with its own header; on phones one column, map first; Settings and Care as a grid of cards. Replaces the app-style layout.

1.0.0 fixes and additions:

- App features added (equipped models; not tested on the D10 Plus): type and cleaning of each carpet; wrongly detected obstacle can be ignored (or not); per-room mop settings (humidity, route, pressure, temperature); shortcuts renamed or deleted; new map by full mapping; router position on the Wi-Fi map; settings search.
- Further fixes:
  - Room or zone schedules tied to their map: on another floor they do not run (shown in the list). Cleaning selection and schedule draft cleared when the map changes.
  - Map paused when the tab has been hidden for 30 s (wall tablet, screen off): the robot is no longer polled for nothing; resumes on return.
  - History: a cleaning's map is found by its exact date (two cleanings in the same minute no longer shift the display).
  - Remote control: commands sent in order, stop always last; stops with a message on the first failure; arrow keys supported.
  - Backup import: the file's zone versions join the history (same robot).
  - Schedules: a wait timeout stored differently by HA (object, seconds, 1 h 30) is no longer overwritten on save.
- Actions (clean rooms, zones…): choosing the vacuum works again in the HA visual editor (it was looking for Dreame Vacuum entities).
- Fixes:
  - Editor and maps: admins only (a message replaces the tools otherwise); edit dropped if the map changes, zones sent with the expected map; backup before restore (supported models); confirmation before draining, emptying the tank, base self-repair and map backup; warning before leaving a tab with unsaved changes.
  - Map: hidden rooms neither drawn nor clickable, framing without them; mopping paths recognised as cleaning; selection drawn on its own layer and path cached (smoother gestures); the view no longer drifts when the map grows and resets on a floor change; 3D walls no longer cut at the edges; gesture fixes (double click, stylus, three fingers, interrupted shape drag, shape deleted on click).
  - Cleaning: "Resume" only when paused or in error, and really resumes in error; no percentage for spot cleaning or "go here".
  - Schedules: enabled state kept up to date, Agenda card refreshed after saving, faster loading; backup import checked (list shown before confirming, schedules rebuilt for the robot, zones from another robot or map refused).
  - Assist: rooms of the selected map only; clear answers (no robot, several vacuums, failure).
  - Notifications: no alert for an error already present at startup or after being unavailable.
  - Misc: switching from Dreame Vacuum can resume if HA stops halfway; robots not loaded yet are left out, map reloaded after a device reload; "Loading" instead of "No device"; dates in the HA profile time zone; duration units respected; popup released on close, iPhone notch aware, Escape ignored under an HA dialog; accessibility (keyboard on the tile, roles, labels).
- Safer map changes: clear refusal when the robot is offline, one change at a time (double click, two tabs), a command refused by the robot is reported instead of shown as successful, backup before merge / split awaited until it really succeeds.
- Live cleaning progress: progress bar and remaining area (status card), finished rooms ticked, current room highlighted on the map, rooms outside the task dimmed.
- Long press (or right click) on the map: clean this room, add it to the selection, open its settings, go to this point, clean around it.
- Clearer 3D map (furniture legs as subtle dots, soft shadow at the foot of walls, floor thickness); robot selector in the full card and in the tile.
- Map: soft pastel colours (light and dark themes), smoothed path that gets stronger towards the end, cleaned area shown in a lighter tone.
- 3D view (2D / 3D button, remembered per robot): perspective map, raised walls, room names always upright; gestures and editing also work in 3D.
- Control buttons follow the robot state (tile, Lovelace card, page): Stop greyed out with no task running, Dock hidden at the station and greyed out while returning, Pause while returning, everything greyed out when the robot is unavailable. Tile: current room and area while cleaning, ⚡ while charging, no double press.
- Audit: many fixes (switching robots, map reconnection after an HA restart, cleaning-finished notifications, backup before merge / split, schedules edited in HA kept, time zone, memory).

## 0.9.0 (beta) — 2026-12-06

First public beta.

- First beta: standalone integration (Tasshack v2.0.3 backend, without the paid
  card), import from Dreame Vacuum, sidebar panel and Lovelace card with live
  map, full / room cleaning and basic controls.
- Zone cleaning like the app: add up to 5 zones, move and resize them on the map, 1 to 3 passes (also for rooms). Controls in a side column on wide screens.
- Smooth robot movement: interpolated between positions at the measured update rate, path follows the robot.
- Map editor: no-go zones, no-mop zones, virtual walls (add, move, resize, delete, save); every save keeps the previous version in Home Assistant, restorable from the history.
- Rooms: rename, split (dashed line), merge two rooms; map backup by the robot first when supported.
- Schedules run by Home Assistant: time, days or once, full / rooms / zones, passes, suction, "only when nobody is home"; run now, enable / disable. Event `dreame_control_schedule` after each run (removed in 1.0.0).
- Interface in tabs: Clean, Map, Schedules. Bundle served with no-cache (updates without clearing the browser cache).
- Automated tests (config flow, schedules, history) in CI.
- Settings tab (grouped, adapts to each model), Care tab (consumables with wear bars and reset, statistics), History tab (each cleaning with its map and path shown on the main map).
- Per-room settings (custom suction / passes per room, cleaning order) and floor selection for multi-floor maps, in Map → Rooms.
- Map management (recovery versions with preview and restore, rename, delete, select, fast mapping), remote control, shortcuts, carpets / thresholds / furniture / AI obstacles with photo (supported models). Smooth map rendering (rounded outlines, clean diagonals), redrawn only when the map really changes.
- Errors and warnings: banner on the map with the translated explanation, the illustration of the fix and actions (resume, dock, clear warning). Integration icon (brand).
