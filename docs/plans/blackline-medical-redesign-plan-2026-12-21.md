# BLACKLINE Medical — Complete Redesign Plan (Shift 11, plan & prep)

Prepared December 21, 2026 by Bob (driver, plan only). Implementation is
handed to the second driver (cloud Claude Code) from this document.

## Revision 1 (Dec 21, 2026) — driver review fixes

The implementation driver (cloud Claude Code) read this plan and the
round-2 corrections in full at `e5ec940` and sent back gaps and
questions before building anything — the review this process exists
to catch. Seven were real defects in this plan; all seven are fixed
in the text below, and the driver's four foundation questions are
answered in the FOUNDATION section:

1. **Recovery access:** Recovery had no door, and its hub spot sat
   inside the staff break room. New door D11 from Treatment; the
   RECOVERY hub spot moves inside the room itself (sections 2,
   4.5, 10).
2. **Stair run:** the straight flight needed 5.88–6.09 m of run
   and had 5.50 m, with treads measuring 0.262 m against a 0.28 m
   minimum. Replaced with a dog-leg (switchback) stair at tread
   0.28 m; the arithmetic is shown in section 5.
3. **Elevator doors** opened behind a wall; they now open south
   onto the stair hall on both floors (section 5).
4. **Status board** covered the break-room door D6; it moves to
   the reception wall behind the check-in desk (section 4.1).
5. **CHECK IN sign** hung from a ceiling that doesn't exist over
   the double-height lobby; it is now mounted on the gallery slab
   edge, still two-sided (section 4.1).
6. **Faces:** the plan silently accepted one shared face for
   nearly all Medical staff. Section 7 now specifies the maximum
   variation the engine supports (skin tone via the dye system,
   hair, facial hair, accessories), and section 14 logs unique
   face geometry as a known limit instead of skipping it.
7. **Mirrors:** the dark panels are replaced with real planar
   reflections (three.js Reflector), with a performance cap and
   an honest fallback rule (sections 4.6, 8, 14).

