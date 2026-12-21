# BLACKLINE Graphics & Texture Audit — 2026-12-21

Read-only audit of `~/workspace/fob-browser-game/dist/` (51 `.mjs` modules, 166 JPG/PNG/WebP texture files, 49 GLBs). No game files were edited. Ground truth for failures is the owner's iPhone grades (Staff Lot asphalt, exterior slats, gym mat, pickup, showroom-clean floors/roads), not builder reports.

**Headline:** The game does not lack textures. It has three parallel texture libraries (`materials/`, `ridge/`, `finishes/`), diffuse + OpenGL normal pairs almost everywhere, and a tracked live texture footprint of **635.92–646.59 MiB** (HANDOFF.md, Chromium SwiftShader estimate, includes GLB textures and render targets). What it lacks is (1) any roughness/metalness/AO variation maps on architectural surfaces, (2) physical texture scale on most surfaces, and (3) correct material assignment in several high-screen-time places — plaster standing in for aircraft paint and glass, denim standing in for rugs, mats, tarps and human clothing, and a people pipeline that ships with metalness 0.86. The 2/10 read is a material-correctness problem, not a texture-count problem.

---

## 1. How materials are actually built (three systems)

| System | Entry point | Used by | Maps | Scale method |
|---|---|---|---|---|
| A. Legacy color-code builder | `dist/material.mjs` `build()` / `surface()` / `finishMat()` | `game.mjs` only (Cedar House mission, gun, humans) | diffuse + normal from `materials/` (12 sources), scalar roughness/metalness per source | Per-face UV = dimension ÷ `repeat`, where `repeat` is a hand-picked constant per color code (1–5) |
| B. Named-material builder | `dist/station.mjs` `mat(name, color, roughness, metalness)` + `B()` box builder | Everything in the FOB: `station.mjs`, `campus.mjs`, and all room modules (`quarters`, `galley`, `training`, `admin`, `command`, `logistics`, `service`, `plaza`, `airfield`, `vehicles`) | diffuse + normal from `ridge/`, `materials/` (`@` prefix), or `finishes/` | Physical repeats **only** for the 5 finish types in `finishes.mjs`; everything else gets a generic UV divisor: **3.5 m** per tile (block walls 1.72 m, brick 2.04 m) regardless of what the texture depicts |
| C. Ground shader | `dist/weather.mjs` `surf` + `onBeforeCompile` | The entire 140×116 m campus ground plane | `finishes/course_diff/nor_gl` diffuse+normal, plus `ridge/markings.png`, `ridge/occlusion.jpg` (baked AO), `ridge/cracked_concrete_02_diff` (flake), `ridge/hangar_concrete_floor_diff` (grit) sampled in shader | diffuse tile = **2.8 m** (`repeat.set(140/2.8, 116/2.8)`) |

Supporting pieces: `finishes.mjs` (physical-repeat profiles + two shader treatments: cast-concrete pour variation/grime skirt/form ties, and rift wood board seams), `slats.mjs` (HQ exterior fins), `epdm.mjs` (gym track, procedural canvas), `wear.mjs` (Motor Pool floor stain field, canvas), `truck-finish.mjs` (pickup paint/tire/lens shader work), `mirror.mjs` + `weather.mjs` (384–576 px mirror render target composited into the ground shader for reflections), `crew.mjs`/`outfit.mjs` (people), `fixtures.mjs` (draft GLB props).

### Texture libraries on disk

| Library | Pairs/files | Resolutions | Notes |
|---|---|---|---|
| `dist/materials/` (System A + skies + env) | 12 diffuse/normal pairs + 3 skies + `reflection.jpg` env | pairs 640² or 1024²; skies 3072×1536 | ≈149 MiB RGBA+mips if all loaded |
| `dist/ridge/` (Poly Haven CC0, System B) | 18 pairs + skies/AO/markings | pairs 768² or 1024²; `dusk.jpg` 4096×2048 (≈42.7 MiB alone) | ≈227 MiB if all loaded |
| `dist/finishes/` (procedural bakes from `bake-finishes.py`) | 6 pairs: `cast`, `course`, `rift`, `ceramic`, `rib`, `rolled` | diffuse up to 1536² (`cast`, `course` ≈12 MiB each); normals 1024² or smaller (mismatched sizes, see §3) | ≈65 MiB if all loaded |
| GLB prop textures (`dist/*_01/`, `dist/naval/props/`, `dist/field/`) | diffuse + normal + **ARM** (AO/roughness/metalness) per prop | files named `1k` are actually **512×512** | The only true roughness/AO maps in the game, and they belong to small props |

