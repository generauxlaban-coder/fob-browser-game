# BLACKLINE • Forward Base
## Codex handoff | 17 December 2026

**Start here.** This ZIP is a source transfer. The owner's latest instruction was to package the game as it stood and make no redesign. The playable tree is the complete V4 revision `ce9c0278e3b4b198455b9834e463a15aa2c10c7d`. No game file in that revision was edited for this export. Open this directory as the project root. Serve only `dist/`. That folder contains the editable source and all runtime assets.

The next design direction is a **modern naval campus with glass, pale concrete and clean interiors**. The owner chose a **large overhead mission map beside compact orders** on a landscape phone. The current build still shows the older briefing. Early work on the next version is preserved separately. Read the design record below before continuing. Ask the owner for direction on major visual choices and show playable results on the phone.

### Run and verify

Extract the whole ZIP. From the folder containing this file, run one of the following.

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

On Windows with the Python launcher, use `py -3 -m http.server 8000 --bind 127.0.0.1 --directory dist`. Open [the game](http://127.0.0.1:8000/) in a modern WebGL browser. The server serves ES modules, so use HTTP instead of opening the HTML as a file. Make sure the host serves .mjs as JavaScript. No package installation, bundler, remote CDN, database, API key or account is needed for local play. Python is only one way to serve the folder. Preserve filename case and the relative directory structure.

For a phone, use a private HTTPS static preview of `dist/` in landscape. The loopback address above refers to the device opening it. For the Xbox test, pair the controller with the phone, focus the game and press a button. Try Safari if an embedded viewer has trouble exposing the gamepad. Check the actual reported frame rate under Menu → Graphics while moving, turning and entering interiors.

Optional checks, from the extraction root, before making any edits:

```sh
python3 verify.py
node test.cjs
```

Python 3.9+ and recent Node suffice. The snapshot was checked with Python 3.12 and Node 24. The first test checks the transfer manifest, module imports, asset references, glTF buffers and GLB structure. It is meant for a fresh extraction. The second runs the existing game logic and menu tests with stand-ins for rendering. It exercises 30 rescue simulations across team sizes, 11 clock checks, 18 destination selections, drone return, menus and base activities. It does not benchmark a GPU, render screenshots or test a physical controller. Several tests extract functions by source boundaries, so renaming functions can break the harness.

### What is where

| Path | Contents and ownership |
|---|---|
| `dist/index.html`, `dist/ops.css` | Entry point, HUD, landscape prompt, menus, map overlays and touch areas. Some CSS is inline. |
| `dist/game.mjs` | Game loop, input, state, clock, rendering, navigation, range, Cedar House, simulation, tactical canvas, combat, results and awards. |
| `dist/station.mjs`, `dist/campus.mjs` | Base geometry, captain's office, aviation logistics, buildings, interiors, furniture, static obstacles, signage and lighting. |
| `dist/airfield.mjs`, `dist/vehicles.mjs`, `dist/crew.mjs` | Destination coordinates, zone names, props, vehicles, crew placement, skeletons, poses, routes and schedules. |
| `dist/hub.mjs` | Interactive stations, saved kits, operator roster, activity and recovery records, staging choices, base map SVG. |
| `dist/weather.mjs`, `dist/mirror.mjs`, `dist/material.mjs` | Daylight, sky, reflection camera, shader patches, light rays, texture library and mesh batching. |
| `dist/three.module.min.js`, `gltf.js`, `merge.js`, `round.js` | Vendored Three.js r160 and local helper modules, all under dist. Keep together. |
| `dist/field/`, `materials/`, `ridge/`, model folders | Characters, vehicles, props, texture sets, sky, baked ground occlusion, markings, glTF JSON, binary geometry and image files. Includes unused legacy assets. |
| `dist/CREDITS.txt`, `dist/LICENSE` | Source attributions and Three.js licensing. Keep with the game. |
| `.openai/hosting.json` | Original private Site association and static path. Local serving does not use this. Keep existing access private. A new deployment needs its own authorization. |
| `work-in-progress/` | Separate draft files, fonts, materials, 26 GLB props, photo atlas and four unconnected modules. See its README. No active import from V4. |
| `references/` | The owner's two feedback screenshots. The early FOB and middle-of-screen briefing are examples of what needs improvement. |
| `history/` | All five saved source revisions. Repeated files share bytes with the root and other revisions. Restore from a pristine extraction. |
| `verify.py`, `SHA256SUMS`, `test.cjs` | Export validation, SHA-256 manifest and the original game tests. |

To reconstruct an earlier revision, run `python3 history/restore.py` to list hashes, then for example `python3 history/restore.py 8e1fcbb ../blackline-previous`. Choose a new directory. This copies a complete saved tree. The oldest four are for reference. The V4 files at the root are ready to use as-is. No Git credentials, editor sessions, personal device saves or unrelated chat history are in the archive. Temporary authoring scripts outside the source repository are not runtime dependencies. The baked assets themselves are included.

### First five minutes in V4

1. Spawn at HQ Plaza. Open **Wait → Golden Hour** for 17:34. The wrist display and both command clocks should agree. Walk through command to meet Captain Generaux. He and the parked truck are on duty from 07:00 to 12:00 and from 13:00 to 19:00, excluding the end times.
2. Use **Menu → Base Map** or the contextual Base Map button away from a station. Walk, choose a numbered destination, or fly the drone and land back at the previous position. The whole connected base is about 132 × 108 metres.
3. Visit the mess hall for dinner and check the 20-minute time advance. Try a hand of cards. Visit Lockers, change an operator's kit, select the opening tool at Armory and start a Range drill. Hit five plates in ten shots. The dial, kit, best score and records share the browser save.
4. Open **Deploy** or use the briefing room. Choose 1–12 operators, standard or hardcore, then **Plan Mission**. Start with standard and six. Tap an operator, draw a route to the green H and back to the gold south gate, then launch. Other operators need their own orders. Move close to the civilian with a clear line of sight, then escort them through the middle of the exit. Inspect the after-action report.
5. Repeat in first person, try a different operator, check Awards and return to the captain to collect available coins. Check the memorial and clinic after losses or injuries.

### Controls in the shipped build

**Touch.** Left virtual stick moves. Drag the view to look. Run/Sprint toggles. The contextual button opens the nearest activity, lands the drone, reloads or opens Base Map. The watch enlarges. The header offers time, awards and menu. On mission, use Map, OP +, the rifle/stun toggle, NV, ADS and Fire. Command view selects operators by tapping, draws paths by dragging and enters first person by double-tapping the selected operator or using First Person. The command bar offers launch or standard pause/resume, previous/next, clear, first person and menu. The drill offers End, ADS and Fire. Dedicated touch jump and crouch buttons are missing in V4.

**Default Xbox mapping and keyboard equivalents.** Pairing happens through the device. V4 polls the first standard Gamepad API slot. Movement or a button press switches to pad mode, which hides the stick and action footer. A pointer press restores touch mode. Menu → Controls permits reassignment of 14 logical actions and reset. It currently displays numeric button indices. Menus and tactical view reinterpret the same logical actions.

| Xbox default | Keyboard / mouse | V4 action |
|---|---|---|
| Left stick | W A S D | Move. In overhead mode the stick controls a cursor. Use the mouse or touch to plot directly. |
| Right stick | Drag view, left/right arrows | Look. Arrows affect yaw. |
| LS click | Left Shift | Toggle sprint. |
| A | Space | Jump, confirm a menu choice, or place a waypoint. |
| B | C | Toggle crouch, close a menu, enter FPS from command, or end a range drill. |
| X | E | Interact or reload, confirm, launch from planning, fire in a drill. |
| Y | Y | Next living operator in FPS, clear the selected route in command mode when allowed. |
| LB / RB | Q / F | Switch stun/rifle and fire respectively. In command mode cycle previous/next. |
| LT / RT | Z toggles aim / F fires | Hold LT to zoom, RT fires on press. These also have hard-coded handling. |
| View / Menu | M / Escape | Switch views or open base directory, and open or close the field menu. |
| RS click | Z | Toggle aim. |
| D-pad up / down | T / N | Enlarge watch / toggle night vision. |
| D-pad left / right | [ / ] | Previous / next operator. In menus left/up and right/down change focus. |

### Working scope and limits

- **FOB.** All 18 stops are reachable on foot in the last collision-grid check. In directory order they are HQ Plaza, Captain's Office, Operations, Briefing Room, Memorial, Mess Hall, Barracks, Gym, Medical, Lockers, Armory, Range, Helicopter, Motor Pool, Cargo Plane, Hangar 05, Staff Lot and South Gate. The station names, coordinates and proximity actions live in separate files. Keep them synchronized.
- **Time and life on base.** A common simulated clock drives the watch, signs, daylight, nighttime, captain and truck presence, and mealtime staffing. Rates 1×, 12× and 60× are available. NPCs idle, patrol, sit, exercise or make a maintenance gesture. Meals, coffee, cards, rest, workouts and service advance time or save results. Several are menu actions with limited animation.
- **Team and progression.** Kestrel, Pike, Grit, Doc, Wire and West form the first six. Atlas, Reed, Cinder, Delta, North and Cole form the second six. Roles repeat as Lead, Point, Breacher, Medic, Tech and Support. Each slot saves a Graphite, Desert or Woodland model. The armory sets rifle or stun as the starting tool. Point receives an 8% movement bonus in direct control. Other specialties are mostly labels. There are 16 awards, up to 12 displayed coins, a mission history showing the latest ten entries, a loss log and an injury timer. The briefings, intelligence and deployment choices all lead to Cedar House.
- **Current mission.** One single-floor rescue with a fixed shell, three guards and a civilian chosen from five spots. Some guard placement varies. The command map and FPS share simulation state and orders. Simple checks cover sight, target angle, detection meter, armor depletion, health, stun, lethal hits, magazine reloads, downed operators, following and extraction. Day/night changes detection range. Live hardcore locks route editing and keeps the simulation running through menus. Standard allows pausing from command. First Person can start the mission itself.
- **Graphics.** Real-time Three.js/WebGL with textured surfaces, normal maps, dynamic sky, directional shadow map, local lights, baked occlusion, reflections from a reduced secondary camera plus analytical light intersections. The user calls this “ray tracing.” It is a hybrid effect with no full-scene hardware path tracing. Low reflections, dry pavement, dynamic resolution, shadow refresh intervals and interior visibility reduce cost. Quality targets 30 fps and Performance targets 60. The owner reported around 10 fps in an earlier reflection-heavy build. The V4 phone frame rate is unverified. The original 85 ms reflection cap was removed. Neither smoothness nor visual parity with a console title has been established.
- **State.** Browser-local JSON under `localStorage.blackline1`, saved periodically and after actions. There is no backend, save migration UI or live mission save. Changing browser or origin starts separate storage. Preserve existing saves and add defaults when extending state. A test profile avoids damaging the owner's data.

## Known issues and gaps

**Observed by the owner.** The current briefing is a generic modal with a dense paragraph, cramped choices, weak hierarchy and a small landscape preview. The buildings reuse a common rectangular shell, doors, windows and repeated furniture. The old hangar rear, vehicle proportions and lighting-to-material mismatch were especially noticeable. V4 improved the hangar, staff parking and reflections, but the owner still wants much more distinctive, believable buildings and consistent surfaces. Keep the sky, sunset, lighting character and operator direction. The truck is a customized generic model. The captain is a placeholder likeness. Neither the owner's facial scan nor a recorded voice was supplied.

**Code review findings to reproduce before changing anything.**

| Area | Limit or risk |
|---|---|
| Command view | The green H is exposed immediately. Hostiles are drawn by proximity and line of sight with limited field-of-view logic. There is no true floor switching, fog-of-war memory, synchronized breach system or live chest-device transition. Paths use a small hard-coded navigation graph. Unreachable segments can be skipped with little feedback. |
| Team control | Command mode routes work. Teammates lack autonomous combat, formation discipline and role-specific behavior. The selected operator is manually controlled in FPS and can resume old orders upon returning to command. Death and return-to-map cases need regression tests. |
| Health and AI | Operators start each sortie at 100 health, 40 armor and 24 rounds. Armor gates hits even when its remaining amount is smaller than the hit. The guard AI is primarily a visibility meter and timer. There is no genuine arrest, surrender, panic, medic, wound or campaign persistence system yet. The clinic timer and memorial log do not restrict redeployment. |
| Deployment | All three transport selections use the same south-gate spawn. The aircraft, LTV and drone are base features. The drone supplies a flyable overview at a fixed height. |
| Controls | Touch and pad coverage differ. LT zoom and RT fire are separate from the remap table, which calls RB Fire. An RT reassignment can conflict. Firing is press-based. A controller connected in a slot other than zero may be ignored. Stick drift, controller reconnection, overlays and orientation changes need real device tests. |
| Camera and movement | Dynamic and Tactical currently differ mainly by a 0.83 speed multiplier. Walking, sprint and crouch use 3.55, 6.4 and 1.9 units per second before modifiers. Jump changes eye height. Collision remains horizontal. ADS, night vision, recoil and reload are prototypes. Some state, notably reload timing and tool selection, is shared across operators. |
| Time and UI | Standard pause is available on the map. There is no selectable 10% slowdown. Standard menus suspend simulation. Hardcore keeps running after launch while menus are open. Test controller behavior with a menu over the map. Clock progression is capped during very slow frames. |
| Rendering | Low-end adaptive resolution can soften labels and textures. Idle throttling on severely slow hardware can make standing animations or reflection updates appear delayed. The reflection proxy omits small detail. There can be light leaks, clipping and floating props. Texture and shader startup may vary by iOS GPU. A loading fallback can reveal the scene before every asset resolves. Some loader errors are swallowed. |
| Audio | Web Audio tones and simple stereo panning are present. There is no recorded cast, narration, room acoustics or complete directional sound mix. A pointer gesture currently initializes audio. |
| Testing | Existing tests do not exercise every imported mesh, Safari, controller hardware or actual frame timings. They use simplified stubs and some source extraction. Test on the target device before promising performance. |

## Design record for the next developer

The following sections describe the intended game. Treat the latest explicit corrections as controlling. Proposed numbers and names are starting points for playtests. Unfinished mechanics are listed here so they survive the transfer.

### Concept and development order

BLACKLINE follows a fictional American maritime special-operations team under Navy Captain Generaux, the recurring O-6 commander. The player lives at a functional forward operating base, gathers imperfect intelligence, accepts a brief, selects a team and loadouts, plans, deploys, receives radio updates, extracts, reviews a detailed after-action report and returns to a base that reflects the consequences. Campaign and sandbox are both intended. Establish and optimize single-player first. Multiplayer is a later goal.

Use Door Kickers as a reference for overhead planning, Ready or Not for atmosphere and accountability, Warzone for responsive first-person movement and loadout depth, DMZ for readable suspicion feedback and the tense residential encounters of MW2019 for mood. The art target is grounded high-end realism, with modern AAA material quality and lighting. Design original environments, dialogue, characters, UI artwork and animations. Preserve the shared-world premise. A mission must be completable overhead, entirely in FPS or by freely switching between them.

**Current priority from the owner:** perfect the base first and use it as the quality standard for mission maps. Keep roughly the current scale. Once development resumes, show the owner concrete options at major design decisions. Do not replace working systems or count concept imagery as a playable upgrade. The current request stops at transfer.

### FOB and visual direction

1. Keep a coherent command and administrative district with an office, briefing room, operations/intelligence, an outdoor memorial and a dedicated, marked staff parking lot. Separate travel, living, medical, stores, training, motor pool, logistics and flight-line activity in ways that make sense on foot. Separate noisy aviation traffic from living and medical areas. Only one LTV, one helicopter and one cargo plane are planned for staging. Preserve the functional rear hangar and its service side.
2. Build a new-looking naval campus. Use clear glazing, structural frames, pale concrete, plausible roof spans, visible entrances and clean, functional interiors. Give each building a floor plan, footprint, silhouette, lighting and details suited to its role. Make the backs, sides, roofs and service spaces hold up to a walk-around. Keep texture scale consistent across the base and eventual missions, including furniture, equipment, trim and surfaces viewed up close. Avoid boxy characters and repeating the same room with different signs.
3. Mess hall — large vaulted dining volume with real skylight openings and daylight, visible structure, kitchen, galley line, serving stations, dining, occupied tables and time-dependent menus. Meals, coffee, cards and conversations should feel like part of a working base.
4. Medical — hospitality/reception desk, check-in, waiting, triage, consulting and treatment space, recovery beds, supplies and staffed circulation. Show convalescence and return-to-duty progress.
5. Barracks — sectioned bunk rooms, personal lockers and belongings, showers and washrooms, dayroom, rest and off-duty activities. Beds, photos and possessions should respond to losses. Ideas include a guitar, football, cards, birthdays and leave conversations.
6. Gym — real workout zones, exercise stations, free weights, strength and cardio equipment, clear walkways and exercising teammates. Keep the practice range and its scored drills distinct.
7. Intelligence — analysts standing around a physical map, separate offices, varied workstations, a router/server room, civilian linguists and specialists. Pin photos, reports and people to a physical investigation wall. Reveal new leads and red string between photos as the campaign develops. Have the evidence change the available briefings. Avoid identical rows of monitors.
8. Armory — distinct wall-mounted weapon silhouettes, stores, inspection tables, cases, tools and a technician who moves and works. Connect issue to personal loadouts, saved operator choices and the practice range.
9. Daily life — staff eat, train, socialize, move around, maintain the helicopter and LTV and take shifts. Watch, in-world clocks, lighting, duty status, dialogue and meals use one time source. New activities should have meaningful effects and consequences. Keep the drone overview, direct travel and full walkability.

### Captain, personal details and long-term rewards

The captain's office is fixed by the creator. Its core layout stays recognizable across saves. Campaign events can alter the photographs, awards, records, classified folders and memorial details. The captain may be absent. Keep a duty-desk alternative so progression never depends on his schedule. Use the office for private briefings, mission outcomes, assignments, promotions, commendations, challenge coins, records of fallen operators, special missions and eventual retirement or service history.

Personal touches should be subtle. Include Oklahoma, a Bible, a non-playable digital piano, supplied framed photos and furniture preferences when available, the original six team photo and a motorcycle reference. A future self-portrait and authorized voice for Generaux require owner-provided source material. The current captain's generic appearance is provisional.

The owner's teal 2018 Chevrolet Silverado LTZ Z71 5.3L has a 7-inch lift, 26×14 wheels and 35×13.5R26 tires. Preserve recognizable proportions, paint, stance and wheels. It belongs straight in the reserved staff lot while the captain is present. Never stage it sideways at the office entrance. Dedicated vehicle reference photos would help with an exact model.

Keep grindable mission-specific, career and secret achievements. Examples include designated single-operator wins, stealth, nonlethal completions, no fatalities, all preplanned, FPS-only, original six, time trials, night, hardcore and larger teams. Current awards include Nice Truck, Sooner State and Wrong Office. Further ideas include Original Photograph, reputation, classified assignments, service decorations, promotions and weapon mastery skins such as gold, platinum and diamond.

### Briefing, command, switching and user interface

- The current screenshot in references/briefing-feedback.jpeg captures the chief UI complaint. Replace that layout only when development resumes. Prioritize a large, legible, accurate overhead mission map alongside a compact orders panel. Make objective, staging, team count, difficulty and primary action immediately readable. Keep controls usable in the shallow landscape frame, including phone cutouts and the home indicator. Favor an original professional tactical identity and explicit focus/pressed states. Avoid long tutorial paragraphs in mission selection.
- Unlimited preplanning before launch. Choose the team, per-person loadouts, spawn positions, routes, facing, wait conditions, assignments, door actions and synchronized A/B/C go-codes. Tap to select, drag to route, hold-drag to face, tap waypoints for actions, double-tap an operator to enter FPS, pinch to zoom, two fingers to pan, select floor and pause as allowed. Use walls, windows, lighting and current sight to reveal or conceal contacts, civilians and captives. Do not expose omniscient enemy positions.
- Select any living operator instantly. Keep the same simulation, injuries, ammunition, AI positions and team orders across views. A preferred visual transition pulls back from the overhead map to reveal it as the selected operator's chest-mounted phone, then looks up into first person. Reverse it on return. Aim for roughly 0.65 seconds with an instant combat option. Satellite descent, helmet-camera takeover and a goggle overlay were alternatives. Do not let an effect delay control.
- Tactical time decision D means offer three settings. A freezes time in command, B runs at 10% speed and C runs normally with manual pause. C is the intended default. Hardcore forces real time after launch, no pausing, and the team follows only its preplanned route. Standard should allow pausing at any point.
- Phone-first landscape play with simultaneous touch and Bluetooth Xbox support. Hide virtual controls on controller activity, restore on a touch, avoid jitter from stick noise, offer remapping and preserve settings. The horizontal FOV target is 80–120°. A previous design proposal used 105°. V4 starts at 98°.

### Intended controls and movement

The desired controller layout differs from today's bindings. Retain a familiar shooter layout and the owner's explicit LS choice. Y is free of armor application.

| Xbox input | Intended behavior |
|---|---|
| LS / RS | Move in any direction and look. LS click sprints, double-click tactical sprints. |
| LT / RT | Aim down sights / fire. |
| A | Jump, mantle or pull up as context requires. |
| B | Crouch or slide, hold for prone or dive according to movement. |
| X | Reload or context interaction. |
| Y | Tap to switch weapons, hold for the squad command wheel. |
| LB / RB | Tactical / lethal equipment. |
| D-pad up / down / left / right | Ping / inventory / fire selector / specialist equipment. |
| View / Menu | Tactical overhead / pause or live menu as difficulty allows. |

Keep both movement presets switchable for comparison until the owner has tested both and decided whether to drop one. **Dynamic** aims for about 90% of the fast reference feel, immediate slide cancellation, quick strafing, responsive diving and moderate equipment penalties. **Tactical** aims halfway between fast and deliberate, with more recovery and greater dependence on equipment weight. Neither is tuned to those targets yet. Support 360° sprinting, strafing, slide cancellation, jumping, crawling, diving, prone, crouching, mounting, peeking, opening and kicking doors. Ordinary movement should not burn stamina. Tactical sprint consumes it. A roughly four-second burst and 0.5 m/s boost were exploratory tuning values.

Prioritize high-quality first-person animation with matching third-person state. Vary reloads with occasional imperfect handling. Rare jams are a hardcore possibility. Keep ordinary door opening responsive without a compulsory hand sequence. Distinguish low and high mantles over windows, counters and ledges from a jump, grab and pull-up onto something climbable. Include reviving, dragging and specialist interactions. A human breacher should see the unlock action and progress while a teammate sees the third-person performance. A point man cannot suddenly perform the specialist unlock.

### Squad, injury, equipment and perks

- Default six operators, adjustable to twelve. A larger deployment may lower rewards. Provide two leads for a two-element twelve-person team. Keep the lead behind the point man with FOB comms, encounter updates and command responsibilities. Make everyone customizable.
- Point man has wider command vision, faster movement and innate fast hands. Proposed targets are 135° versus 100° vision, 108% movement, 115% reload and equipment handling speed, and 125% switch speed. Breacher has charges, ram, snake camera and picking kit. Medic restores teammates' health only. Tech has sensors, heartbeat detection, reconnaissance drone and specialist electronics. Support is the sixth role.
- **No mission lockouts.** Losing a specialist or leaving one behind must leave a viable path. Check alternate access, recoverable equipment, reachable objectives and extraction after losses when generating maps. A team without a medic may stabilize or extract casualties without recovering health.
- Initial armor wears down permanently during a sortie. No replating or passive regeneration. Only the medic can restore another operator's health, never their own. Support realistic hit locations, bleeding, incapacitation, rescue, limb effects and lethal damage. Death removes the operator for that mission. Hardcore campaign has permanent death. Difficulty and friendly fire are configurable, with friendly fire on by default at higher settings.
- Loadout goals include assault rifles, SMGs, precision rifles, pistols, launchers, melee, lethals, tacticals, attachments, optics, muzzle devices and progression. Heavy weapons slow handling and movement. Suppressor size, weapon and ammunition affect the sound enemies hear. Suppressors are valuable but do not guarantee silence. Throwing knives are intended as silent lethal equipment.
- Three perk categories were proposed. Preserve original game-specific naming. Treat the following as working names pending final tuning. Do not let a perk override armor or healing rules.

| Slot | Proposed names | Intended themes |
|---|---|---|
| Mobility | Sleightwork, Second Wind, Featherstep, Fluid Motion, Trailblazer, Snap Ready, Momentum, Conditioning | Handling, sprint endurance, reduced gear penalties and transitions. |
| Survivability | Tempered Nerves, Blastguard, Steady Pulse, Dual Arsenal, Resourceful, Pain Threshold, Armorer, Refuse to Fall | Flash/stun resistance, blast resilience, steadiness, carrying options and injury response. |
| Awareness | Sixth Sense, Trace Reader, Low Signature, Soft Sole, Systems Expert, Dark Adaptation, Extra Capacity, Neural Link | Directional warnings, tracking, electronic signature, quieter movement, equipment recognition, low light, capacity and squad information. |

### Encounters, missions, sound and graphics

- Individual awareness states should include relaxed, suspicious, concerned, alerted, engaged, panicked, demoralized and surrendered. Use a readable directional suspicion indicator in FPS. Model vision through windows, darkness, partial cover, sound upstairs/downstairs, commotion and nearby gunfire from either side. An unsuspecting person may leave a weapon on a counter. A hostage guard is likely already armed and vigilant. People can investigate, prepare, retreat, hide, resist, genuinely surrender or rarely fake it based on personality, fear, injuries, isolation and remaining allies.
- Support arrest, restraint and nonlethal outcomes. The after-action report should record arrests, civilian injuries, friendly fire, detection, casualties and shots against anyone surrendering or already surrendered. Captives may be standing, prone, kneeling, tied, hooded or held at gunpoint. Innocents may freeze, flinch, run or panic. Rare changes of intent should arise from context, including a seemingly harmless person taking a dropped weapon. Keep surprises rare, varied and fair.
- Furniture, counters and appliances provide meaningful cover for everyone. Allow broken glass, shots through windows and bouncing flash grenades. Optional breaker boxes change visibility and cause suspicion, investigation or flashlight use. Day/night, interior darkness, streetlights, weapon lights and night vision affect both sides. Light can reveal a player. Weather and rain should affect hearing and presentation where affordable.
- “OmniSound” means listener-relative spatial audio that rotates with the camera. A shot on the left moves to the front as the player turns toward it. Give rooms, floors, doors, footsteps, gear, voices, rain, radio distortion and muffled speech distinct acoustics. Include post-blast ringing with gradual recovery, heartbeat after damage, hostage reactions and varied context-sensitive dialogue. Avoid looping the same lines. No voice pack ships in V4.
- Future mission families include hostage rescue, timed explosives, clearing, live high-value capture, rescuing a downed teammate, intelligence recovery, securing objectives, VIP protection, civilian evacuation, escape and mixed objectives. Vary occupants and captives on every playthrough. Support authored multi-story environments, random layouts, sandbox generation and flight or ground insertion with genuine consequences.
- Proposed environments include Suburban Residence, The Compound, High Rise, Blackwater offshore platform, Dry Dock, Night Shift hospital, Terminal airport, Crossroads neighborhood, Frostline lodge, Embassy, The Freighter and Underground facility. These are ideas. Cedar House is the only shipped mission.
- Preserve the convincing sky, reflections and shadows the owner liked. Reduce exaggerated mirror-like pavement where it clashes with material quality. Prioritize believable scale, well-textured surfaces, contact shadows, light that fits the space, detailed people, clear silhouettes and consistent assets. Aim for stable 30–60 fps on the target iPhone Pro Max in both views. Measure actual frame pacing and thermal behavior before raising costs. Update baked shadows, masks and reflections whenever geometry moves.

## Suggested continuation when authorized

1. Open the unmodified build, check the ZIP, run tests and record an iPhone baseline. Walk the whole base at several times. Compare the supplied screenshots and capture the actual current view.
2. Review the owner's two latest visual choices. Establish one production-quality facility from exterior to interior and a phone-scale briefing, then solicit feedback before spreading the design. Keep V4 recoverable. Connect the work-in-progress modules deliberately in a development copy.
3. Validate the functional paths, NPC jobs, progression and floor plans, including after-hours interactions. Keep doors, collision, map labels, streaming, lighting and interaction radii consistent. Retest the rear elevations and drone view.
4. Finish the FOB as the visual benchmark before expanding mission content, advanced movement, loadouts, campaign AI, sound and multiplayer. Keep a clear distinction between what the player can actually do and what remains a design goal.

## Current build update — Command HQ

This section supersedes the original export notes for HQ only. The playable source is still in `dist/`. Commit `69d8c64` is the pre-rebuild Git baseline. The V4 transfer manifest and saved history have not been regenerated.

- Command remains between Operations and Briefing. Its projecting glass entry leads to separate visitor and watch bays and a central aisle to Captain Generaux. The original desk position, clocks, team portrait, motorcycle print, Bible, archive, piano, coin display, duty schedule, travel target and save key remain. The rear signal-room door, rooftop ladder and upper watch bridge are architectural scenery. They do not open new routes.
- `command.mjs` builds the splayed entrance, chamfered bridge, offset signals tower, air plant, antenna mounts, railings and service landing. The HQ finishes use the existing local texture sets with pale precast aggregate, grain aligned to the trim, and glass sampling the same day and dusk textures as the sky. `station.mjs` joins the interior and roof hardware, `campus.mjs` handles only HQ's part of the arcade, and `weather.mjs` aligns entrance reflections and new ground contact shadows.
- Run `python3 entry-test.py current` from the root with Playwright and Chromium installed. The test serves only dist, uses a disposable profile, sets the camera and clock in memory, and saves seven 1120 × 630 captures in review/command. Entrance and front use 17:34, elevated west side, rear, roof and office use 11:00, and the night approach uses 21:00. The neighboring wings flank the lower side walls.
- Compared those seven views against the baseline. Reworked blown-out entry lighting, overhead glare, roof access and the pipe crossing the rear grille. Chromium checks passed for 63 interaction radii, 44 shared stops, 12 lockers, entrance sweeps, interior screens, the route to the desk and rear service barriers. Grid reachability does not prove moving crowd separation. Physical iPhone frame pacing, Xbox use and owner visual approval remain open.
- Performance sample from an isolated Chromium profile using SwiftShader, 480 × 270, seven synchronized main-camera draws per view after warmup, excluding secondary reflection refresh, simulation and UI. Entrance median rose from 3454 ms to 3841 ms (+11.2%, 329 to 359 draw calls). Front measured 2515 ms to 1817 ms (353 to 370 calls), but the baseline front run overlapped another capture, so no speedup is established. These are software rasterization costs, not iPhone frame rates. Check both graphics modes on device.
- The live drone shows the new roof. The static base directory still shows the previous footprint. A trial survey bake initially hit a null fog error in the capture helper. Restoring fog immediately after rendering in a disposable copy resolved it. The resulting full-campus image also changed pixels outside HQ, so it is excluded from this building-only commit. No pins or travel positions changed.
- node test.cjs passed. python3 verify.py stops at HANDOFF.md because the original export manifest covers this document. Before this update the first mismatch was dist/CREDITS.txt. Keep SHA256SUMS for the original transfer.

## Global lighting pass after 4aa4047

- Daylight now raises sun and hemisphere intensity, neutralizes ground bounce, brightens the existing cloud illumination and increases camera exposure. The gain follows sun height and reaches zero before Golden Hour. A renderer-level highlight curve uses the vendored Three.js r160 custom tone mapping hook. Recheck that hook if upgrading Three.js. The locker preview returns to unit exposure. No geometry, material assets, layouts, light counts or shadow resolutions changed.
- Existing room lights now have wider falloff and the shared overhead light fades at room boundaries. Ambient fill and exposure adapt to interior proximity. The office desk lamp transitions to a more neutral light inside the office.
- Served dist on loopback and reviewed matching 960 × 540 Chromium SwiftShader captures against 4aa4047. After reducing clipping in the first pass, mean screen luma on a 0–255 scale rose from 107.6 to 135.5 at HQ front, 70.3 to 114.1 in the office and 70.0 to 114.5 in Briefing, all at 13:30. The 17:34 spawn PNGs were byte-identical with fixed camera, time, random seed and animation phase. This does not imply every interior is unchanged at sunset.
- Software rendering sample at 384 × 216, five timed moving frames per location after warmup, synchronized by pixel readback. Median milliseconds before to after were HQ 1809 to 1969 (+160), office 1611 to 1537 (−74), Briefing 1317 to 1034 (−283), sunset 1710 to 1689 (−21). Main-view calls and triangles matched for each pair. Small samples varied substantially. These measure render cost including applicable reflections, excluding UI and gameplay. No physical iPhone FPS claim.
- node test.cjs passed. The original transfer verifier still stops at HANDOFF.md, which was already different from the export before this lighting task. The transfer manifest is unchanged.

## Staff Lot and East Campus fixes after 9a4c4d2

- At 13:30, holding the pickup.glb request beyond the boot timeout reproduced floating hubs and trim. The model and fittings now appear together on the captain's existing schedule. While loading, the bay has no vehicle collision, interaction or truck shadows. The pickup loader retries twice after fetch or decode errors and evicts a failed promise. If all attempts fail the bay remains empty until reload.
- Looking south from East Campus reproduced dashed pixels in the sky on both 4aa4047 and 9a4c4d2. The panorama longitude jumps by a full turn there. The shader now wraps texture gradients before mip selection on WebGL 2 and WebGL 1 with shader texture LOD support. Legacy fallback sampling is unchanged.
- Served dist/ and reviewed matched 13:30 Chromium SwiftShader captures. Held and then aborted the first pickup request, confirmed no orphaned parts while pending and a complete teal pickup after retry. Confirmed the south-facing sky seam disappeared. Physical iPhone testing remains open, including the original trigger for the missing model.
- Include the Staff Lot before and after every visual change. AGENTS.md and the default entry-test.py views now include the reserved bay at 13:30 with a pickup body assertion.

## Motor Pool doorway lighting after 809b3df

- The shared campus lamp followed camera proximity. Its 1.6 m fade overlapped both exposure and hemisphere adaptation over 2.45 m. The Motor Pool had no binary threshold switch, but these gains combined within a few steps.
- The nine shared-lamp rooms now fade in from 7 m to 2 m outside their front doors. Side and rear bounds keep the light from jumping between neighboring rooms while bright. Camera exposure and hemisphere adaptation span 3 m outside to 3 m inside. HQ, range and hangar retain their separate lighting behavior. No added lights, shadows, geometry or render passes.
- Served dist/ and captured matching 13:30 views along the east side of the Motor Pool entrance at x=-39.1, eye height 1.66 m, z=28,25,22 inbound and reversed outbound. Lamp intensities at those positions changed from 0, 34.86, 51 to 45.70, 51, 51. A 10 cm sweep from z=35 to 22 and back gave exactly matching values in reverse. Maximum exposure step fell from 0.00734 to 0.00300. Staff Lot images were byte-identical.
- Chromium SwiftShader at 384 × 216, seven moving frames after three warmups with synchronous pixel readback. Median frame time increased from 1266 to 1292 ms (+26 ms, 2.1%). Samples overlapped (1221–1401 and 1110–1449 ms). Both ended at 178 main-view draws and 279948 triangles. This measures station update, lighting, reflection and scene rendering on a software renderer. Physical iPhone frame cost and visual confirmation remain open.
- Reviewed 13 additional frames each way, spaced 25 cm apart across the threshold. No visible lighting snap in either direction. node test.cjs passed. The original transfer verifier still stops at HANDOFF.md.

## Motor Pool follow-up after cfed91e

- The previous doorway check missed the start of the fade. At fixed 13:30, changing the position and radius of the zero-power lamp produced identical pixels at 7 m. The shadow grid shifted 9 m at 6.5 m outside, but isolating that shift at a fixed pose changed average interior RGB by only 0.002 levels. The lamp, exposure and rendered floor showed no fixed-distance discontinuity on the regular 10 cm sequence.
- Movement advances before canDraw checks the GPU fence. With eight simulated busy responses at walking speed, nine movement ticks advanced 1.001 m before the next draw. Replaying a 1 m gap over 282 ms changed the same floor patch from 80.56 to 95.33 in one frame. This reproduces a skipped-frame mechanism. No phone telemetry was available to attribute the owner's observation conclusively.
- Sample room lighting and adaptation together once per submitted frame. Follow motion up to 20 cm directly, otherwise advance by the larger of 20 cm or 20% of the outstanding gap. Let outstanding updates finish while idle. Reset on mission changes and cuts over 4 m. Movement, geometry culling, shadow maps and the 7 m to 2 m light fade remain unchanged. Lighting can briefly lag during fast movement or sustained low FPS.
- No additional light, shader or draw pass. The isolated sampler took about 14 ns per call in a local Node microbenchmark. Extra frames can be submitted while the low-FPS idle throttle waits for lighting to settle. Physical iPhone cost and confirmation remain open.
- Reprojected one deck patch in 480 × 270 Chromium SwiftShader frames on both sides of each boundary, entering and backing out. All 68 steady 10 cm readings matched cfed91e to two decimals. After the simulated gap, the largest frame change at the fade start fell from 14.77 levels to 5.29 entering and 5.09 backing out. Doorway maximum was 0.56 with a gap and 0.24 steady. Staff Lot PNGs matched exactly. The original transfer verifier still flags HANDOFF.md. Node gameplay checks passed.

## Motor Pool lighting input audit after 6fe53a9

- Recorded submitted frames in both directions before editing. At 7 m outside, roomLamp.position was (0,0,0) and distance 10. On first entry at 6.825 m these became (-42,3.45,19) and 16, with power 0.183052. On exit the lamp stayed parked. At 6.5 m sun.target.position.z jumped between 36 and 27 on both crossings. A distant campus flare at (-23,3.85,-14.84) switched visibility at about 5.3 m with opacity 0.355. No jump in room intensity, exposure, hemisphere intensity, apron or Motor Pool visibility at those boundaries. These switches were real but the trace does not establish which, if any, caused the physical iPhone symptom.
- Prepare the room light while dark. Reassign shared lights only between zero-output frames. Keep the 7 to 2 m power curve and 6 m camera adaptation unchanged. The shadow target now follows the camera with a world-aligned shadow texel grid at the existing timed refresh cadence. Flare opacity reaches zero before culling. No new lights or rendering passes.
- light-limits.mjs replaces the positional catch-up with per-second output limits. Each submitted frame spends at most 50 ms, including after stalls or teleports. Shared lamp intensity 60/s, hangar/plaza glint 512/s, dark relocation 300 m/s, range 60 m/s, decay 4/s and linear RGB vector length 4/s. Flare opacity 5/s and sun shadow anchor 120 m/s. Adaptation and office weights 1.5/s limit the proximity component of exposure to 0.18/s, hemisphere intensity to 4.05/s (1.2/s at midday), desk range to 6 m/s, decay to 0.915/s and linear RGB to 0.879/s. Time-of-day changes are separate. Fast travel can take several frames to settle, especially when leaving the high-power hangar lamp.
- node lighting-test.mjs exercises dark handoffs and elapsed-time limits. In an isolated Node microbenchmark, updating two shared lights, one shadow anchor and 62 opacity limits took about 1.75 microseconds per iteration. This is not a whole-frame or device measurement.
- Verified at 13:30 in Chromium SwiftShader with 50 ms simulation steps (20 FPS cadence, not real-time GPU throughput), 3.5 m/s, 54 frames each way per build, including 7 m and the doorway. Same floor patch at x -42.52 to -41.48 and z 18 to 21. Maximum single-frame change was 5.481/255 in each direction between 5.25 and 5.075 m. All floor readings matched the baseline to three decimals. The shadow anchor no longer steps and the shared lamp stays parked throughout. Reviewed Staff Lot and crossing screenshots. A separate 720-update stress test with teleports and stalls up to 2.5 seconds stayed within caps. The iPhone pop remains unconfirmed. node test.cjs and node lighting-test.mjs passed. python3 verify.py still reports the original HANDOFF.md manifest mismatch.

### Persistent campus lighting, placed detail and spawn gate (after 646a473)

- The room slot, front-door gain, office adaptation, travelling shadow anchor and proximity switches for the hangar, firing lanes and flares are retired. Each room and lane has a permanent light. The office lamp stays at its indoor settings. Standard surfaces get their indoor bounce and exposure gain by world position. The sun uses a fixed campus-wide 176 m shadow projection at 2048², which trades local shadow resolution for stable placement. The existing limiter module and its tests remain. Only time-driven glint and flares still need their live rate caps. No player-distance lighting target remains.
- Removed distance gates on rooms, placed detail, actor kits, on-duty characters and parked vehicles. Normal frustum tests, duty schedules and mission visibility still apply. The GLB vehicle and its contact shadows share a parent, and actor contacts wait for the rig. The boot screen holds through loader completion, placement promises, offscreen mesh warm-up, a complete spawn draw including shadows, GPU readback and the next animation frame. Failed loads offer a retry. There is no timed reveal.
- Compared against 646a473 at 17:34. SHA-256 of the serialized day, dusk, daylight, sun direction, haze, sun and hemisphere power and colors, exposure and fog density matched on both builds at 29a634b55b50e15f532a7ddcaab45d00bae322fbd10b52d2f6a8d5bdef719c42. The isolated 960×540 sky PNG at t=18 s also matched at 0d9a2f383d2caf2994b7bd5c67344258b8e718e554b63e9a793ca4d795d4d63e. The complete spawn image changes with visible objects, room lighting and shadows.
- At 13:30 the Motor Pool diagnostic tracked x −42.52…−41.48, z 18…21 on the floor, 14,400 projected samples per frame. The south perimeter wall blocks normal travel beyond 29 m. The camera followed an elevated angled line with distance measured normal to the entrance, adjusting zoom for sample coverage. Full scene with time and shadows held constant, 401 samples at 50 ms simulation steps, 60 m to threshold and back in 0.30 m increments. Peak absolute luminance change 0.07582/255 each way between 0.60 and 0.30 m. Actual SwiftShader throughput was about 4 fps for this narrow view.
- Cold Chromium profile at 640×360, 220 resource entries. The gate marked spawn at 45.710 s. CDP captured the opaque preparation screen then the populated plaza 22 ms after the mark. No casterless shadows were visible. The next presented frame was 9.43 s later under CPU rendering. The first three seconds therefore show a held world frame. The console also reported an HTTP 404 without a URL in this capture. Instrumented page runs recorded no failed game asset requests.
- Locked 640×360 camera 40 m outside the Motor Pool entrance plane, player 2 → 200 → 2 m outside. All three rendered PNGs hashed to fc4ff83167690e8b0a352a59cbc9fa16d62a9a46de4c03d51c0acc9b06bf66a8 with fresh shadows.
- Combined frame cost on Chromium SwiftShader, 13:30, 384×216, three warmups then median of five GPU-synchronized draws. Staff Lot 1053 → 2083 ms (+1030), 111 → 351 calls. Command entrance 2970 → 5578 ms (+2608), 361 → 773 calls. This is a major performance risk. Check memory, startup and frame pacing on physical iPhone before sign-off. No phone performance inference from software rasterization.
- Separate real-time run used the actual floor mesh, all scene lights and the full scene's cached shadow map, drawing only the receiver. 401 frames over 19.9995 s, 20.00 Hz. Every reading agreed with the full-scene sweep to < 0.000001/255, including the same 0.07582/255 maximum each way. This verifies the receiver at 20 Hz. Full-scene 20 fps and an unobstructed 60 m eye-level route were unavailable here.
- Reviewed HQ entrance, exterior glass, doorway and close shots, both shelving units and desk accessories, plus Staff Lot pickup body, wheels and contact shadow. Visible scene graph at camera z 2, 40, 100 and 200 had 1048 meshes including the same four bookshelf and two desk lamp groups. node test.cjs, node lighting-test.mjs and node loading-test.mjs passed. python3 verify.py stops at the known HANDOFF.md mismatch. Ready for owner device check. Physical iPhone confirmation remains outstanding.

### Daylight exposure balance on the owner-checked 597d63a baseline

- Only dist/weather.mjs changed in the game. The shared surface shader covers all nine campus buildings, HQ and the hangar. The old added indoor irradiance multiplier fell from 2.7 to 0.8 as daylight increased. The lighting lacked a directional term for the openings. The Chromium baseline showed a dark rear work area and near-white office wall but did not reproduce the owner's black Motor Pool.
- Added daytime room bounce and skylight weighted by surface normal, lateral location and depth from the +Z opening. The daylight component reaches the high bay ceiling. A local luminance curve opens shaded detail and compresses bright surfaces with mild chroma reduction before the existing exterior tone curve. The daylight weight is zero at 17:34. No camera-distance controls, extra passes, light moves, geometry, materials or gameplay changes. The limiter module is byte-identical to 646a473. Loading, activity and prop visibility paths are untouched.
- Matched 768×432 Chromium SwiftShader shots at 13:51. Mean display luma on a 0–255 scale in fixed interior rectangles, before → after. Motor Pool work area through bay 85.75 → 105.71, inside 76.43 → 97.40. Briefing room through plaza glass 96.50 → 113.06, through open entrance 98.31 → 118.06, inside left acoustic wall 60.88 → 82.80, seats and tables 110.03 → 136.10. Captain's rear wall 76.71 → 100.63, desktop 178.19 → 186.26, white wall 241.70 → 218.44. HQ entrance interior 97.57 → 127.00, shelf through glass 106.09 → 126.21. Reviewed close and distant shelving and desk, Staff Lot pickup, wheels and contact shadow. Pickup control region 98.86 → 99.12.
- SwiftShader timing at 384×216, two warmups and three GPU-synchronized frames per spot. Staff Lot median 2421 → 2019 ms (−16.6%), 351 calls / 459905 triangles both. HQ entrance 5388 → 5490 ms (+1.9%), 773 calls / 1039208 triangles both. No increase over 10%. Timings include CPU and software GPU variability. Counts are the final camera draw. No claim of a device speedup.
- Matched Golden Hour at 17:34. Separate real-time boot timestamps gave different moving flag and character shadows, so both builds were recaptured with the same animation seed, boot frame at 17 s, fresh shadow render and capture at 18 s. Both full 768×432 PNG files are byte-identical, SHA-256 9acf4baaa57d6eafda5e67b94727fe652a03c67296ce923481efb9ea81e4f1e4. The preset parameter hash also matched at 29a634b55b50e15f532a7ddcaab45d00bae322fbd10b52d2f6a8d5bdef719c42.
- Motor Pool 13:51, 413 full scene samples, 60 m outside → 1.8 m inside → 60 m outside. The same x −42.52…−41.48, z 18…21 floor patch was sampled at 14,400 world points per frame. Maximum adjacent change was 0.14033/255 both ways, between 1.2 and 1.5 m inside. A diagnostic camera rose over the perimeter wall and tracked the floor at variable zoom, returning to standing height at the entrance. Simulation steps were 50 ms and 0.30 m. SwiftShader averaged 709 ms/sample while other tests ran. Clock, actor poses and sun shadows held fixed, wet reflections off. This tests spatial continuity, not real-time iPhone frame pacing.
- Cold 640×360 capture marked spawn at 46.807 s. Opaque preparation screen followed by the populated plaza at +55 ms. No shadow-only frame was visible. The first world frame was held for 9.18 s by software rendering. The browser console logged one unidentified HTTP 404. No traced page asset requests failed. node test.cjs, node lighting-test.mjs and node loading-test.mjs exited 0. python3 verify.py exited 1 at the known HANDOFF.md mismatch. Ready for the owner's device check. Physical iPhone brightness and performance remain unverified.

### Campus materials after the owner-checked 48d6d61 exposure pass

- Owner workflow clarification: a new BLACKLINE pass request means the owner has checked the preceding build on iPhone unless they say otherwise. This materials build still needs its own device review.
- Source changes cover finish selection and UVs in station.mjs, HQ finish and slab mapping in command.mjs, the ground material inside weather.mjs, and the new finishes.mjs. The six pairs in dist/finishes are original local assets. Optional offline regeneration uses python3 bake-finishes.py with NumPy, SciPy and Pillow. No runtime dependencies added.
- Poured concrete uses 2.56 m repeats with pinholes, formwork marks on vertical faces and larger-scale variation. It covers the HQ piers, walls, slabs and returns, campus smooth concrete (administration, training, galley, Motor Pool, memorial and arcade), parking stops, planter seat walls, perimeter panels and caps, waterfront edges, dark concrete plinths, office rear panel, range and service decks. The painted yellow finish keeps its own original map.
- Rift oak uses 160 mm strips with the grain along the long dimension of box faces. It covers screens, acoustic battens, counters, desks, shelving, canopy soffit, clinic, galley, training and quarters veneer. The former old floor material on office flooring and pallet timber gets staggered 2 m cuts. Wall tiles in the galley and barracks wet-room walls and floor now have a 300 × 100 mm module. Motor Pool and hangar cladding and roofing use 150 mm folded ribs. Shared steel slats, framing, rails, supports and rod stock use a 720 mm rolled finish.
- The ground retains its original paint and occlusion masks. The road grid is removed, asphalt uses 2.8 m aggregate with nonmetallic roughness 0.96, and the plaza has staggered 1.65 × 1.2 m slabs. Less of the wet-mode reflection appears between puddles. Shared ground and facade finishes change the 17:34 image. The lighting preset serialized SHA-256 stayed 29a634b55b50e15f532a7ddcaab45d00bae322fbd10b52d2f6a8d5bdef719c42 and the isolated sky PNG stayed 0d9a2f383d2caf2994b7bd5c67344258b8e718e554b63e9a793ca4d795d4d63e. Weather code outside the ground material matches 48d6d61 byte for byte. Rate limit source matches 646a473. Loading, persistent props and game logic are unchanged.
- Tracked live WebGL texture storage at both benchmarks was 631.32 → 637.65 MiB (422 → 418 texture objects). Peak sampled across both capture circuits was 632.03 → 638.36 MiB. Counts include mipmaps, shadow and reflection textures, exclude renderbuffers, CPU copies and driver overhead. The extra 6.33 MiB is about 1%. These figures are estimates on Chromium SwiftShader and do not establish physical phone memory consumption.
- Matched 13:30 dry-apron Chromium benchmarks, 384×216, two warmups then median of three synchronized frames. Staff Lot 2092 → 1801 ms, 351 calls and 459905 triangles on both runs. HQ entrance 5460 → 4785 ms, 773 calls and 1039208 triangles on both. No measured slowdown above 10%. The runtime restarted between the baseline and final timed captures, so treat the timing difference as noisy, not a device speedup.
- Owner review set covers 35 matched pairs at 768×432 with 15 representative surface/location groups at close and approximately 20 m, plus Staff Lot, HQ entrance, office, briefing and Golden Hour context. Elevated inspection cameras were needed for the Staff Lot distance view and roof. Distant interior views retain glazing, occupants and obstructions. The same finishes repeat across campus, so the pairs cover finish types rather than every individual object. The pickup, flag and gameplay were left alone. node test.cjs, node lighting-test.mjs and node loading-test.mjs passed. python3 verify.py still stops at the known HANDOFF.md mismatch. Ready for owner device review. iPhone appearance, memory and performance remain unverified.


## Campaign phase 1 — reported ready, awaiting device check

Dry daylight asphalt. Default wet=1 had composited a planar mirror after roughness (.96), up to .291 before masks. Prior Dry Apron screenshots bypassed it. wet now falls to 0 by daylight=.65 everywhere on the shared ground and the mirror pass sleeps. Low sun and Dry Apron preference preserved. Captures p0/p1 lot, entrance, Armory-facing lotNPC (resident staged identically), feet, elevated 20 m far, sunset. Full 17:34 spawn PNG identical a9c8c17fad1bad21c4137e0fda589f92c84e9d057add2cdd467b148bf2214fb1. Check default apron on iPhone.

Chromium SwiftShader, 384×216, median of three synchronized frames following two warmups. Phase, spot, ms, main draws, triangles, estimated live texture MiB including render targets. p0 is 86f3da4 default apron. These are software comparisons only.

```
p0 lot 2173 351 459905 638.36
p0 entrance 5506 773 1039208 637.65
p1 lot 1874 351 459905 638.36
p1 entrance 5181 773 1039208 637.65
```

Node test.cjs, lighting-test.mjs and loading-test.mjs passed. verify.py stops at HANDOFF.md in the original transfer manifest. Leave that manifest and blackline1 alone.


## Campaign phase 2 — reported ready, awaiting device check

HQ flag: reverse U so the 50-star canton is at the hoist and the reverse shows the same cloth. Gust and free-edge waves, stitched hem. New original 5.61 × 2.02 × 1.90 m blue crew cab (excluding mirrors), 3.40 m wheelbase, .76 m tyres. Regenerate with node bake-pickup.mjs. Five finishes in one self-contained field/pickup.glb (26,630 triangles). Removed separate chrome fittings. Same placement, collision, captain schedule, retry delays (750 / 2500 ms) and one reveal. Updated inspection wording and entry-test check. Views p1/p2 flag, reverse, east, west, close, side, rear, far, lot, entrance, sunset. Cold boot with camera pointed at truck and clock set to midday: gate mark 33.56 s in software, first visible CDP frame p2-cold19. Inspect tint, stock proportions, contact, hoist on hardware. Scene pixels may change from the moving flag, lighting unchanged.

Chromium SwiftShader, 384×216, median of three synchronized frames following two warmups. Phase, spot, ms, main draws, triangles, estimated live texture MiB including render targets. p0 is 86f3da4 default apron. These are software comparisons only.

```
p1 lot 1874 351 459905 638.36
p1 entrance 5181 773 1039208 637.65
p2 lot 1985 352 466979 629.7
p2 entrance 4580 773 1039208 628.98
```

Node test.cjs, lighting-test.mjs and loading-test.mjs passed. verify.py stops at HANDOFF.md in the original transfer manifest. Leave that manifest and blackline1 alone.


## Campaign phase 3 — reported ready, awaiting device check

The rifle lane uses a local cut and baffles extending through the north perimeter. Moving steel radii .596 m at 50/75/100/75/50 m, travel ±.79 m, tip 190 ms, recovery complete in 1.9 s. Scoring uses the displayed carriage coordinates, one hit per shot, five distinct plates in ten shots. Three decaying partials (1140, 2098, 3282 Hz), line RESET, automatic shooter reset. One HUD area writer, crosshair gated by weapon, play and UI state. NPCs use foot anchors, angular stepping, bounded turns, idle sightline checks and bind-space textile/skin shading. Check pivots, clipping, duplicate faces, aim and HUD on hardware. First preflight exposed a module naming collision, resolved by isolating footing.mjs and restoring the original player motion.mjs. campaign-test.mjs also passed.

BLOCKED: no realistic recorded cast available. No runtime TTS or legacy synthetic MP3 fallback. dist/recordings.mjs lists 20 lines, twelve named voices plus stable resident and airfield slots. Put local MP3s at voices/<speaker>/<exchange>-<reply>.mp3 and register takes in recorded. Settings disclose caption-only playback while empty. Shots include p3 firing, range (zoom), downrange, staged talk and plaza gait. Camera-only QA staging is outside the shipped game.

Chromium SwiftShader, 384×216, median of three synchronized frames following two warmups. Phase, spot, ms, main draws, triangles, estimated live texture MiB including render targets. p0 is 86f3da4 default apron. These are software comparisons only.

```
p2 lot 1985 352 466979 629.7
p2 entrance 4580 773 1039208 628.98
p3 lot 1845 367 468235 630.42
p3 entrance 4599 799 1017980 629.71
```

Node test.cjs, lighting-test.mjs and loading-test.mjs passed. verify.py stops at HANDOFF.md in the original transfer manifest. Leave that manifest and blackline1 alone.


## Campaign phase 4 — reported ready, awaiting device check

World-space road wear, ten-centimetre stripes in the shared ground shader, dirty threshold and mat, chipped returns, wheel-stop shoulders and localized wall-base staining. The bay uses a seeded 1024 × 640 service map for tyre tracks and oil. Reduced stencil damage, fitted lettering, 8× anisotropy. New reference.mjs packs individual spines in one 1024² atlas and draws the watch bill. Desk also has messages and a pen, reduced book scale and compressed seat cushion. Briefing room adds a framed projection surface, wall speakers, rounded chairs and annotated pads. No change to exposure, lamp settings or wall paint.

Measured 75 imported placements, including bananas .699 to .250 m long, camera 1.162 to .439 m deep, shelf height 4.233 to 2.263 m. Adjusted apple, serving portions, extinguisher, boots, football, microscope, laptop, hangar chest and tyre stacking. Spot checks cannot certify every sign or procedural prop. Captures p4 bay, bayfloor, threshold, corners, markings, fruit, scale (galley worker staged for scale), office, desk, watch, spines, brief, screen, rows, sunset and both benchmarks. Collision and HQ grid/lot tests passed. Extra browser smoke run timed out at initial readiness under concurrent capture. Repeat in QA.

Chromium SwiftShader, 384×216, median of three synchronized frames following two warmups. Phase, spot, ms, main draws, triangles, estimated live texture MiB including render targets. p0 is 86f3da4 default apron. These are software comparisons only.

```
p3 lot 1845 367 468235 630.42
p3 entrance 4599 799 1017980 629.71
p4 lot 1731 366 473047 635.92
p4 entrance 4606 803 1027824 635.21
```

Node test.cjs, lighting-test.mjs and loading-test.mjs passed. verify.py stops at HANDOFF.md in the original transfer manifest. Leave that manifest and blackline1 alone.


## Campaign phase 5 — reported ready, awaiting device check

QA only, same dist as phase 4. See CAMPAIGN-QA.md for all five phases, limits, hashes and owner checks. Captures p5 lot, entrance, pool, bay, front, flag, office, brief, sunset, firing, street and fresh boot. Gate held to 46.75 s. First visible recorded world frame p5-cold21 followed the covered frame, with only one visible frame in the first three seconds on this renderer. The only missing resource identified was favicon.ico. Collision, HQ grid and campaign tests passed. The optional browser run timed out at startup, then passed all assertions in isolation with longer waits and a spawn check. Five moving plates scored in five scripted shots.

HQ repeated 12.7% slower in the short QA run with unchanged files, counts and image hash. No game changes in this phase.
Nine-frame follow-up after two warmups with the same 1 cm/frame camera motion measured lot 1749 ms (+1.0% vs phase 4, -19.5% vs baseline), entrance 4498 ms (-2.3% vs phase 4, -18.3% vs baseline).

Chromium SwiftShader, 384×216, median of three synchronized frames following two warmups. Phase, spot, ms, main draws, triangles, estimated live texture MiB including render targets. p0 is 86f3da4 default apron. These are software comparisons only.

```
p4 lot 1731 366 473047 635.92
p4 entrance 4606 803 1027824 635.21
p5 lot 1773 366 473047 635.92
p5 entrance 5192 803 1027824 635.21
```

Node test.cjs, lighting-test.mjs and loading-test.mjs passed. verify.py stops at HANDOFF.md in the original transfer manifest. Leave that manifest and blackline1 alone.

## Fit skinned footwear across the FOB roster — reported ready, awaiting device check

The treadmill capture showed smooth tan feet. Fit a separate upper, laces, welt and outsole to both feet in the cached skinned draw for nine models. Checked 24 model and kit combinations at 2 m in isolated Chromium captures. Gait and save data unchanged.

## Render backed campus signs as opaque single prints — reported ready, awaiting device check

114 canvas-text meshes inspected. No identical labels within 1 m. Barracks has one plane and one print at (43,2.34,-10.86). No doubling reproduced in Chromium at either angle. Removed blending and destination-out scratches on 68 backed boards, enabled depth writes, changed opacity .98 to 1 and anisotropy 8 to 1 to avoid multi-tap ghosting. Loose lettering stays transparent. Device cause unconfirmed.

## Stabilize HUD across shared district edges — reported ready, awaiting device check

HUD previously displayed every raw zone transition immediately. Require 1500 ms continuous residence or 3 m penetration past the shared edge. No change to gameplay zone queries. node zone-test.mjs passed for 326 edge segments in both directions across 29 neighboring zone pairs including parallel motion at Staff Lot.

## Cut and weather exterior HQ fins independently — reported ready, awaiting device check

Only exterior HQ and admin-wing fins. Shared rift colour and normal maps, cut across .58 × 2.74 m instead of 1.28 × 3.2 m, roughness .57 to .66, normal strength .38 to .76. Split boards with 4 mm staggered gaps and 3 mm eased edges. Rechecked close, wing and 20 m after correcting correlated joint heights. No change to interior oak.

## Replace denim training lane with pressed rubber — reported ready, awaiting device check

One denim strip became eight full-width speckled EPDM sections in the same footprint with 3 mm recessed edge lips. Roughness .86 to .96, metalness .025 to 0, environment intensity .26 to .18. One generated 1024² sheet, 18,800 flecks. Checked foot and standing views after reducing the first sample’s brightness.

## Place traffic wear at lanes, thresholds and vehicle approaches — reported ready, awaiting device check

One 1024² overlay atlas, one shared draw. Includes shoe scuffs and dull patches at Barracks and Mess Hall, doorway and plinth grime, path edges to Staff Lot, tire turns and service drips at parking, apron and lift. Checked revised lane, door, route, lot, lift and apron captures after feathering the tire marks and aligning the approach. Underlying ground and floor material values unchanged.

## Finish stock pickup paint, lenses and tire sidewalls — reported ready, awaiting device check

Keep GLB b6793defd3f10e0380ff26f4e6c253fb449dcbcc7dd62118a5d15806fe804359. Five original primitives, same loading and placement. Blue base roughness .29 and metalness .41 retained. Clearcoat 0 to .31 with .24 roughness. Panel multipliers .91–1.04 with local dust. Reflector and lens response at .16 roughness replaces flat .39 alloy and .14 glass regions on lamps. Tire grooves and molded band with local roughness reduction .14. Compared front quarter, side, lamp and Staff Lot.

Correction QA against 81d9476, 384×216 Chromium SwiftShader, two warmup and nine measured synchronized frames. Separate runs lot 1900 to 2455 ms (+29.21%, over limit), HQ 5608 to 5642 ms (+.61%). For the release comparison, alternated builds frame by frame in one browser, reversing order per pair. Lot 1787 to 1816 ms (+1.62%), HQ 4774 to 5033 ms (+5.43%). Lot 365 to 365 calls and 473045 to 488753 triangles, HQ 803 to 840 and 1027824 to 1076672. Peak tracked textures 635.92 to 646.59 MiB. Golden Hour preset SHA256 29a634b55b50e15f532a7ddcaab45d00bae322fbd10b52d2f6a8d5bdef719c42 both, sky 0d9a2f383d2caf2994b7bd5c67344258b8e718e554b63e9a793ca4d795d4d63e both. Full scene changes with surfaces. Evidence only for office, desk, briefing, fruit and moving range. Scored 100 m plate, angle −.805 rad at +95 ms, back upright at +2 s. Physical iPhone review still required, especially lettering and frame cost.

## Corrections pass after bf4d639 (Dec 21, 2026 walk-around)

The owner walked the build and filed 29 corrections; the FOB is rated
2/10 (too small, too bare, wrong NPC types, inconsistent texture
quality, no building variation). Quick strikes landed this pass; the
structural rebuild program is scoped in
~/workspace/proactivity/blackline-fob-rebuild-plan-2026-12-21.md and
is the priority campaign ahead of wiring generated missions in.

- Office: the digital piano and the flat OKLAHOMA wall sign are gone
  (the framed Route 66 motorcycle print still carries Oklahoma, so
  Sooner State remains earnable). A colors/honors wall (guidon,
  plaques) and a chart table stand in their place.
- Paths are clear: plaza planters moved to the arcade line and
  building faces, the two south-road lamps moved to the verge, the
  Air Operations sign moved out of the road. Floating perimeter
  rock props removed. First grass treatment: lawn panels on the
  memorial ground and along the living quarters.
- Denim is off every non-clothing surface in the playable tree
  (crates, rack boxes, armory case foam, office archive material);
  it remains only as uniform fabric in game.mjs material routing.
- asset() flattens all field GLBs to roughness .94 / metalness .05;
  the cargo plane and the forklift now override that in airfield
  place() with worked-metal finishes. A per-model finish pass over
  the remaining props is part of the rebuild plan.
- South Gate sandbags are individual staggered sacks now; the
  one-piece fort GLB placements are removed.
- Range: rack posts run behind the discs and overlap them (the
  faces floated), and connected static plates stand at 10 m and
  25 m in each lane.
- Room point lights are contained (radius 8.5/11.5 m, decay 1.6,
  intensity raised to compensate): unshadowed, they previously
  shone through walls onto exterior trim at Signals, Motor Pool
  and Briefing. Sun, exposure and Golden Hour untouched. The seven
  floodlight fixtures gained soft ground light pools.
- The CAPT / GENERAUX sign is a raised dark plaque on the panel,
  letters on its face.
- All node suites pass after every commit; verify.py still stops
  at the pre-existing HANDOFF.md manifest mismatch. Screenshot
  capture was unavailable on the driver VM (no Playwright), so
  every visual change above is listed for the owner's iPhone
  device check in the shift log.

## Medical rebuild (Dec 21, 2026, FOB rebuild 1 of 6)

Medical is rebuilt as the template for the rebuild program: a new
module, dist/medical.mjs, replaces the 13 x 12 clinic that shared
quarters.mjs with Barracks (quarters.mjs is berthing only now).

- Scale: 20 x 14 m over two stories at the same campus position.
  Glazed south face, entrance canopy and posts, medical cross on the
  accent band. A double-height atrium over reception and waiting
  opens to an upper gallery; the upper floor (recovery ward,
  cardiology and neurology consult rooms, radiology and laboratory
  offices, stair tower) is built, dressed, staffed and lit with its
  own contained point light. It is not walkable: no floor-height
  movement or collision system exists yet, same as every upper
  floor in the game. That engine work is the honest remaining item
  before any second story can be entered.
- Ground floor program: reception desk with the live status board
  (same injury/recovery logic, same hub spots: CHECK IN, RECOVERY,
  TRIAGE, CONSULT all land in their rooms), waiting rows with a
  wheelchair and department directory, nurses' station with
  screens, laptop, charts and printer, two curtained triage bays,
  treatment and consult rooms, a pharmacy behind a hatch counter,
  a two-stall bathroom (standing rule), a staff break room, and
  the recovery bay with the two system beds.
- People: no flight kits inside. The aircrew figures airfield.mjs
  parked at reception and triage are now a seated receptionist and
  a triage nurse in teal scrubs; the module places a doctor in a
  white coat, nurses, a corpsman in plain uniform (new crew.mjs
  userData.plain kit option and userData.dye civilian recolor) and
  a waiting patient, plus three staff upstairs. Roaming life.mjs
  clinic stops moved outside the entrance and out of the general
  destination pool.
- Finish: terrazzo floors, oak and teal accents, crash rails and
  kick plates at touch points, gurney and supply cart in the east
  hall. No denim on non-clothing surfaces; room light radii follow
  the shift 6 containment; global lighting untouched.
- The layout dataset (dist/layout.mjs) matches the new building:
  20 x 14 rect, door on the new south face, floor 1 with the
  medical-upper room, a stair door, re-transcribed furniture. POST
  gate passes.
- All node suites pass after every commit; verify.py still stops
  at the pre-existing HANDOFF.md manifest mismatch. No screenshot
  tooling on the driver VM (no Playwright): visual verdict is the
  owner's iPhone check, listed in the shift 7 log.

## Lockers and Armory rebuild (Dec 21, 2026, FOB rebuild 2 of 6)

Lockers and Armory are rebuilt in place in training.mjs (with
armory5.mjs for the weapon wall), following the Medical template.

- Scale: both buildings deepen from 12 x 12 to 12 x 16 m (rear
  z=-36, faces stay at z=-20). Lockers shifts to centre x=41, which
  opens a 2 m gap to the Armory's east wall for the range link.
  Lockers ceiling rises to 4.4 m with a gym-style clerestory band
  on both sides and the face. Hub spots, survey pin, life stops,
  travel district and the layout dataset moved with the footprints.
- Lockers: the twelve cages get expanded-metal mesh fronts over a
  kick plate, and each cage's gear group is dressed differently
  (fold stack height, helmet, floor duffel, vest patch, name-board
  tape, photo cards), so a loss still empties exactly that cage.
  The rear is a bathroom/shower annex behind a partition (two
  shower stalls, two sinks with mirrors, WC stall, whitetile
  floor); the duty roster whiteboard, PERSONAL EQUIPMENT and KIT
  PREVIEW signs sit on the partition face. Central benches, coffee
  point, kit bags at working angles.
- Armory: the weapon wall and bench follow the new rear wall. The
  wall grid is grouped by class (precision, assault rifles, SMGs,
  pistols, launcher over shotgun and precision), designated long
  guns wear suppressors, and a launcher model (tube, back-blast
  cone, grip, sight box) joins the five weapon styles. The bench
  gains a vise gripping a barrel, parts bins, a loose suppressor,
  magazine boxes and a cleaning rod. Storage racks gain a fourth
  row. The pilot figure is out: the Armorer is a plain-uniform
  staffer working the wall (patrol route kept), plus a bench
  gunsmith in a working pose.
- Range connection: a 1.2 m door in the Armory's east wall near
  the front (opened leaf flat on the inner wall), a roofed
  crossing over the gap, and a covered walkway along the training
  row face (posts, light strip, ARMORY > RANGE fascia sign)
  landing on a cement pad behind the firing line at the range
  deck's north-west corner.
- The layout dataset matches: 12 x 16 rects, doors on the new
  faces, the range door on the east wall, and transcribed armory
  and lockers furniture. POST gate passes.
- Deploy note: the Pages run for the Medical HEAD (9418b2c)
  failed, leaving the live site on the shift 6 build; an empty
  redeploy commit (2cc79e3) restored it, verified by Actions API
  conclusion success and medical.mjs returning 200. Shift-end
  deploys now verify the same way.
- All node suites pass after every commit; verify.py still stops
  at the pre-existing HANDOFF.md manifest mismatch. Visual
  verdict is the owner's iPhone check, listed in the shift 8 log.

## Operations and Barracks rebuild (Dec 21, 2026, FOB rebuild 3 of 6)

Operations and Barracks are rebuilt, plus two wiring repairs the
rebuild exposed. Deploy verification for this shift is recorded
in the shift 9 log (Actions API conclusion plus a 200 check on a
changed file), per the shift 8 deploy rule.

- Repairs first. (1) Shift 7 routed Medical to medical.mjs and
  called med.shell() but never med.interior(room): the rebuilt
  hospital rendered as an empty shell, which is why the owner
  reported "Medical did not change". campus.mjs now registers the
  interior and its update like every other dedicated module.
  (2) crew member() takes (parent,id,x,z,yaw) and has no height
  parameter; shift 7's upstairs() helper passed FY as the z
  argument, so Medical's three upstairs staff stood at ground
  level on the apron south of the hospital, and the recovery
  patient call passed the bed height as z. Both now place at the
  real x/z and set the height explicitly.
- Operations (new dist/operations.mjs; admin.mjs keeps Briefing
  only): 11.7 x 11 becomes 16 x 12 m over two stories, centre
  (-14.35,-4.4), face stays at z=1.6. Ground floor: plotting table
  with the live chart under a double-height well, analyst desks,
  watch lead desk, an enclosed glazed server/comms room with three
  racks, the linguist booth, a WC, a stair tower, and the evidence
  room. dossier board() gained optional bx/bz placement (defaults
  unchanged); the board moved to the evidence room's rear wall with
  its content and item-399 integration status untouched. Upper
  floor: analyst floor, glazed watch office and meeting corner on
  the gallery plates, staffed and lit. Hub OPS/EVIDENCE spots,
  survey centre, airfield label, the Intelligence life stop and
  the layout dataset moved with the footprint.
- Barracks (quarters.mjs): 14 x 14 becomes 17 x 16 m over two
  stories, centre (42,-5), face stays at z=3. The two six-person
  berthing sections, named lockers and the loss system are
  re-derived unchanged in behaviour; the washroom gains two WC
  stalls along its south wall; a stair tower sits in the
  north-east corner. Upper floor: eight more bunks along the rear
  wall, a locker row, a washroom stacked over the ground one
  (shower, two sinks, WC stall) and a dayroom corner on the
  gallery, with two off-duty figures. Campus drops Barracks from
  the generic room block and passes base for staff animation.
- Upper floors in both buildings are built, dressed, staffed and
  lit but not walkable: the engine has no floor-height movement
  system, as with Medical. Upper dressing uses B() only, so no
  phantom barriers enter the ground collision grid.
- The layout dataset matches: new rects, operations-upper and
  barracks-upper rooms on floor 1, entrance doors on the faces,
  stair connectors, re-transcribed furniture. POST gate passes.
- All node suites pass after every commit; verify.py still stops
  at the pre-existing HANDOFF.md manifest mismatch. Visual
  verdict is the owner's iPhone check, listed in the shift 9 log.

## Boot repair, Gym and Briefing rebuild (Dec 21, 2026, FOB rebuild 4 of 6)

- BOOT FAILURE FOUND AND FIXED (owner's iPhone: BASE LOAD FAILED;
  cloud browser: silent stall at the 0.96 progress cap). Culprit:
  shift 9 passed 'plain' as a crew model id at six call sites
  (operations.mjs x5, quarters.mjs x1). 'plain' is the userData
  dress flag in crew.mjs, not a model: asset() built
  loadAsync('field/plain.glb'), the file does not exist, the 404
  rejected the shared cached promise, every placed() task on it
  rejected, and loaded() threw. The node suites never load real
  assets, so no gate saw it. All six sites now use the 'sand'
  model with {plain:true} in opts, the pattern Medical already
  used. The same copy carried an argument shift in the ground
  worker() helpers of operations.mjs and medical.mjs
  (member(room,id,cx,0,cz,yaw) put figures at z=0 with yaw=cz);
  both now pass (room,id,cx,cz,yaw).
- Loader self-recovery (owner rule: bare tap-to-retry reads cheap
  in the finished product): loading.mjs gains retryLoad (the
  pickup's 750/2500 ms backoff, generalized to every placed load),
  pending-item tracking, and a 60 s bound on loaded() that rejects
  naming the still-pending items instead of hanging silently.
  Crew, fixture, airfield and prop placements degrade on final
  failure: skip, log, evict the cache entry, boot continues.
  Manager texture errors stay critical by design; the end-state
  failure UX is flagged for replacement per the owner's rule.
  loading-test.mjs covers the stall case. Boot verified end to end
  in a Node harness running the real modules (prog=1, all items
  drained); no headless browser exists on the driver VM.
- Gym (training.mjs, training5.mjs, epdm.mjs): 11.8 x 14 becomes
  14.4 x 16 m, centre (58.3,-5); the west wall (x=51.1) and face
  (z=3) do not move, so all existing equipment coordinates stand.
  Clerestory shell follows the parametric footprint; interior bands,
  rods and the STRENGTH/CONDITIONING mark are parametrized. The
  track strip recentres to (58.0,-5) at nine sections. New kit in
  the gained floor: two rowers, plate rack with five plate pairs,
  plyo boxes, med-ball rack, stretching mats, water cooler, WOD
  board, wall clock. Staffing: instructor in plain PT dress at the
  WOD board, one operator at the plate rack. Hub TRAIN spot and
  radius, survey pin, life stop, airfield label and the layout
  dataset moved with the footprint; hub station keys unchanged.
- Briefing (admin.mjs): 11.7 x 11 becomes 15 x 11 m, centre
  (14.2,-3.9), ceiling 3.66 to 4.6 m. Campus wing dispatch is
  name-based (name==='Briefing'); the generic campus block excludes
  wing rooms and its rug moved into the admin interior. Chart wall:
  main display 7.6 x 3.1 m, oak slat field re-spanned at full
  height, two angled side chart boards on a second chart texture,
  map table carrying the chart flat, projector remounted, contained
  ceiling light strips. Shell only: the map-first briefing
  integration stays gated behind item 399. Hub BRIEF spot, survey
  pin, life stop, airfield label and layout rect/door moved.
- Wiring audit (standing shift 9 lesson): every campus building's
  factory binding, shell dispatch and interior dispatch re-checked
  in campus.mjs: Medical, Armory, Lockers, Operations, Barracks,
  Gym, Briefing, Mess hall, Motor pool all wired. Every member()
  call site takes (parent,id,x,z,yaw); upper-floor figures lift
  via position.y after placement. No defects found this pass.
- Lawns (plan s.7): seven grass tufts and five shrubs planted on
  the memorial and living-quarters lawns at working angles. New
  lawn panels between buildings and the s.9 container/quonset/
  canopy items are held for a device pass rather than placed blind
  over unverified ground.
- All node suites pass after every commit; verify.py still stops
  at the pre-existing HANDOFF.md manifest mismatch. The Pages run
  for 216bfa9 failed once and was recovered with an empty redeploy
  commit (964afd1); final HEAD verified deployed. Visual verdict
  is the owner's iPhone check, listed in the shift 10 log.

## Graphics foundation F1-F4 (Dec 21, 2026) — reported ready, awaiting device check

From the FOUNDATION section of the Medical redesign plan, Revision 1.

- F1: plaster and rubber re-baked (5th-95th percentile luminance
  spread 7 to 28 and 4 to 29). Every finish in `dist/finishes/`
  now measures 21 or more.
- F2: a `_rough.jpg` per finish in use and per `surface()` material.
  `dist/grounding.mjs` is the shared contact-shadow helper. No room
  uses it yet; Medical is the first. No AO maps: no source set in
  the repo provides one. The clinictile and curtainfabric sets still
  need roughness maps when Medical wires them in.
- F4: plaza spawn draw calls, main camera pass 1498 to 587, shadow
  pass 555 to 238 (caps 600 and 300). Staff Lot main pass 492 to 358.
  In `material.mjs`: `condense` (prop templates), `instance` (four or
  more fixed copies), `unite` (base-wide batches), `sharedCaster`
  (one shadow mesh for batched geometry). The office wall lamp glass
  is now plain transparency; its transmission pass redrew the base.
  The 451 collision entries are identical before and after.
  Anything that moves or toggles visibility must stay out of these.
- F3: shipped Quality pixel ratio cap is 2.0, stepping down to 1.5
  and no lower when the frame rate drops under 26, then recovering.
  Verified at 932x430 and 956x440. The total-pixel budget still
  limits tablets and desktops (iPad 1.33). Performance keeps 1.34.
- Performance is the DEFAULT mode, and 1.34 on a 3x phone is the 20
  percent of native the plan describes. Judge F3 with Field menu,
  GRAPHICS, QUALITY selected. Frame rate on the iPhone is unmeasured.
- Open: `painted_plaster_wall` (17), `concrete_wall_004` (16),
  `corrugated_iron_02` (18), `hangar_concrete_floor` (18) and
  `green_metal_rust` (12) sit under the 20-level floor but live
  outside `dist/finishes/`, so they were not re-baked.

## Medical redesign, plan steps 2-7 (Dec 21, 2026) — partly built, reported ready, awaiting device check

Built to `docs/plans/blackline-medical-redesign-plan-2026-12-21.md`
Revision 1, in `dist/medical.mjs`. New gate: `node medical-test.mjs`.

Built:
- Shell to the wall schedule; automatic entrance D1.
- Ground floor rooms 4.1-4.10; doors D2-D6 and D11; shared bed builder.
- RECOVERY hub spot moved to (13.7, 13.4). Injured operators lie on the
  live beds ('patient' pose in `crew.mjs`). The status board no longer
  throws when someone is injured.
- Upper floor: Ward 2, Cardiology, Neurology, Radiology (D9).
- `dist/reflector.mjs`: three.js r160 Reflector, MIT, only its import
  path changed. It refreshes only while the camera is inside the WC.
- `dist/layout.mjs` Medical entries match the build.

Faces (skin / hair / worn item), one unique skin tone each:
- Doctor: deep brown / black / stethoscope
- Station nurse: light warm / auburn / watch
- Treatment nurse: olive / dark brown / glasses
- Waiting patient: fair / blond / watch
- Pharmacist: light golden / black / glasses
- Ward nurse: medium brown / dark brown / watch
- Cardiology: darkest / grey / stethoscope
- Laboratory: golden / light brown / glasses
- Receptionist: medium dark / salt and pepper / watch
- Clinician: rosy medium / grey / glasses
- Triage nurse: base tone / dark brown / scrub cap

The civ model has no hair-style or facial-hair variants to swap.

Main-pass draws at 932x430, before Medical to now, with main's new
vehicles merged: spawn 587 to 595 (cap: under 600), Medical 636 to 669,
roof 950 to 994, Staff Lot 358 to 359. Shadow pass 238 to 243 (cap 300).
Facing the WC mirror costs about 908 (measured before the last merge).
iPhone frame rate is unmeasured.

Not built, waiting on Bob:
1. Stair (section 5): foot and arrival have 0.31 m. Proposal: move the
   stair block 0.65 m north. The old stair tower is still in place.
2. D7: two 0.8 m leaves do not fit flat on the core-side wall.
3. Elevator, D8 and D10: held with the core. The plan asks for a cab
   visible at ground level behind doors that are always closed; does the
   panel get a window, or is the cab dropped?
4. Laboratory: bench and figure stand in the elevator's upper clear
   zone. The old east-plate desks are still in place.
5. Upper WC and Ward 2 have no scheduled door. Ward 2 is built open to
   the gallery; the WC and its mirror are not built.
6. Printer credenza: overlaps the fixed triage figure; left out.

Plan conflicts in what is built:
1. Status board: no wall at x 18.3. Interim at x 13.6, z 19.6 wall.
2. D6: the reception desk covers 0.35 m of the opening, 0.33 m in front.
3. D4 opens onto triage bay 1, 0.84 m from wall to stretcher.
4. D3's margin comes within 0.07 m of the fixed clinician chair.
5. A `plaza.mjs` planter at (10.65, 20.7) stands inside the waiting
   room (correction 35) and overlaps the wheelchair. Outside the plan's
   files, so untouched.
6. The `sand` model has its helmet and vest in the mesh; `plain:true`
   cannot remove them. Affects the corpsman and both patients.

Choices made where the plan had no room, for Bob to confirm: beds moved
to touch the north wall; headwall panels where that wall is glass; BAY
signs on the wall over the beds; directory on the storefront mullion;
corpsman at (13.7, 14.6) because (13.9, 15.78) is in the break room;
extra desk items to meet the four-item rule.

Checks: `test.cjs`, lighting, loading, topdown, generator, medical,
missions and vehicle tests pass. `verify.py` stops at the known HANDOFF.md mismatch.
