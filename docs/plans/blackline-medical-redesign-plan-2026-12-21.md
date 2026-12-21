# BLACKLINE Medical — Complete Redesign Plan (Shift 11, plan & prep)

Prepared December 21, 2026 by Bob (driver, plan only). Implementation is
handed to the second driver (cloud Claude Code) from this document.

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

Measured: the plaster finish varies ~2 of 255 luminance levels across
its map; brick varies 39. Most campus surfaces are effectively flat
color with a normal map, which is why walls and props read as stone
or plastic at walking distance.

- Re-bake every finish in `dist/finishes/` (cast, plaster, ceramic,
  whitetile, terrazzo, largetile, oakveneer, rib, rift, rolled,
  rubber) so the diffuse map carries real tonal range: target a
  luminance spread of at least ~25–40 levels across each 1K map
  (brick's 39 is the in-repo reference), with the variation at the
  material's real scale (aggregate in concrete, grain in oak, grout
  and per-tile tone shift in tile), not noise sprayed on top.
- Keep the existing finish profiles in `dist/finishes.mjs` (physical
  repeats stay); only the maps change. Any finish whose source is a
  Poly Haven CC0 set may be re-downloaded at 1K and re-processed;
  record the source in CREDITS.txt as today.
- Acceptance: a histogram check per map (script it, print the
  5th–95th percentile luminance spread); no shipped finish under
  ~20 levels of spread.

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

### F3. The game renders at ~20% of native pixels — raise the pixel ratio

The single biggest cause of the base-wide blur in Laban's
screenshots: the renderer's effective pixel ratio on his iPhone puts
out roughly a fifth of the device's native pixels, so every texture,
however good, arrives smeared. This is a renderer setting, not an
asset problem.

- Find the current cap (adaptive resolution in `dist/game.mjs` /
  `dist/weather.mjs`) and raise the device pixel ratio ceiling in
  steps, measuring on the frame budget below. Target: Quality mode
  at or near native DPR on iPhone Pro Max class hardware; Performance
  mode keeps a lower cap.
- Budget guardrails (feature list items 378–387): stable 30 fps
  Quality / 60 fps Performance while moving through interiors. The
  headroom for this step is bought by F4, not by hope: land F4
  first, then raise DPR until the frame budget is met, and record
  the final caps in HANDOFF.md.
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
- Target: plaza draw calls under ~600 with no visual change, verified
  by a before/after count printed from the renderer info at spawn,
  Staff Lot included (AGENTS.md standing check).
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
    RECOVERY (16.38, 15.87) r2.18; TRIAGE (23.41, 18.02) r1.71;
    CONSULT (23.42, 14.77) r1.64.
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
- **CHECK IN sign: double-sided.** A 1.6×0.4 dark panel hung over
  the desk on two steel rods from the ceiling (rods at x 16.9 and
  18.3, from y 3.3 to panel top 2.86), canvas text on BOTH faces
  (two sign planes back to back, or one box with the canvas
  material on both large faces). Never a single-sided plane.
- Status board: keep the live board on the break-room south wall
  at (14.7, 2.0, z 19.64), framed with the accent surround as
  today. It is a system surface (`recovery()`), do not restyle its
  canvas layout.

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
- Crutches fixture (`vintage_crutches_01`) leaning by the bay
  entrance. Corpsman figure at (13.9, 15.78) as today.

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
  rod), framed mirror above each (gloss panel; the base reflection
  system is not per-fixture — a polished dark panel is the honest
  in-engine mirror, same as the barracks washroom).
- Paper dispenser + bin boxes by the door.

### 4.7 Staff break room (x 13.6..16.9, z 15.5..19.6) — door D6 at x 15.9

- Table (15.2, 17.4) 1.3×0.8 with 3 chairs; counter along the
  north wall with thermos fixture, microwave (0.5×0.35×0.3 box +
  dark door inset) and mugs; fridge (16.55, 16.2) 0.65×0.6×1.7
  with handle rod; a corkboard (oak panel + 4 paper squares) on
  the west wall. STAFF sign over the door on the lobby side.