### The single biggest structural gap

**No architectural material in the game has a roughnessMap, metalnessMap, or aoMap.** Grep across all 51 modules: `roughnessMap`/`metalnessMap`/`aoMap` appear **zero times** outside GLB-embedded prop textures. Every wall, floor, road and vehicle panel gets one scalar roughness and one scalar metalness for the whole surface. That is why surfaces read flat and uniform even where the diffuse is good: light response cannot vary across a panel. The codebase compensates with `onBeforeCompile` shader patches (ground, cast concrete, masonry patina in `station.mjs`, truck finish) — effective but one surface at a time.

---

## 2. (a) Current texture coverage by surface class

| Surface class | Where defined | Diffuse | Normal | Rough/Metal/AO maps | Scale control | Verdict |
|---|---|---|---|---|---|---|
| Campus ground / roads / Staff Lot | `weather.mjs` `surf` (`finishes/course`) | Yes 1536² | Yes 1024² (size mismatch) | None; wetness/reflection faked in shader via mirror RT + `wet` uniform | 2.8 m tile | Best-worked surface in the game; still device-graded "dark and flat at distance" after the dry-out fix |
| Exterior walls (brick, block, plaster) | `station.mjs`: `brick_wall_02`, `concrete_wall_004`, `plastered_wall_02` + patina shader patch | Yes 1024² | Yes | None | Brick 2.04 m, block 1.72 m divisors; plaster generic 3.5 m | Patina patch (dirt streaks, plinth splash, runoff) is good; plaster at 3.5 m is stretched (see §3) |
| Exterior wood slats / HQ fins | `slats.mjs` over `station.mjs` `oak` (`finishes/rift`) | Yes | Yes | None | Hand-set UVs (grain ÷0.58 / ÷2.74) + vertex-color sun bleach | Device-graded **flat and repetitive** — two segments per fin from one sheet, tint variation only |
| Corrugated cladding / roofs | `station.mjs` `clad`, `roof` (`materials/corrugated_iron_02` via `finishes/rib` profile) | Yes 640² | Yes | None | rib profile 2.4×1.2 m | Lowest-res exterior texture (640²) on some of the largest wall areas (hangars) |
| Interior floors — concrete | `smooth_concrete_floor`, `concrete_floor_02`, `concrete_panels` → all render `finishes/cast` | Yes 1536² | Yes 1024² | None | cast profile 2.56 m, with pour/grime shader | Good system, but three different named concretes collapse to one look |
| Interior floors — tile | `galley.mjs` `large_floor_tiles_02` (ridge), `long_white_tiles` → renders `finishes/ceramic`; `quarters.mjs` `terrazzo_tiles` (ridge) | Yes 768² | Yes — but `terrazzo_tiles_nor_gl.jpg` is **6.8 KB**, effectively a flat normal map | None | large tiles + terrazzo: generic 3.5 m divisor; ceramic profile 2.4×1.2 m | Terrazzo is diffuse-only in practice; large floor tiles at 3.5 m divisor read oversized |
| Interior floors — wood | `oak_veneer_01` + `@old_wood_floor` → both render `finishes/rift` | Yes 1024×2048 | Yes 768×1536 | None | rift profile 1.28×3.2 m + board-seam shader | Two different woods, one texture; fine system, over-reused (desks, floors, fins, tables) |
| Gym floor | `training.mjs:69` `rubber_tiles` (ridge) tinted `0x737f87` | Yes 768² | Yes 768² | None | Generic 3.5 m divisor on an 11.8×14 m room | Device-graded **"blue denim"** family of problems: blue-grey tint + wrong scale + the denim/leather substitutions below |
| Gym track | `epdm.mjs` procedural canvas 1024² | Canvas only | **None** (self-bump only, `bumpScale .00065`) | None | UV ÷1.53 m | Flat procedural noise; no real normal map |
| Gym equipment | `training5.mjs`: `rubber` and `vinyl` are both `@fabric_leather_01` (leather!) tinted dark/blue | Yes (wrong texture) | Yes (wrong texture) | None | System B generic | Leather grain on treadmill belts, pads, vinyl — wrong material family |
| Rugs, linens, tarps, mats, clothing (System B) | `campus.mjs` `rug`, `linen`; `training.mjs` `canvas`, `khaki`, `gray`; `command.mjs` `matting`; `vehicles.mjs` `olive` — **all `@denim_fabric`** | Yes (denim) | Yes (denim) | None | Generic 3.5 m / System A human repeat 0.75 | The denim weave is the most over-used texture in the game; this is the literal source of the "blue denim" gym read and flat interiors |
| Vehicles — pickup (CO truck) | `field/pickup.glb` (bake: `bake-pickup.mjs`) + `truck-finish.mjs` | **No diffuse map at all** — vertex colors per panel | From GLB | None | n/a | Paint = flat vertex color + clearcoat 0.31 (Marine blue only) + procedural dust/skirt/lens shader patches. Device-graded **toy-grade: flat bright finish, ring-like headlights**. The lens look is drawn by the `optics` shader block in `truck-finish.mjs`, not by a texture |
| Vehicles — helicopter, LTV, aircraft | `vehicles.mjs`: `navy`, `carbon`, `teal`, window mats are all `@grey_plaster` tinted | Yes (plaster!) | Yes (plaster) | None | Generic | Plaster texture as aircraft paint; saved only by dark tints. Windows get `envMapIntensity 1.41` |
| People | `crew.mjs` `asset()` (GLB) + `outfit.mjs` | GLB-embedded | GLB-embedded | GLB ARM | n/a | **`asset()` sets `roughness=.94, metalness=.86` on every character model.** `outfit.mjs uniform()` corrects this to metalness .055 / roughness .86 for only 3 ids (`raven`, `jump`, `sand`); all other operators/NPCs (guard, civ, generaux, pilot, etc.) keep metalness 0.86 — a metallic sheen on skin and cloth at conversational distance (violates item 373) |
| Glass (all buildings) | `command.mjs pane`, `galley.mjs glazing`, `quarters.mjs pane`, `training.mjs glass`, `logistics.mjs glass`, `game.mjs glass`, `station.mjs glass` | **Flat color, no map** (station's glass reuses grey_plaster diffuse as a tint carrier) | None | None | n/a | Seven separate flat-color glass definitions, inconsistent opacity/roughness (.095–.23), no shared standard |
| Small hard-surface props (System A) | `material.mjs finishMat('steel'/'paint'/'tire')` | Procedural canvas 512² noise | bumpMap = same canvas (tires only) | None | n/a | Acceptable at prop scale; the canvas detail texture is also the *only* texture on lens material in System A |
| Terrain / rock | `station.mjs` `rock` = `rock_face_03` | Yes 1024² | Yes | None | repeat 19×19 over the whole terrain mesh | One rock tile stretched across all mountains; vertex-color tint does the variation |
| Trees | `station.mjs` `evergreen` | `ridge/firs.webp` billboard crosses, `MeshBasicMaterial`, alphaTest .46 | None | None | 3 atlas slices | Flat unlit billboards; acceptable at distance, dead at mid-range |
| Skies | `weather.mjs` dome shader blends `qwantani_night`, `ridge/clouds.jpg`, `ridge/dusk.jpg` | Yes | n/a | n/a | n/a | `dusk.jpg` is 4096×2048 ≈ 42.7 MiB GPU — the single largest texture in the game |

**Flat color with no map at all (worst offenders by screen time):** (1) all glass panes campus-wide; (2) the pickup's paint (vertex color only — the most-inspected vehicle in the game, items 081–085); (3) `entry.mjs` stripe/rail at South Gate; (4) `outfit.mjs parts()` fittings (vertex colors only — buckles, pouches, kit on every operator, close to camera); (5) emissive panels (`MeshBasicMaterial` hot/cool/ruby in `station.mjs`) — intentional, fine.

---

## 3. (b) Texture scale consistency

Physical repeats exist **only** in `finishes.mjs`, for 5 profiles covering 9 named materials:

| Profile | Physical size | Applied to |
|---|---|---|
| `cast` | 2.56×2.56 m | smooth_concrete_floor, concrete_floor_02, concrete_panels, chipped_concrete |
| `rift` | 1.28×3.2 m | oak_veneer_01, @old_wood_floor |
| `ceramic` | 2.4×1.2 m | long_white_tiles |
| `rib` | 2.4×1.2 m | @corrugated_iron_02 |
| `rolled` | 0.72×0.72 m | rolled (steel plate) |

Everything else in System B uses the `B()` fallback in `station.mjs`: UV = dimension ÷ **3.5** (block 1.72, brick 2.04). Specific mis-scales at walking distance:

1. **`plastered_wall_02` at 3.5 m** — a fine plaster texture stretched over a 3.5 m tile; reads as featureless wash. Worst on HQ/Operations long walls.
2. **`large_floor_tiles_02` at 3.5 m** (`galley.mjs:90`, mess hall floor 18×14 m) — the source is a large-format tile sheet; at a 3.5 m divisor the tiles land far larger than any real floor tile and the grout rhythm is wrong.
3. **`rubber_tiles` at 3.5 m** (`training.mjs:69`) — gym floor tiles read several times too big, compounding the blue tint problem.
4. **`terrazzo_tiles` at 3.5 m + flat normal** — scale wrong and relief absent; medical floor (item: Medical is destination 09) reads as printed linoleum.
5. **`rock_face_03` repeat 19×19** across the entire terrain mesh (`station.mjs:140`) — one 1024² rock tile for every mountain face; repetition visible from the drone view (item 044 check).
6. **System A (`material.mjs`) human repeat 0.75** — denim texture tiled at 0.75 m across body parts in `game.mjs`; weave scale is garment-wrong and it is the same texture as the FOB rugs.
7. **System A ground repeat 5** for color `0x545658` (asphalt_03 at 5 m) vs System B ground tile 2.8 m vs `asphalt_06` (ridge, 1024²) **never referenced by any module** — three asphalt answers, none authoritative. The campus ground is not asphalt at all; it is `finishes/course` (aggregate).
8. **Diffuse/normal resolution mismatches** in `finishes/`: `course` diffuse 1536² vs normal 1024²; `cast` diffuse 1536² vs normal 1024²; `rift` diffuse 1024×2048 vs normal 768×1536. Normals soften exactly where the ground and concrete need relief most.
9. **Anisotropy is inconsistent:** System B textures load through `weather.mjs texture()` at anisotropy **6**; System A at **4**; sign canvases at 8. Grazing-angle ground/wall sharpness (the "dark and flat at distance" complaint) is partly an anisotropy story, and 4–6 is low for a 140 m ground plane viewed at eye level.

---

## 4. (c) Draft material library (items 394–395) — located, and a surprise

The seven Poly Haven pairs are **not** in a separate draft folder. They live in the live build at `dist/ridge/`: `large_floor_tiles_02`, `long_white_tiles`, `oak_veneer_01`, `painted_plaster_wall`, `rubber_tiles`, `smooth_concrete_floor`, `terrazzo_tiles` (each `_diff` + `_nor_gl`, 768²). The preserved draft tree is `~/workspace/fob-browser-game/work-in-progress/dist/` (53 files; its README confirms the seven pairs and the 26 GLB props in `dist/naval/props/`).

**Surprise finding:** three of the seven are shadowed. Because `station.mjs mat()` routes any name with a `finishType()` to `finishes/<profile>` instead of `ridge/<name>`:

| Draft pair | Actually rendered today | Status |
|---|---|---|
| large_floor_tiles_02 | ridge original | Live (mess hall floor) — mis-scaled, §3.2 |
| long_white_tiles | `finishes/ceramic` (procedural) | Ridge original **never fetched** |
| oak_veneer_01 | `finishes/rift` (procedural) | Ridge original **never fetched** |
| painted_plaster_wall | ridge original | Live (barracks/medical walls, `quarters.mjs`) — generic 3.5 m scale |
| rubber_tiles | ridge original | Live (gym floor) — mis-scaled + blue tint |
| smooth_concrete_floor | `finishes/cast` (procedural) | Ridge original **never fetched** |
| terrazzo_tiles | ridge original | Live (medical floor) — flat normal map |

So the draft library is already the right replacement stock; it is just not wired as itself. What each pair should replace:

- **large_floor_tiles_02** → keep on mess hall floor, add a physical profile (≈2.4 m) instead of the 3.5 m divisor; also the natural fit for Medical reception and Briefing floors, which currently use cast concrete.
- **long_white_tiles** (ridge original) → showers/washrooms in Barracks and Medical (`quarters.mjs` already calls the name for the medical wet area but gets `finishes/ceramic`); A/B against ceramic on device and keep one.
- **oak_veneer_01** (ridge original) → captain's office and briefing woodwork, where `finishes/rift` currently does floors, desks, tables *and* the HQ fins; separating office wood from floor wood kills the "same wood everywhere" read.
- **painted_plaster_wall** → HQ/Operations/Briefing interior walls, replacing `@grey_plaster` tints (System B currently uses grey plaster for walls, glass tint, brass, zinc, acoustic panels and aircraft paint).
- **rubber_tiles** → gym floor with a physical profile (≈1.2 m) and a neutral tint instead of `0x737f87`.
- **smooth_concrete_floor** (ridge original) → Staff Lot and aprons if the owner wants a true poured-concrete read distinct from the `course` aggregate ground; otherwise delete the dead files (see fix 15).
- **terrazzo_tiles** → Medical floor, but only after its normal map is replaced — the current `_nor_gl` is 6.8 KB of near-flat blue.

Dead weight on disk (never fetched by the live build): `ridge/asphalt_06_diff/nor_gl`, `ridge/oak_veneer_01_*`, `ridge/long_white_tiles_*`, `ridge/smooth_concrete_floor_*`, `materials/kloofendal_48d_partly_cloudy_puresky_sky.jpg`, `materials/qwantani_sunset_puresky_sky.jpg`.

---

## 5. (d) Top 15 graphics fixes, ranked by visual impact per unit of performance cost

Each is sized as one driver-loop micro-edit: one file, one material or surface. Perf cost assumes no new textures unless stated.

1. **People metalness 0.86 → cloth/skin values.** `crew.mjs asset()`: the blanket `m.metalness=.86` applies to every character GLB; `outfit.mjs uniform()` only rescues 3 ids. Set per-load defaults to roughness .9 / metalness .05 and let `uniform()` refine. *Impact: every person at conversational distance (item 373). Cost: zero.*
2. **Kill the denim monoculture.** `campus.mjs` (`rug`, `linen`), `training.mjs` (`canvas`, `khaki`, `gray`), `command.mjs` (`matting`): all are `@denim_fabric` in different tints. Swap rug/linen to `@fabric_leather_01`-free alternatives already on disk (`materials/fabric_leather_01` is wrong too — use `ridge/painted_plaster_wall` for acoustic/matting and keep denim only where a tarp is actually meant). One module per edit. *Impact: barracks, briefing, armory interiors stop reading as jeans. Cost: zero (textures already loaded).*
3. **Gym floor: physical scale + neutral tint.** `training.mjs:69`: give `rubber_tiles` a `finishes.mjs` profile (≈1.2 m) and change tint `0x737f87` → neutral grey. *Impact: closes the device-graded gym floor failure at its root (scale + blue). Cost: zero.*
4. **Gym equipment off leather.** `training5.mjs`: `rubber` and `vinyl` are `@fabric_leather_01`. Point `rubber` at `ridge/rubber_tiles` and `vinyl` at `@grey_plaster` with high roughness as a stopgap. *Impact: every treadmill/pad/belt in the gym. Cost: zero.*
5. **Terrazzo normal map.** Replace `ridge/terrazzo_tiles_nor_gl.jpg` (6.8 KB, flat) with a real normal derived from its diffuse (offline bake, same 768² size), and give terrazzo a finishes profile. `quarters.mjs` medical floor. *Impact: Medical stops reading as print. Cost: one texture swap, same memory.*
6. **Large floor tiles physical profile.** Add `large_floor_tiles_02` to `finishes.mjs` types (≈2.4 m) so `galley.mjs:90` stops using the 3.5 m divisor. *Impact: the largest interior floor in the game. Cost: zero.*
7. **Plaster wall scale.** Add `plastered_wall_02` to the finishes profile table (≈2.0 m) or change its `B()` divisor from 3.5 to ~2.0 in `station.mjs`. *Impact: every long exterior wall. Cost: zero.*
8. **Glass: one shared material.** Consolidate the seven flat glass definitions (`station`, `command`, `galley`, `quarters`, `training`, `logistics`, `game`) into one tinted material with the `grey_plaster` normal map at low intensity for surface variation, roughness .12, consistent opacity. One module per edit, `station.mjs` first. *Impact: every window on campus, HQ glazing especially (items 034, 040). Cost: zero.*
9. **Aircraft off plaster.** `vehicles.mjs`: `navy`, `carbon`, `teal` are `@grey_plaster`. Point them at `@metal_plate` (already in `materials/`, 640²) with the existing tints/roughness. *Impact: helicopter and LTV read as painted metal, not stucco. Cost: zero.*
10. **Pickup paint depth.** `truck-finish.mjs`: the Marine-blue branch already adds clearcoat .31; extend the existing `paint` shader block with a subtle orange-peel normal perturbation (procedural, no texture fetch — the file's own header constraint) and deepen the belt-line vertex tint contrast from `bake-pickup.mjs` values. *Impact: the CO truck, the single most-graded object (items 081–085). Cost: zero textures, small shader cost.* ⚠ Lens/headlight shape is geometry + the `optics` block — see §6.
11. **Slat repetition break.** `slats.mjs`: fins currently cut 2 segments from one oak sheet with tint jitter. Rotate/mirror the UV sample per segment (offset already randomized; add a 180° flip on alternate fins) and widen the tone range. *Impact: HQ facade, device-graded flat/repetitive. Cost: zero.*
12. **Ground anisotropy + normal match.** `weather.mjs texture()`: raise anisotropy 6 → 8 for the ground's `course` pair only, and re-bake `finishes/course_nor_gl` at 1536² to match its diffuse (via `bake-finishes.py`). *Impact: Staff Lot/apron "dark and flat at distance." Cost: +~7 MiB GPU for the larger normal; anisotropy is free on this class of GPU.* ⚠ See §6 perf note.
13. **Corrugated at 1024².** `materials/corrugated_iron_02` is 640² and covers hangar walls/roofs via the `rib` profile. Re-source or upscale-bake to 1024² with a matching normal. *Impact: Hangar 05 and Motor Pool, the largest wall areas (item 371: rear hangar = HQ standard). Cost: +~6 MiB GPU.*
14. **Terrain rock variation.** `station.mjs:140`: add a second `rock_face_03` sample at a different repeat (e.g. 7×7) blended by height in the existing vertex-color pass, or at minimum drop repeat 19→11 and darken the tint range. *Impact: drone/overview shots (item 044). Cost: zero if reusing the loaded texture.*
15. **Delete or wire the dead textures.** Remove from the repo (or actually load) the never-fetched files listed in §4 — `ridge/asphalt_06` pair, the three shadowed ridge pairs, and the two unused skies (`kloofendal`, `qwantani_sunset`). *Impact: no visual change; cuts repo/download weight and ends the three-asphalts confusion. Cost: negative.* ⚠ Do this only after fixes 5–7 decide which ridge originals become live.

### Performance-budget flags (items 378–387)

- **Texture memory is already at the line.** HANDOFF tracks 635.92 MiB (Phase 5) → 646.59 MiB (correction QA) against the ~660 MiB working cap, measured on SwiftShader — the owner’s phone number is unverified. Fixes 12 and 13 add ≈13 MiB combined; everything else in the top 15 is memory-neutral. Do not add any new 2048² texture without removing one of the dead files in fix 15.
- **`ridge/dusk.jpg` (4096×2048, ≈42.7 MiB)** is the largest single texture and it is a sky. Halving it to 2048×1024 would free ≈32 MiB — more than fixes 12+13 cost — but sky quality at Golden Hour is owner-loved (item 372); this is a trade to put in front of him, not to take silently.
- **The ground mirror render target** (`weather.mjs`, 384–576 px, re-rendered on camera move) is the main per-frame cost behind the wet/reflection look. Any fix that increases `wet` coverage or mirror resolution risks the 30 fps Quality floor; none of the top 15 does.
- **Shadow map** is a single 2048² directional cascade over a 176 m ortho box, updated on a throttle (135–1600 ms). Contact-shadow quality at walking distance is limited by texel size (~8.6 cm/texel), which no texture fix changes — see §6.
- **`onBeforeCompile` shader patches are accumulating** (ground, cast, masonry patina, truck ×3, uniforms ×3, EPDM, service floor). Each new patch is a new program variant; fixes should prefer material/UV changes over new shader patches where possible.

---

## 6. (e) What code cannot judge — needs the owner's iPhone

Per the standing rule, none of the following can be signed off from this audit or from Chromium:

1. **Staff Lot / apron at distance after fix 12** — "dark and flat at distance" was a device grade; anisotropy and normal changes must be re-graded at the Staff Lot spot, standing and from the drone.
2. **Pickup headlights** — the ring-like read is geometry (torus/rim construction in `bake-pickup.mjs`) plus the `optics` shader in `truck-finish.mjs`. Code shows the construction; whether it still reads as rings is a device call, front three-quarter, day and dusk.
3. **Pickup paint after fix 10** — clearcoat + vertex tint can only be judged on device against items 081–085 (owner photos of the real Silverado are still the missing reference, item 085 CHECK).
4. **People after fix 1** — metalness change is certain in code; whether faces/kit read "convincing at conversational distance" (item 373) is his call, in the Captain's Office and Briefing Room light.
5. **Gym after fixes 3–4** — floor scale, track (`epdm.mjs` has no normal map at all; whether it still reads cheap is a device judgment), and equipment materials, at the gym door and mid-room.
6. **Contact shadows under props and vehicles** — shadow texel size (~8.6 cm) plus blob shadows (`crew.mjs contact()`) plus baked ground AO (`ridge/occlusion.jpg`) layer together; floating-prop checks (item 044) are walk-around judgments.
7. **Frame rate and heat with fixes 12–13 applied** — SwiftShader numbers in HANDOFF explicitly do not establish phone performance (item 383). 30 fps Quality / 60 fps Performance must be re-measured on the iPhone 18 Pro Max during a sustained walk + drone pass (item 385).
8. **Golden Hour** — protected and byte-identical through every campaign so far; any ground/sky change (fixes 12, 15, the dusk.jpg trade) must be re-verified at 17:34 on device before it counts.

---

## Appendix: module → material responsibility map

- `material.mjs` — System A (game.mjs/Cedar House only): 12 `materials/` sources, color-code heuristic, `finishMat` canvas detail for steel/paint/tire/lens.
- `station.mjs` — System B core: `mat()`/`B()`/`put()`, all campus shell materials, masonry patina patch, terrain, trees, flag.
- `finishes.mjs` — physical repeats (5 profiles), cast + rift shader treatments, `finishUV`/`variant`.
- `weather.mjs` — ground plane + shader, skies, env map, mirror RT, room-lighting shader patch, shadow config.
- `campus.mjs` — room dispatch; denim rug/linen; gravel.
- `quarters.mjs` — barracks/medical: painted_plaster, oak/rift, long_white_tiles, terrazzo.
- `galley.mjs` — mess hall: cast floors, large_floor_tiles, long_white_tiles splashback, flat glazing.
- `training.mjs` / `training5.mjs` — gym/armory/lockers: rubber_tiles floor, denim canvas/khaki, leather-as-rubber equipment.
- `admin.mjs` / `command.mjs` / `service.mjs` — HQ wings: cast/oak, flat pane glass, grey_plaster for brass/zinc/acoustic/membrane.
- `logistics.mjs` — motor pool: cast floor + `wear.mjs` stain field, painted_metal_shutter zinc, flat glass.
- `vehicles.mjs` — helicopter/LTV/aircraft: grey_plaster family. `truck-finish.mjs` + `field/pickup.glb` — the CO truck.
- `crew.mjs` / `outfit.mjs` / `footwear.mjs` / `gait.mjs` — people: GLB materials, the metalness .86 default, canvas camo pattern for 3 uniform ids, blob contact shadows.
- `epdm.mjs` — gym track (canvas, no normal). `slats.mjs` — HQ fins. `plaza.mjs` — grass (vertex colors, roughness .91, no map) and gravel.
- `fixtures.mjs` — draft GLB props (`naval/props/`, 26 models with real ARM textures at 512²).