Foundation answers folded in: F1 re-bakes only the finishes that
miss the 20-level floor (plaster and rubber are the named misses;
finishes already passing are not re-baked); F2 procedural textures
and procedural contact shadows are approved (Poly Haven and
ambientCG are blocked from the driver's environment); F3 the
pixel-ratio cap ships at min(devicePixelRatio, 2.0), with an
adaptive step-down to 1.5 if the frame budget fails, and the
shipped value gets reported; F4 the under-600 draw-call target
counts the main camera pass, the shadow pass is capped separately
at 300, and both numbers get reported.

Repo completeness in the same push: the two ambientCG texture
sets this plan specifies (Tiles141 clinic tile, Fabric086 fabric,
both CC0) are committed into `dist/finishes/` at the plan's
filenames, so the driver never has to download them, and the
graphics audit this plan cites is copied to
`docs/blackline-graphics-audit-2026-12-21.md`, since the driver
cannot see Bob's workspace.

**Why:** Laban's round-2 walk-around verdict on the Shift 7 Medical:
complete redesign (corrections r2 items 29, 31–37, 39; round-1 items
5, 6, 7). Missing wall sections at the corners, a stairs door that
isn't a door, beds floating off walls reading as stone, a floating
computer, a check-in desk the NPC can't see over with a giant clipboard
and one-sided signs, stairs with no collision blocked by a flower box,
an entrance door that didn't render on two reboots. His method
standard, verbatim in effect: everything researched against the real
thing first, every piece of furniture with a purpose, proportional to
its room, correct material, placed deliberately, lighting considered.

**Coordinates are load-bearing.** Medical is room rect x=20, z=18,
w=20, d=14 (x 10..30, z 11..25) in `dist/campus.mjs`. South face
z=25, north wall z=11. Upper floor level FY = 3.8. Do not move the
footprint; the hub spots, airfield staff and layout dataset below are
anchored to it.

---

## FOUNDATION — base-wide, precedes the Medical room work

An independent read-only review (Laban's second Claude, Dec 21)
landed four findings that check out against our own graphics audit
(`blackline-graphics-audit-2026-12-21.md`). They are base-wide, they
explain most of the "dogwater / blurry / stone" grades in both
walk-arounds, and they come BEFORE the Medical rooms: rebuilding
Medical on the current foundation would reproduce the same look in a
new shape.

### F1. Finish textures are near-flat — re-bake with real tonal variation

Measured (driver histogram, Dec 21): the plaster finish varies 7
luminance levels across its map, rubber 4; brick varies 39. Most
campus surfaces are effectively flat color with a normal map,
which is why walls and props read as stone or plastic at walking
distance.

**The standing standard: every finish measures at least 20 levels
of 5th–95th percentile luminance spread, target band 25–40**
(brick's 39 is the in-repo reference for what passing looks like).

- **Re-bake only the finishes that miss the floor.** Named today:
  plaster (7 levels) and rubber (4). Finishes already passing
  (brick 39) are NOT re-baked. The acceptance histogram below runs
  over every finish in `dist/finishes/`; any other finish it finds
  under 20 joins the re-bake list, and the driver's log prints the
  full table either way.
- A re-bake gives the diffuse map real tonal range at the
  material's real scale (aggregate in concrete, grain in oak,
  grout and per-tile tone shift in tile), not noise sprayed on
  top. Procedural generation is approved for the re-bake (see
  F2): Poly Haven and ambientCG are blocked from the driver's
  environment, so no step in this plan may depend on downloading
  them.
- Keep the existing finish profiles in `dist/finishes.mjs`
  (physical repeats stay); only the maps change.
- Acceptance: a histogram check per map (script it, print the
  5th–95th percentile luminance spread); no shipped finish under
  20 levels of spread.

### F2. No roughness or AO maps anywhere — add both, plus contact shadows

The audit's headline: zero architectural materials carry
roughnessMap, metalnessMap or aoMap. One scalar roughness per finish
is why everything is uniformly shiny or uniformly matte, and the
absence of AO is why furniture floats visually even when it touches
the floor.

- Generate a roughnessMap per finish from its diffuse (luminance →
  roughness, inverted and clamped per material class: tile glossier
  in the field than at grout, concrete rougher at wear paths) and
  wire it in `finishes.mjs` alongside the existing diff/nor pair
  (`<type>_rough.jpg`, loaded the same way). Do the same for the
  `dist/materials/` surface() set in `dist/material.mjs` where a
  finish is used on furniture-scale props.
- AO: bake a simple AO map per finish where the source set provides
  one (Poly Haven sets include AO; ambientCG sets include Roughness
  and can derive AO from Displacement). Where no AO exists, the
  contact-shadow pass below carries the grounding instead; do not
  fake an AO map from the diffuse alone.
- Contact shadows: add a soft dark gradient blob (the existing
  baked-occlusion style, cf. the ground occlusion decals) under
  every freestanding furniture piece and along wall/floor junctions
  in rebuilt rooms: a plane 0.06 m larger than the footprint on each
  side, multiply-blended, opacity ~0.28 center fading out. In
  Medical this is part of the room spec (section 6); the foundation
  step defines the shared helper so later buildings reuse it.
- **Procedural is approved (Revision 1).** Poly Haven and
  ambientCG are blocked from the driver's environment: the
  roughness/AO maps above and the contact shadows are generated
  procedurally in-repo (the contact-shadow blob is procedural by
  design), and no foundation step may depend on a download. The
  only external textures this plan uses are the two ambientCG
  sets already committed into `dist/finishes/` (section 9).

### F3. The game renders at ~20% of native pixels — raise the pixel ratio

The single biggest cause of the base-wide blur in Laban's
screenshots: the renderer's effective pixel ratio on his iPhone puts
out roughly a fifth of the device's native pixels, so every texture,
however good, arrives smeared. This is a renderer setting, not an
asset problem.

- **Ship cap: min(devicePixelRatio, 2.0)** in Quality mode
  (Performance mode keeps a lower cap). Find the current cap
  (adaptive resolution in `dist/game.mjs` / `dist/weather.mjs`)
  and set the ceiling to 2.0.
- Budget guardrails (feature list items 378–387): stable 30 fps
  Quality / 60 fps Performance while moving through interiors. The
  headroom for this step is bought by F4, not by hope: land F4
  first. **Adaptive step-down: if the frame budget fails at 2.0,
  step the cap down to 1.5** and re-measure; do not go below 1.5
  without flagging it back as a question. **Report the shipped
  value** in the shift log and record it in HANDOFF.md — the
  number that shipped, not the number that was aimed at.
- Text/labels: canvas decals are authored at fixed resolution; at
  higher DPR they sharpen for free. No decal rework in this step.

### F4. HQ Plaza costs ~1,537 draw calls — merging/instancing buys the headroom

Measured at the plaza spawn: ~1,537 draw calls. That is the
performance wallet F3 spends from.

- Extend the existing `batch()` merging in `dist/material.mjs`:
  it already merges same-material boxes per parent; audit why the
  plaza still fragments (per-module parents, canvas-decal materials,
  glass, fixtures) and merge across the static campus where
  transforms are fixed at build time. Static merged geometry must
  keep its `blocks` collision entries exactly as they are —
  merging is a render change, never a collision change.
- Instance the repeated small props that batching can't merge
  (chairs, planters, bollards, fence posts, light fixtures) with
  THREE.InstancedMesh where count > ~8 and the material is shared.
- Target: plaza draw calls under ~600 **in the main camera pass**,
  with no visual change, verified by a before/after count printed
  from the renderer info at spawn, Staff Lot included (AGENTS.md
  standing check). **The shadow pass is capped separately at 300
  draw calls.** The driver's log reports both numbers, main and
  shadow, before and after — the under-600 figure is meaningless
  without saying which pass it counts.
- Do not merge anything that moves (door leaves, crew, vehicles,
  range targets) or anything whose visibility toggles (room groups).

### F5. Pages deploy failures — known GitHub-side race, workaround stands

The intermittent Pages deploy failures (Dec 21: shifts 8 and 10 each
needed one) are a GitHub-side timing race: the deploy step races the
upload artifact listing, ~5 of the last 20 runs. Not our code. The
standing workaround remains: if a run fails, push an empty redeploy
commit and re-verify via the Actions API plus a live 200 on a changed
file before calling anything shipped.

---

## 1. Research basis (real dimensions, used throughout)

Researched Dec 21, 2026 (web):

- **Hospital bed:** mattress 36"×80" (0.91×2.03 m); frame with rails
  and head/foot boards ~1.0×2.2 m overall; deck height adjusts
  ~0.4–0.76 m; mattress top typically 0.55–0.85 m. Sources:
  skywardmedical.com, alanmossny.com, mrbedmed.com size guides.
- **Reception/check-in (ADA 2010 §904.4 + HIPAA practice):** main
  standing transaction ledge ~42" (1.07 m) shields staff monitors;
  a lowered accessible section ≤36" (0.915 m) high and ≥36" (0.91 m)
  long is mandatory; staff worktop behind at desk height ~0.74 m;
  48–60" of desk width per receptionist. Source:
  lobbyoutfitters.com ADA reception guides.
- **Exam/treatment table:** ~0.68 m wide × 1.9 m long, top ~0.8 m.
  Stretcher/gurney: ~0.76×2.05 m, top ~0.8 m.
- **Stairs (commercial/clinic):** riser ≤0.18 m, tread ≥0.28 m,
  width ≥1.1 m; bed traffic wants 1.4 m+.
- **Elevator (bed lift):** cab ≥ ~1.4×2.3 m clear so a bed + two
  staff fit; door ≥1.1 m clear. Ours: shaft 2.0×2.4 m, cab
  1.7×2.15 m, door 1.2 m.
- **Doors:** single leaf 0.9–1.0 m; double door for bed/equipment
  routes 1.6 m (2×0.8). WC stall 0.9 wide × 1.5 deep; toilet center
  0.45 from side wall, seat 0.45 high, bowl front ~0.68 from wall.
- **Waiting seats:** linked beam seating, seat 0.45 high, ~0.55 per
  place. Nurses' station standing counter 1.0–1.05 m with a charting
  surface at 0.74 m. Pharmacy hatch counter 1.0 m with shelving
  0.35 deep behind.

## 2. Engine constraints and preserved anchors (read before coding)

- **No floor-height movement or collision exists.** Collision is a
  2D AABB list (`blocks` in `dist/station.mjs`; `barrier(x,z,w,d)`,
  campus `rb()` wraps mesh+barrier). The player cannot climb stairs
  or stand on floor 2 anywhere in the game. Build the stair and
  elevator correctly and completely (section 5), with per-tread
  collision boxes registered in `blocks`, and state the traversal
  limit plainly in the shift log. Never fake traversal.
- **Sliding doors exist as a pattern:** `dist/entry.mjs`
  (`entrance()`/`automaticEntry()`) builds automatic glass leaves
  whose collision boxes move with them (`box.automatic=true`). It is
  currently unused and its proximity test is origin-local. For
  Medical: plumb `blocks` through (station.mjs buildCampus call →
  campus.mjs destructure → medical() args), build the leaves
  locally in medical.mjs on the entry.mjs pattern, and drive the
  tick from the interior update closure (campus calls it as
  `refresh(t, cam)`; cam.position is the player proxy; dt from the
  t delta; staff positions from the module's own staff array).
  NPC walker destinations never enter Medical (nearest stop is
  'Clinic' at (17, 27.2), outside the face), so moving door boxes
  cannot strand a route.
- **Preserved anchors — do not move these:**
  - Hub spots (`dist/hub.mjs`): CHECK IN (17.52, 20.32) r2.18;
    TRIAGE (23.41, 18.02) r1.71; CONSULT (23.42, 14.77) r1.64.
    **RECOVERY MOVES (Revision 1): from (16.38, 15.87) to
    (13.7, 13.4), r2.18 unchanged.** The old point sits inside the
    staff break room (x 13.6..16.9, z 15.5..19.6), not in
    Recovery at all — this is an explicit anchor change, not a
    preserved one. The new point is inside the Recovery bay,
    between the two live beds. The live recovery system itself
    (beds, patient figures, per-bed screens, status board,
    `recovery()` in `dist/roster.mjs`) does not move; only the
    hub spot's coordinates change, in the same commit as the new
    Recovery door D11 (section 4.5).
  - Airfield staff (`dist/airfield.mjs`): receptionist figure at
    (17.6, 19.32) seated, teal scrubs; Triage figure standing at
    (23.67, 17.88); Clinician seated at (24.16, 14.02).
  - The live recovery system: `recovery()` from `dist/roster.mjs`
    drives the status board and the two ground-floor bed screens
    and patient figures. Keep exactly two live beds on the ground
    floor; ward beds upstairs are dressed, not system beds.
  - Save key `localStorage blackline1`: untouched.
  - Lighting/exposure/Golden Hour: CLOSED. Fixture-level lights
    only; campus already adds Medical's room light at (20, 3.45, 18).
- **Conventions:** one commit per step, full gate suite after every
  commit (`python3 verify.py` — the HANDOFF.md manifest mismatch is
  expected — `node test.cjs`, `node lighting-test.mjs`,
  `node loading-test.mjs`, `node topdown-test.mjs`,
  `node generator-test.mjs`), push with
  `git -c core.sshCommand=/home/hatch/.ssh/git-ssh.sh push origin main`,
  verify the Pages run via the Actions API + a live 200 (see F5).
  Update `dist/layout.mjs` Medical entries in the same commit as the
  furniture they describe. `test.cjs` extracts functions by source
  boundaries — do not rename functions it extracts.

## 3. Exterior shell — wall schedule (corrections 29, 35, 39)

Rule: **every wall segment is built with `rb()`** (mesh + barrier).
Glass panes sit only in wall lines that a sibling solid segment on
the same line already barriers (collision is height-blind, so one
barriered segment covers the line — the validation gate in section 8
checks exactly this). **Corners are always solid piers**, 0.7 m,
full height, both floors: corners are structure, never glass.

- **North (z=11, x 10..30), both floors:** solid bands 0..0.9 and
  2.7..3.8 (upper: FY..FY+0.9, FY+2.7..FY+3.7); window glass
  0.9..2.7 between wall piers at the room divisions (x ≈ 16.7,
  21.45, 26.05, pier width 0.6). Upper floor repeats the rhythm.
- **West (x=10) and East (x=30), z 11..25:** corner piers; ground
  solid 0..2.5, clerestory glass 2.5..3.3, solid 3.3..3.8; upper
  solid FY..FY+0.8, glass FY+0.8..FY+2.6, solid to roof. East adds
  the stair slit window: glass z 20.5..23.5, y 1.0..6.8, steel
  mullions at thirds (the wall line is barriered by the solid
  segments either side of the slit).
- **South (z=25):** corner piers; storefront glass x 11..18.9 and
  21.1..29.3 between solid bands 0..0.8 and 3.1..3.8 (accent teal
  band with the white cross at x 27, as today); entrance opening
  x 18.9..21.1 (section 5 doors); upper gallery glass x 10.7..23
  (y FY+0.8..FY+2.8) with mullions every ~1.97 m; solid over the
  east plate with two punched windows.
- **Roof:** slab at FY+3.7, parapet cap, the two plant units as
  today. No roof geometry changes beyond the slab following the
  wall schedule.
- **Canopy:** keep (y 2.83, x 15..25) and the MEDICAL sign panel
  above the entrance; add the two canopy posts as today.

## 4. Ground floor — room by room

Interior floor: terrazzo finish (existing) with the F2 contact-shadow
treatment; corridor and lobby get a grey-plaster runner band as
today. Wall finish: painted plaster; wet rooms per 4.6.

### 4.1 Reception / check-in (desk center (17.6, 20.3))

- Desk: 3.2 m long (x 16.0..19.2), 0.75 deep. Front panel solid
  teal laminate (the old oak slats are deleted — corrections 36).
  Main top: stone slab at **1.05 m**. West 1.2 m is the lowered
  accessible wing: top at **0.90 m**, open knee space beneath
  (no modesty panel below 0.68 m on that section). Staff worktop
  behind at 0.74 m (the desk body steps down on the staff side).
- Contents on the staff worktop, left to right: monitor
  (`screen()` helper) angled 20°, keyboard slab 0.45×0.15, phone
  (0.22×0.06 dark base + handset), **clipboard fixture at width
  0.25** (the old 0.5 placement is the giant clipboard of
  correction 36), sticky notes (three 0.08 paper squares, one
  yellow, on the top slab by the monitor), stapler (0.13 dark box),
  pen cup (0.07 cylinder with 3 pen rods), file tray (two stacked
  0.32×0.24 trays), hand-sanitizer bottle (0.06 cylinder + pump).
  On the public ledge: a second clipboard at 0.25 by the lowered
  wing and a pen on a chain (small cylinder + rod).
- Receptionist chair behind at (17.6, 19.5) facing south (the
  airfield figure sits at (17.6, 19.32); align the chair to it).
- **CHECK IN sign: double-sided, slab-mounted (Revision 1).**
  There is no ceiling over the desk to hang it from — the lobby
  is the double-height atrium, open to the gallery. The sign
  mounts on the **gallery slab edge** instead: two steel rods
  fixed to the slab edge (z 19.6 line, slab underside ~3.45) at
  x 16.9 and 18.3, dropping to the panel top at 2.95. Panel
  1.6×0.4, centered (17.6, z 19.62), canvas text on BOTH faces
  (two sign planes back to back, or one box with the canvas
  material on both large faces): the south face reads from the
  lobby over the desk, the north face from the corridor and the
  gallery above. Never a single-sided plane, and the rods anchor
  to a named structure, never to open air.
- Status board **moves (Revision 1):** from the break-room south
  wall to the **reception wall behind the check-in desk** — the
  z 19.6 wall line directly behind the receptionist — at
  (18.3, 2.0, z 19.64), framed with the accent surround as today.
  Its old spot at x 14.7 covered the break-room door D6 (x 15.9);
  the reception wall is its functional home: the receptionist
  works under it and the lobby reads it over the desk, and D6's
  clear zone stays empty. It is a system surface (`recovery()`),
  do not restyle its canvas layout.

### 4.2 Waiting (x 10.4..15.6, z 20..24.7)

- Two facing rows of 4 linked seats at z 23.7 and z 21.7,
  x 11.4/12.55/13.7/14.85 (matches layout dataset), seat height
  0.45, blue vinyl (existing chair builder, seat cushion uses the
  F1 re-baked finish). Side table (13.12, 22.7) with two magazines
  (thin colored boxes 0.21×0.30) and a tissue box.
- Water cooler against the south wall at (16.3, 24.35): white body
  0.42×1.1×0.42, blue bottle on top (as today, moved to the wall).
- Wheelchair fixture (`wheelchair_01`) parked against the west
  wall at (10.75, 21.5), yaw facing east, barrier 0.5×0.5.
- Department directory: wall-mounted panel on the south wall east
  of the entrance at (23.6, 1.5, z 24.86), 1.5×1.9, dark panel +
  canvas list (both floors, all departments from the old board —
  keep the text). Not freestanding (the old floating slab goes).
- One potted plant in the SW corner (10.7, 24.3) only. **No
  planters in the lobby floor, none anywhere near the stair**
  (correction 35).

### 4.3 Nurses' station (center (21.3, 17.9))

- Island counter 3.6×0.75, top at 1.02 m; east 1.0 m drops to a
  0.74 m charting wing. Contents: two `screen()` monitors, laptop
  fixture, stationery fixture, clipboard at 0.25, phone, chart
  rack (0.35 wide vertical file slots) at the west end, sanitizer
  bottle. Printer credenza at (23.35, 17.9) as today (oak box +
  white printer + paper sheet).
- Two staff chairs on the north side at (20.6, 16.95) and
  (22.2, 16.95) facing south (doctor and nurse figures, section 7).
- Clear floor at (23.67, 17.88) for the airfield Triage figure.

### 4.4 Triage — two curtained bays (east wall, z 15.7..19.6)

- Beds head against the east wall: stretcher beds 0.8×2.05, top
  0.8 m, at (28.65, 16.75) and (28.65, 18.85), long axis along x.
  Build with the hospital-bed builder (section 6) in stretcher
  configuration (no head/foot boards, rails half-length).
- Ceiling curtain track (steel rod at y 2.55) per bay with a
  fabric curtain (new curtain finish, section 9) drawn to the
  foot third; curtain between the bays on the shared track.
- Per bay: IV stand at the head, wall monitor (`screen()` rotated
  to face west) on the east wall, supply cart fixture
  (`industrial_storage_cart`) against the east wall between the
  bays, wall cabinet (mounted, base at 1.5 m) over each bed head.
- Signs: '01 / TRIAGE' over the bay opening on the corridor side;
  BAY 1 / BAY 2 on the divider ends. Wall signs are single-faced
  against their wall — correct there.

### 4.5 Recovery bay — the live beds (NW, x 10.3..16.6, z 11.3..15.3)

- **Door D11 (Revision 1):** the original plan gave this room no
  door at all. D11 is a 1.0 m door on the shared wall with
  Treatment (x ≈ 16.75), opening z 13.9..14.9, leaf rendered open
  into Recovery, flat against Recovery's east wall, collider on
  the leaf. Patients and staff reach Recovery through Treatment
  (whose corridor door is D2) — the treatment-to-recovery flow a
  real clinic uses. The RECOVERY hub spot moves inside this room
  to (13.7, 13.4) in the same commit (section 2 anchor change).
  The live recovery-bed injury system is untouched by both
  changes and must keep working: the beds, patient figures,
  per-bed screens and the status board do not move.
- Two system beds at **(12.3, 12.6) and (15.1, 12.6)**, heads
  against the north wall (long axis along z, head at z ≈ 11.5).
  Full hospital-bed spec in section 6. Bed 1's backrest raised
  ~30°. Patient figures lie on top at mattress height (~0.78)
  via the existing update logic (position set explicitly, as the
  Shift 9 fix established — `member()` has no height parameter).
- Bedside cabinet between the beds against the wall at
  (13.7, 11.75), 0.55×0.45 footprint, 0.75 high, clipboard at
  0.25 on top + water jug (0.12 cylinder).
- Per-bed status screen: canvas panel 0.62×0.4 on the north wall
  behind each bed at y 1.6 (existing signSurface logic, moved to
  the wall — the old screens floated at z 12.55 mid-room).
- Curtain track + curtain between the two beds; RECOVERY sign on
  the north wall; crash cart against the west wall at (10.7, 13.8):
  red cabinet 0.8×0.55×1.0, drawer lines, defib box on top
  (0.35 dark box + two paddle nubs), barrier matched.
- Crutches fixture (`vintage_crutches_01`) leaning by the D11
  door. Corpsman figure at (13.9, 15.78) as today.

### 4.6 WC (x 10.3..13.4, z 15.5..19.6) — door D5 on z 19.6 wall at x 11.3

- Finishes: floor and 1.4 m wall wainscot in the new clinictile
  finish (section 9); plaster above. **Not** floor-to-ceiling tile
  (corrections 19/23: the swimming-pool look).
- Two stalls along the north wall, each 0.95 wide × 1.5 deep:
  partitions with `rb()` (correction 24: stall walls collide),
  one door closed with collider, one door open against the
  partition. Toilet per spec in section 1: wall tank, pedestal
  bowl (tapered cylinder), seat (flattened torus segment or ring
  box), seat height 0.45.
- Two sinks on the west wall: counter 0.55 deep at 0.85, inset
  basins (rim box + dark inner), faucet (steel cylinder + spout
  rod), and **a real mirror above them (Revision 1): one planar
  reflector** (three.js `Reflector` or equivalent) spanning both
  sinks, framed. Laban's rule is that a mirror reflects — you can
  see yourself in it — so a dark gloss panel is not acceptable
  here. Performance terms: reflector texture 512×512, and
  Medical carries at most two reflectors in total (this one and
  the upper WC's, section 8); a reflector re-renders the scene
  from the mirrored camera, so count and resolution stay capped.
  Fallback rule: only if the gate suite or the frame budget shows
  a real performance failure caused by the reflectors may they
  drop to polished panels, and if that fallback is ever taken it
  is recorded with the numbers in the shift log and HANDOFF.md —
  never silently.
- Paper dispenser + bin boxes by the door.

### 4.7 Staff break room (x 13.6..16.9, z 15.5..19.6) — door D6 at x 15.9

- Table (15.2, 17.4) 1.3×0.8 with 3 chairs; counter along the
  north wall with thermos fixture, microwave (0.5×0.35×0.3 box +
  dark door inset) and mugs; fridge (16.55, 16.2) 0.65×0.6×1.7
  with handle rod; a corkboard (oak panel + 4 paper squares) on
  the west wall. STAFF sign over the door on the lobby side.

### 4.8 Treatment room (x 16.9..21.3, z 11.3..15.4) — door D2 at x 18.2, D11 on the west wall

- Door D11 (Revision 1, section 4.5) opens from this room into
  Recovery on the shared west wall, z 13.9..14.9. Keep its clear
  zone free: the supply counter below ends at z 13.35, north of
  the gap — do not extend it south.

- Treatment bed (hospital-bed builder, flat, rails down) head
  against the north wall at (19.2, 12.6).
- Supply counter along the west wall (17.7, 12.5): 1.7×0.55, top
  0.9, medical_box fixtures on top, inset sink + faucet at the
  north end, wall cabinet above (mounted base 1.5) with two
  medical boxes visible behind a glass front.
- Exam light: articulated arm from the north wall (two rods +
  small emissive head) over the bed head. IV stand at (18.5, 11.9).
  Stool (Ø0.35 seat on cylinder base) at (19.9, 13.6). Monitor
  screen on the east wall facing the bed. Kick plate + scuff rail
  on the door wall (existing scuff treatment, kept).
- Nurse figure charting at (20.5, 14.2) as today.

### 4.9 Consult room (x 21.6..25.9, z 11.3..15.4) — door D3 at x 24.6

- Desk (24.3, 13.2) 1.6×0.8, top 0.74; clinician chair at
  (24.16, 14.02) (**exact** — airfield figure), patient chair at
  (24.3, 12.35) facing south. Screen on desk angled to the
  clinician, medical_box, desk lamp (small arm + head).
- Microscope fixture on a credenza against the east wall
  (25.5, 13.2); drawer_cabinet against the north wall west end
  (22.6, 11.75); anatomy chart (canvas panel) on the east wall.
  '02 / CONSULT' sign over the door, corridor side.

### 4.10 Pharmacy (x 26.2..29.75, z 11.3..15.4) — hatch + door D4

- Hatch on the south wall (z 15.4) at x 27.3: counter shelf at
  1.0 m, 1.4 wide, two sliding glass panes above (one offset
  open), PHARMACY sign over the hatch on the corridor side.
- Staff door D4 at x 28.9 on the same wall (leaf open inside).
- Interior: shelving fixtures along north and east walls with
  medical_box stock at shelf heights (0.55 and 1.05, as today);
  work counter along the north wall with a scale (small box +
  dial), pill bottles (6 small cylinders, two amber), a second
  drawer_cabinet; pharmacist figure (section 7) at (28.2, 12.6).

## 5. Stair + elevator core (SE, x 24.6..29.9, z 19.7..24.9)

- **Double door D7** from the lobby on the x=24.6 wall, opening
  z 22.6..24.2 (1.6 m): both leaves (0.8×2.1, framed glass) rendered
  OPEN flat against the core-side wall, with barrier boxes matching
  the open leaves — what you see is what blocks you. STAIRS sign
  as a box sign over the door with text on both faces.
- **Stair — dog-leg (switchback), Revision 1.** The original
  straight flight does not fit, and the arithmetic is why:
  22 risers × 0.173 = 3.81 ≈ FY 3.8 ✓, but a straight flight
  needs 21 treads — at the 0.28 m tread minimum (section 1) that
  is 21 × 0.28 = **5.88 m of run** (6.09 m at the 0.29 first
  drawn) against 5.50 m available along the east wall, and as
  drawn the treads worked out to 0.262 m, under the minimum. The
  stair is therefore a dog-leg against the east wall, in a stair
  block x 27.05..29.9, z 20.45..24.6:
  - Flight A (east flight, x 28.6..29.85, width 1.25): 11 risers,
    10 treads × 0.28 = **2.80 m run**, rising northward from
    z 24.55 (floor) to the landing at 1.90 m.
  - Landing: z 20.45..21.75, **1.30 m deep** (≥ the 1.25 flight
    width), spanning both flights at 1.90 m.
  - Flight B (west flight, x 27.2..28.45, width 1.25): 11 risers,
    10 treads × 0.28 = **2.80 m run**, rising southward from the
    landing back to FY at z ≈ 24.55.
  - Check: 11 + 11 = 22 risers ✓; horizontal surfaces 10 treads +
    landing + 10 treads = 21 ✓; plan depth 2.80 + 1.30 =
    **4.10 m ≤ the core's 5.2 m** ✓; plan width 1.25 + 0.10 gap +
    1.25 = **2.60 m** ✓. Riser 0.173 and tread 0.28 throughout —
    the tread meets the section 1 minimum exactly.
  - Solid stringers and closed risers (a hospital stair is not
    floating treads — correction 35), steel handrail both sides
    of both flights (wall rail at 0.9, balustrade on the open
    sides and around the landing), each tread a box with a
    per-tread barrier strip registered in `blocks` (data correct;
    traversal still engine-gated, see section 2). Entry is from
    the stair hall at flight A's foot (z 24.55); no planter or
    furniture anywhere in the hall or at the stair foot
    (correction 35). Under-landing cupboard: closed leaf D10 on
    the stair block's west face (x 27.05) at z 20.6..21.4 with
    collider, cleaning props inside not required (door stays
    shut).
- **Elevator (Revision 1 — doors reoriented):** shaft
  x 24.75..26.75, z 20.3..22.7, full height both floors, walls
  `rb()`; cab interior visible at ground floor (walls, ceiling
  light panel, handrail at 0.9, floor = clinictile). **The doors
  open on the shaft's SOUTH face (z 22.7), not the west face:**
  as first planned they opened west, into the 0.15 m sliver
  between the shaft and the core's west wall — behind a wall, in
  practice. On the south face the sliding panels (2×0.6, 1.2 m
  clear, centered x 25.15..26.35) open onto the stair hall at
  ground floor and onto the upper hall at FY, with a clear
  1.5×1.5 m zone in front of the doors on both floors — no wall,
  furniture or barrier in it. Panels rendered closed on both
  floors; colliders = the shaft wall line. Call buttons (small
  steel plate + dot) beside each door on the south face.
  ELEVATOR signage over both doors, south face. The shaft is a
  correct room; riding it waits on the same engine floor system
  as the stair.
- **Upper arrival:** the upper slab has a well opening over the
  whole stair block (x 27.05..29.9, z 20.45..24.6); railing
  (steel posts + glass panel, as the current gallery) along the
  well's west edge (x 27.05) from z 20.45 to z 23.9 and across
  its north end (z 20.45), with the arrival gap at z 23.9..24.6
  where flight B tops out — step off westward onto the east
  plate at FY. The elevator doors open onto the same upper hall,
  south of the shaft. STAIRS / WARD 2 sign at the arrival.

## 6. The hospital bed builder (shared, replaces the old `bed()`)

One builder used by recovery (×2 live, ×4 ward), treatment (×1),
triage (stretcher config ×2). Dimensions from section 1:

- Base frame 1.02×2.2 at deck 0.55: lower chassis box, 4 caster
  wheels (Ø0.125 torus or cylinder, dark) at the corners, lift
  column covers. Deck frame steel; head board (1.02×0.5) and foot
  board (1.02×0.35) in white polymer with a teal inset panel.
- Mattress 0.91×2.03×0.15, top at ~0.72, in the curtain/bedding
  fabric finish tinted pale; blanket (fabric finish, teal) over
  the lower two-thirds with a folded top edge; pillow 0.6×0.4×0.12
  at the head, slight angle. Backrest section (head 0.8 of the
  deck) hinged: flat for treatment/ward, raised 30° for live
  bed 1, 15° for live bed 2.
- Side rails: half-length rails both sides (horizontal bars ×2 on
  posts) at the head half; IV pole socket at the head corner.
- Contact shadow (F2) under every bed. Barrier = the bed
  footprint (1.1×2.3) as today.
- **Placement rule:** every bed's head is against a wall, and the
  bed touches or nearly touches it (≤0.05 gap) — correction 32.

Desks/counters generally: no desk top above 1.07 m anywhere;
staff work surfaces at 0.74; every desk gets the contents listed
in its room entry — a bare desk is a failed desk (correction 36).

## 7. Staff (attire rule — corrections 7, 21)

In-module figures (medical.mjs `worker()` pattern as today):
doctor (civ, white-coat dye [3.2,3.2,3.1]) seated at the station
(20.6, 16.95); nurse (civ, teal scrubs dye [.45,1.6,1.45]) seated
(22.2, 16.95); corpsman (sand, `plain:true`) standing at recovery
(13.9, 15.78); nurse charting in treatment (civ, dye [.3,1.1,1.3])
at (20.5, 14.2); waiting patient (civ, no dye) seated (12.55, 23.7);
pharmacist (civ, white dye) standing in pharmacy (28.2, 12.6),
pose 'chart'. Upper: nurse at the ward desk (14.4, 18.55) chart
pose teal; cardiology figure (21.6, 12.8) chart, white dye;
laboratory figure at the lab bench (25.2, 23.6) chart.
Airfield figures (receptionist, triage, clinician) are already in
scrubs — untouched. **No flight kits, helmets or pilots anywhere in
Medical.**

**Faces (Revision 1) — Laban's rule: no two NPCs share a face,
and operators get unique faces first.** The current crew system
builds nearly every figure from the same head and only recolours
clothes, which is how the base ended up with one face in twelve
uniforms. This build takes the maximum variation the engine
actually supports, applied to every Medical figure above and the
airfield three:

- **Skin tone:** extend the existing `dye` recolor system from
  clothes to skin — a per-figure skin material tint on the head
  and hands, drawn from a palette of at least five distinct
  tones, no two Medical figures sharing one.
- **Hair:** per-figure hair colour through the same dye path
  (dark brown, black, blond, grey, auburn), plus hair-style and
  facial-hair variants wherever the crew kit's geometry allows a
  swap — use every variant the kit actually contains before
  repeating one.
- **Accessories:** one distinct accessory per figure where the
  kit allows (glasses, a watch, a stethoscope on the doctor, cap
  vs none), so figures read as different people at conversational
  distance, not just different uniforms.
- The combination (skin tone × hair × facial hair × accessory)
  is unique per figure, and the shift log lists the combinations
  so the device check can verify them.

**Known limit, stated plainly:** unique face GEOMETRY —
different noses, jaws, faces — needs additional head models the
repo does not have. That is logged in section 14 as a known
limit, not silently skipped; within this build, variation is
material and kit variation, and it is maxed. The mechanism is
shared (the crew `dye` path), so when it is applied base-wide,
the named operators are first in line per Laban's rule.

## 8. Upper floor (FY = 3.8) — room by room

Slab pieces: north plate (x 10..30, z 11..15.4); gallery plate
(x 10..28.4, z 15.4..19.6); east plate (x 23..28.4, z 19.6..24.9)
with the elevator shaft hole (x 24.75..26.75, z 20.3..22.7) and
the stair well (x 27.05..29.9, z 20.45..24.6, section 5). The
elevator doors open south off the shaft onto this plate; keep
the 1.5×1.5 m zone in front of them (x 24.9..26.5, z 22.7..24.2)
clear of furniture and barriers. Gallery railing + glass along
z 19.6 for x 10..23 overlooking the lobby atrium (as today).

- **Ward 2 — recovery ward** (x 10.3..18.6, z 11.3..15.3): four
  ward beds (bed builder, flat/15°) heads against the north wall
  at x 11.6, 14.0, 16.4 + one against the west wall at (11.0, 14.2)
  rotated; bedside cabinets (0.55×0.45×0.75) between beds against
  the wall; curtain tracks between beds; IV stands at two beds;
  nurses' desk (16.8, 18.9) on the gallery edge with laptop
  fixture + chart chair at (16.8, 18.2). RECOVERY WARD sign on
  the north wall.
- **Cardiology** (x 18.9..22.4, z 11.3..15.4): door gap on
  z 15.4 at x 20.0; desk (20.3, 12.6), chair (20.3, 13.35),
  medical_box on desk, ECG cart (small cart + screen) by the
  west wall. Sign over door, gallery side.
- **Neurology** (x 22.7..26.0, z 11.3..15.4): door gap at
  x 24.45; desk (23.9, 12.6), chair (23.9, 13.35). Sign as above.
- **Radiology** (x 26.3..29.75, z 11.3..15.4): door gap at
  x 28.0; desk (27.9, 12.6); lightbox panel (emissive white
  plane 1.2×0.5 with two dark film rectangles) on the north
  wall; lead apron on a wall hook (flat teal shape) by the door.
- **Upper WC** (x 10.3..13.3, z 15.5..18.3): one stall + one
  sink, clinictile floor, stacked over the ground WC's west end.
  Its mirror is Medical's second and last planar reflector
  (section 4.6 spec: 512×512, framed, same fallback rule).
- **Laboratory** (east plate, south strip z 22.9..24.9): bench
  along the south wall (25.5, 24.35) 2.4×0.7 top 0.9 with
  microscope fixture, sample racks (small boxes), shelves
  fixture on the east plate's north strip; LABORATORY sign on
  the shaft wall. Figure per section 7.
- Upper elevator doors + STAIRS sign per section 5.

## 9. Asset sourcing (all CC0, verified Dec 21, 2026)

Existing repo assets are Poly Haven CC0 (see `dist/CREDITS.txt`).
New downloads for this build — **two finishes only**, both
ambientCG, CC0 (ambientCG publishes everything under CC0):

| Asset | Use | Files to add | Wiring |
|---|---|---|---|
| ambientCG **Tiles141** (1K JPG) | WC floor + wainscot; elevator cab floor | `dist/finishes/clinictile_diff.jpg` (Color), `clinictile_nor_gl.jpg` (NormalGL) | `finishes.mjs`: types `clinictile:'clinictile'`, profile [2.4, 2.4, .39, 0, .5] (6 tiles per map → 0.4 m tiles at 2.4 m repeat); F1/F2 maps per foundation |
| ambientCG **Fabric086** (1K JPG) | Privacy curtains, bed blankets, bedding | `dist/finishes/curtainfabric_diff.jpg`, `curtainfabric_nor_gl.jpg` | types `curtain_fabric:'curtainfabric'`, profile [1.2, 1.2, .92, 0, .4] |

Notes for the implementer: **both sets are already committed
into `dist/finishes/` at the filenames above (Revision 1)** —
Poly Haven and ambientCG are blocked from the driver's
environment, so do not attempt to download them; wire the
committed files. (They were downloaded and visually inspected
during planning: Tiles141 = worn large-format stone-look tile,
reads as a real clinic floor at 0.4 m tiles; Fabric086 = plain
tight-weave fabric, takes a tint cleanly.) 1K JPG sets only —
two sets ≈ +2–3 MiB GPU, negligible against the ~660 MiB
texture budget. CREDITS.txt carries the ambientCG entries as of
Revision 1. Kenney.nl returned 403 to this VM and no
Kenney/Quaternius/Poly Pizza model beats the repo's existing
`dist/naval/props/` GLBs for this building, so **no new models**:
beds, toilets, desks and the crash cart are built from geometry +
the PBR finishes above, per the dimensions in section 1 (the
"build the prop properly" route, not colored boxes — geometry
carries casters, rails, boards, hinges; finishes carry F1/F2 maps).

Existing props reused (already in repo, CC0): wheelchair_01,
medical_box, drawer_cabinet, steel_frame_shelves_01,
industrial_storage_cart, classic_laptop, stationery_supplies,
clipboard (**place at width 0.25**), plastic_thermos,
industrial_microscope, potted_plant_01,
korean_fire_extinguisher_01 (by the stair door),
vintage_crutches_01.

Driver record: `dist/reflector.mjs` is the three.js r160 Reflector
(MIT), taken from the `three` npm package with only its import path
changed.

## 10. Doors schedule (validation checks every one)

| ID | Where | Width | Treatment |
|---|---|---|---|
| D1 | Entrance, z=25, x 18.9..21.1 | 2.2 clear | Automatic sliding pair (section 2), moving colliders |
| D2 | Treatment, z=15.4 wall, x 18.2 | 1.0 | Leaf open against room's west wall, collider on leaf |
| D3 | Consult, z=15.4, x 24.6 | 1.0 | Leaf open, collider on leaf |
| D4 | Pharmacy staff, z=15.4, x 28.9 | 0.9 | Leaf open inside, collider on leaf |
| D5 | WC, z=19.6, x 11.3 | 0.9 | Leaf open, collider on leaf |
| D6 | Break room, z=19.6, x 15.9 | 0.9 | Leaf open, collider on leaf |
| D7 | Stair hall, x=24.6 wall, z 22.6..24.2 | 1.6 double | Both leaves open flat, colliders on leaves |
| D8 | Elevator, shaft SOUTH face, both floors | 1.2 | Closed sliding panels opening onto the stair hall / upper hall; collider = shaft wall; 1.5×1.5 m clear zone in front (Revision 1) |
| D9 | Upper consult rooms, z=15.4 at FY | 1.0 ea | Gaps with leaves open |
| D10 | Under-stair cupboard | 0.8 | Closed leaf + collider (scenery) |
| D11 | Recovery ↔ Treatment, shared wall x ≈ 16.75, z 13.9..14.9 | 1.0 | Leaf open into Recovery, flat against its east wall, collider on leaf (Revision 1) |

Every door gap: no furniture, planter or barrier inside the gap
or within 0.3 m of its swing/approach zone on either side.

## 11. Lighting (fixture level only)

Campus supplies the ground room light. Module adds: the upper
point light (x, FY+2.6, z) 44/10.5 as today; exam-light head is
emissive only (no new point light); elevator cab ceiling panel
emissive; lightbox emissive. Light count for Medical stays flat.
No sun/exposure/Golden Hour changes (closed).

## 12. Validation gate — `medical-test.mjs` (new, ships with the build)

Headless: stub `document` (canvas + 2D context), import the real
three module and `medical()` with recording B/rb/barrier/put/rod/
mark/screen/table/mat stubs. The module's placement helpers
register every item into an exported audit list as they build
(kind, x, z, w, d, baseY, floor, mounted, collider). The test
asserts:

1. **Wall coverage:** every exterior wall run in the audit has
   collider=true; every glass run overlaps a barriered run on the
   same line; corner piers exist at all four corners, both floors.
2. **Doors:** every door in section 10's schedule has its gap
   free of furniture/barriers (except its own leaves); D1's leaf
   boxes exist in `blocks` with `automatic:true`; **every named
   room has at least one scheduled door** (Revision 1 — Recovery
   had none; D11 is the regression case); the status board's
   audit entry does not intersect D6's clear zone, and D8's
   1.5×1.5 m hall zone is empty on both floors.
3. **No floating props:** every furniture audit entry has
   baseY == its floor (0 or FY) within 0.02, or mounted=true with
   a wall within 0.35 m. (Catches corrections 26/32/33/35.)
4. **Signs:** the CHECK IN sign audit entry has faces=2; its
   support rods anchor to the gallery slab edge (a named
   structure in the audit, not open air); no signSurface plane is
   used single-sided for a hanging sign.
5. **Stair data:** dog-leg, 22 risers (2 flights × 11), tread
   depth ≥0.28 (0.28 as drawn), landing depth ≥1.25, a barrier
   strip per tread, handrails both sides of both flights.
6. **Desk rule:** every desk/counter audit entry lists ≥4 content
   items; check-in main top at 1.05±0.02 with a ≤0.92 lowered
   section ≥0.9 long.

Plus the standard suite (section 2) and the layout dataset passing
`topdown-test.mjs` / POST unchanged in structure.

## 13. Implementation order for the second driver

1. Foundation F1–F4 (base-wide; F4 before F3), gates + draw-call
   and histogram evidence in the log.
2. Plumbing: `blocks` through station → campus → medical.
3. Assets: the two finishes + CREDITS.txt.
4. Shell rewrite (section 3) + entrance doors (D1).
5. Ground floor interior (section 4) incl. bed builder (section 6)
   and staff (section 7).
6. Core (section 5) + upper floor (section 8).
7. `medical-test.mjs` (section 12) + layout.mjs sync.
8. HANDOFF.md entry. Device check list to Laban in his format
   (link, what changed, what's next).

**Out of scope for this build:** item 38 (remove the giant
directional signboards base-wide — a separate small campus.mjs
job, not part of the Medical module), upper-floor traversal
(engine work), unique face geometry (extra head models —
section 14), any other building.

## 14. Honest limits

- Floor 2 is built, dressed, staffed and lit but **not walkable**;
  the stair and elevator are geometrically and collisionally
  correct and wait on an engine floor-height system that does not
  exist yet anywhere in the game.
- Mirrors ARE live planar reflections in this build (Reflector,
  512×512, at most two in Medical — sections 4.6 and 8). If the
  frame budget ever forces the polished-panel fallback, that is
  a recorded downgrade with numbers in the shift log and
  HANDOFF.md, not a silent one; until such a record exists,
  panels in place of reflectors would be a defect.
- Faces vary by skin tone, hair, facial hair and accessories
  (section 7) but share one base head geometry. Unique face
  geometry needs additional head models the repo does not have;
  that is a known limit, logged here on purpose.
- The sliding entrance follows the entry.mjs pattern; its tick is
  driven from the campus update with the camera as the player
  proxy, so doors also respond when the drone/top-down camera
  passes — harmless, and noted so nobody "fixes" it blind.