### 4.8 Treatment room (x 16.9..21.3, z 11.3..15.4) — door D2 at x 18.2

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
- **Stair:** straight flight along the east wall, width 1.25
  (x 28.6..29.85), rising northward from z 24.55 (floor) to
  z 19.05 at FY. 22 risers × 0.173 = 3.8; tread 0.29; solid
  stringer and closed risers (a hospital stair is not floating
  treads — correction 35), steel handrail both sides (wall rail
  at 0.9, balustrade on the open side), each tread a box with a
  per-tread barrier strip registered in `blocks` (data correct;
  traversal still engine-gated, see section 2). Under-stair
  cupboard: closed leaf D10 on the flight's west face with
  collider, cleaning props inside not required (door stays shut).
- **Elevator:** shaft x 24.75..26.75, z 20.3..22.7, full height
  both floors, walls `rb()`; cab interior visible at ground floor
  (walls, ceiling light panel, handrail at 0.9, floor = clinictile);
  sliding door panels (2×0.6) rendered closed at ground and upper
  floor on the shaft's west face, colliders = the shaft wall line.
  Call buttons (small steel plate + dot) beside each door.
  ELEVATOR signage over both doors. The shaft is a correct room;
  riding it waits on the same engine floor system as the stair.
- **Upper arrival:** the upper slab has a well opening over the
  flight (x 28.4..29.9, z 18.8..24.9); railing (steel posts +
  glass panel, as the current gallery) along the well's west edge
  on the upper lobby floor and across its north end, with a gap
  at the arrival (z 18.8..19.6, x 28.4..29.9 step-off westward
  onto the gallery floor). STAIRS / WARD 2 sign at the arrival.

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

## 8. Upper floor (FY = 3.8) — room by room

Slab pieces: north plate (x 10..30, z 11..15.4); gallery plate
(x 10..28.4, z 15.4..19.6); east plate (x 23..28.4, z 19.6..24.9)
with the elevator shaft hole (x 24.75..26.75, z 20.3..22.7) and
the stair well (section 5). Gallery railing + glass along z 19.6
for x 10..23 overlooking the lobby atrium (as today).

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

Notes for the implementer: both were downloaded and visually
inspected during planning (Tiles141 = worn large-format stone-look
tile, reads as a real clinic floor at 0.4 m tiles; Fabric086 = plain
tight-weave fabric, takes a tint cleanly). ambientCG's `get?file=`
endpoint returns an empty body without a browser User-Agent header;
send one. 1K JPG sets only — two sets ≈ +2–3 MiB GPU, negligible
against the ~660 MiB texture budget. Add both to CREDITS.txt in
the ambientCG style. Kenney.nl returned 403 to this VM and no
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
| D8 | Elevator, shaft west face, both floors | 1.2 | Closed sliding panels; collider = shaft wall |
| D9 | Upper consult rooms, z=15.4 at FY | 1.0 ea | Gaps with leaves open |
| D10 | Under-stair cupboard | 0.8 | Closed leaf + collider (scenery) |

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
   boxes exist in `blocks` with `automatic:true`.
3. **No floating props:** every furniture audit entry has
   baseY == its floor (0 or FY) within 0.02, or mounted=true with
   a wall within 0.35 m. (Catches corrections 26/32/33/35.)
4. **Signs:** the CHECK IN sign audit entry has faces=2; hanging
   signs have support rods; no signSurface plane is used
   single-sided for a hanging sign.
5. **Stair data:** 22 risers, tread depth 0.29±0.01, a barrier
   strip per tread, handrails both sides.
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
(engine work), mirrors with true reflections, any other building.

## 14. Honest limits

- Floor 2 is built, dressed, staffed and lit but **not walkable**;
  the stair and elevator are geometrically and collisionally
  correct and wait on an engine floor-height system that does not
  exist yet anywhere in the game.
- Mirrors are polished panels, not live reflections.
- The sliding entrance follows the entry.mjs pattern; its tick is
  driven from the campus update with the camera as the player
  proxy, so doors also respond when the drone/top-down camera
  passes — harmless, and noted so nobody "fixes" it blind.
