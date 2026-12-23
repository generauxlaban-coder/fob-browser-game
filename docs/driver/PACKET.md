# BLACKLINE — Claude Code Driver Packet

You are the frontier driver for BLACKLINE's visual and design work. This packet is self-contained: everything you need to start producing is here. The repo is `~/workspace/fob-browser-game`. Read the repo's `HANDOFF.md`, `ROADMAP.md`, and `AGENTS.md` before your first edit; where this packet and those files disagree, this packet is newer and wins.

## 1. The job: HQ Plaza quality plan

Laban (the owner) recorded a 27-second gameplay video at HQ Plaza / East Campus on Dec 22, 2026 and graded the game against the quality of modern one-prompt demo games: "we ain't there or nowhere near there." The full graded plan is `~/workspace/proactivity/blackline-quality-gap-plan-2026-12-22.md`. Read it. Summary:

**The evidence (from his video frames):** the plaza road is one flat asphalt sheet edge to edge, no breakup, no patches, no wear, showroom-clean lane paint. The HQ building is a box with a finish on it: flat facade, no depth at the entries, a flat green strip for an awning. The glass is large and clean but the interiors behind it read empty and pale. Foreground operators read plastic: flat material, no fabric or gear variation, near-identical figures; a scrubs figure is one flat color. Sidewalks and curbs are flat gray bands with no joints or grime. Nothing lives in the space: no props, clutter, or signage detail.

**The diagnosis (in the order it costs us):** (1) builders work blind, graded only when Laban walks the build on his iPhone, one walk per cycle instead of ten renders per cycle; (2) surfaces have no second layer: the Warzone read comes from material breakup at three distances (macro variation, mid detail, close detail) and our ground and facades have one layer; (3) spread too thin: nine buildings got partial passes, so everything sits at the same flat level and no single area has ever been taken all the way; (4) model tier on visual work: design and geometry judgment is where frontier models separate.

**The plan: take ONE block, HQ Plaza (the exact block in the video), all the way to standard. Nothing else is touched meanwhile.** Five phases, one commit per phase, full gate suite after each, and a grade gate between phases: a phase does not merge on tests alone. It ships to its branch, Laban walks just that block, screenshots come back, Bob grades frame by frame against the quality-gap plan before the next phase starts. Each phase starts reference-first, from a named reference screenshot set, not from a description.

1. **Ground breakup first.** Asphalt breakup (patches, repairs, stains, wear lanes), concrete joints and grime at curbs, road paint worn, not new.
2. **Facade depth.** Entry recesses, real awning structure, plinth and trim with shadow gaps, signage with thickness.
3. **Glass interiors.** Dress the HQ interior the glass actually shows: desks, people, warm interior light contrast against daylight.
4. **Figure materials at this block.** Material variation on the operator kits that appear here (fabric vs plate vs skin); the scrubs figure broken into top, pants, shoes, skin.
5. **Life layer.** Props and clutter placed off-grid, parked detail, planter planting that is not uniform spikes.

## 2. Standing rules that bind any builder

**THE LAW (Laban, Dec 22, 2026): models work constantly on this project. Only four things may stop the work: (1) Laban says stop; (2) usage runs out; (3) the work runs out; (4) a model disconnect.** A scare in one lane, a pending walk, or a merge queue is never a stop condition: blocked work gets absorbed, reassigned, or restocked in the same pass. Idle lanes are a failure, full stop.

- **One writer per file domain.** Never edit a file another lane owns. If your change needs a file outside your domain, stop and hand it to Bob instead of touching it.
- **Small commits, one per defect or phase step.** Run the full gate suite after every commit:
  - `python3 verify.py` (its HANDOFF.md manifest mismatch is pre-existing and known; it is not a failure and you do not "fix" game files to satisfy the manifest)
  - `node test.cjs`
  - `node lighting-test.mjs`
  - `node loading-test.mjs`
  - `node topdown-test.mjs`
  - `node generator-test.mjs`
  - `node missions-test.mjs`
  - `node gait-test.mjs`
  - `node vehicle-test.mjs`
  - `node medical-test.mjs`
- **Nothing reaches main except through Bob's review and merge.** You work on your own branch, gates green, log written. Bob re-runs the gates, merges, pushes, and verifies the deploy. No exceptions, including "obvious" fixes.
- Repo `AGENTS.md` also binds you: one task, one shippable change; cut scope before quality; no placeholders in anything presented as finished (no gray boxes, no primitive stand-in geometry, no temporary materials left in the build); keep the working game working, prefer additive changes and small reviewable diffs; do not rename functions casually (`test.cjs` extracts some functions by source boundaries and renaming breaks the harness); keep station names, coordinates, and proximity actions synchronized across the files that hold them; no new remote dependencies (vendor into `dist/` if a library is truly needed); original content only, references are for feel and structure, never assets or text to copy; update `HANDOFF.md` at the end of a task when the state of the game changed.
- Performance is part of quality: target a stable 30 fps on Quality and 60 fps on Performance on an iPhone Pro Max class device. If a change costs frames, say so and say how much. Never trade frame rate away silently.

## 3. Protected areas

These are not negotiable and not yours to "improve":

- **Global lighting, exposure, and Golden Hour are CLOSED and untouchable.** Laban passed them on his iPhone on Dec 19, 2026. Do not change lighting settings, exposure, sun/hemisphere behavior, or the sky to make your work look better. If your work looks wrong under the locked lighting, your work is wrong.
- **`dist/ridge/dusk.jpg` stays exactly 112,031 bytes.** It was deliberately halved to 2048×1024. Never regenerate, recompress, or replace it. (The original is archived outside the repo; you do not need it.)
- **The browser save is `localStorage` key `blackline1`. Never wipe it, never migrate it destructively.** Extend state with defaults only. A boot crash caused by real save data is a code bug, not a save bug (see the Dec 22 boot fix in section 5).
- **The hero truck is PARKED as a standing fail.** Four procedural corrections failed to make it look like Laban's truck and he has given up on seeing it completed by that method. Do not touch the truck, its files, or its placement without a fundamentally different method agreed with Laban first. No "one more correction."
- **Medical is the template standard.** It is the one building taken all the way (rebuilt shell, dressed interior, correct staff). Match its bar; do not redesign it.
- **The lived-in standard:** wear means used-and-maintained on an active base, never a ruin. Things sit at random angles, not at 90 degrees. Roads and walkways stay clear. Pavement wetness matches the weather. No light bleed through walls. Stadium lights pool light on the ground. Grass instead of all concrete. Every building gets a bathroom except the range and hangars. Two to four stories is realistic. Interiors are dressed and cluttered to purpose, with the correct NPC types per building (Medical gets corpsmen, nurses, doctors; the Armory gets gunsmiths).

## 4. Working facts

- **Playable tree is `dist/` only.** Entry is `dist/index.html`. Serve only `dist/` over HTTP (ES modules will not load from `file://`): `python3 -m http.server 8000 --bind 127.0.0.1 --directory dist`. No build step, bundler, CDN, database, or API key; everything is vendored in `dist/` (Three.js r160 plus local modules). `history/` holds pristine earlier revisions: never edit it. `work-in-progress/` is unconnected draft material: do not import from it unless a task explicitly names a piece.
- **File map (from HANDOFF.md):** `dist/game.mjs` is the game loop, input, state, clock, rendering, simulation. `dist/station.mjs` and `dist/campus.mjs` hold base geometry, buildings, interiors, furniture, signage. `dist/command.mjs` builds HQ. `dist/airfield.mjs`, `dist/vehicles.mjs`, `dist/crew.mjs` hold destinations, vehicles, crew. `dist/hub.mjs` holds interactive stations and the roster. `dist/weather.mjs`, `dist/mirror.mjs`, `dist/material.mjs` hold daylight/sky, reflections, and the texture/finish library. Finishes are baked by `bake-finishes.py` at the repo root.
- **Deploys:** GitHub Pages auto-deploys on push to `main` and serves the contents of `dist/` at the site root: https://generauxlaban-coder.github.io/fob-browser-game/ (this is Laban's pinned walk-around link; it never changes).
- **Push recipe (deploy key, tunnelled; plain git push will fail):**
  `git -c core.sshCommand=/home/hatch/.ssh/git-ssh.sh push origin main`
  (Bob pushes, not you; this is here so you understand the pipeline and never improvise another route.)
- **"Shipped" means verified live:** after a push, the changed files must be confirmed served byte-identical by Pages (HTTP 200 plus a content or Last-Modified check) before anyone calls the work shipped. Pages deploys fail intermittently on a GitHub-side timing race; the proven fix is one empty redeploy commit, then re-verify.
- **Laban's iPhone is the deciding visual check.** Not Chromium, not SwiftShader, not your judgment. Builders work blind: there is no screenshot pass available in Bob's environment (Playwright is not installed there), and the cloud browser cannot render the game (its software GPU fails the boot graphics gate). You grade from Laban's walk screenshots and the graded correction files under `~/workspace/proactivity/`. A visual "pass" is reserved for his device evidence. Note the repo `AGENTS.md` asks for a screenshot pass via `entry-test.py` (Playwright + Chromium): run it if your environment has them, and include the Staff Lot before/after at 13:30 it requires; if you cannot run it, say so plainly in your log instead of skipping silently.
- **Update format Laban reads:** the walk link, a short list of what was added or improved in player-visible terms, one line on what is next. No process detail.

## 5. Current state snapshot (verified Dec 22, 2026, evening)

- **Main HEAD: `de161d1`** ("Frame fit: anchor full-screen layers to the visual viewport"). Local main and `origin/main` agree.
- **Shipped Dec 22:**
  - *Walk repairs* (`d0ae2df`): Medical's sliding entrance fixed (the bug was its door clock under GPU stalls, not geometry), flower planters moved out of Medical's walls, floating/glitching wall panels seated flush, Medical furniture un-clipped and overscaled props (4 m crutches, giant thermos, pharmacy shelves) resized, interior wall slits closed, Operations staff turned to face their desks, Operations plotting table moved off the linguist's desk.
  - *Generated mission sites dressed* (`dcf1aab`): deploy sites now get the FOB finish set (per-room floors, cast exterior walls with plinths and framed windows, plaster interiors, multi-part furniture, door leaves and frames, porch light, hanging fixtures) instead of a gravel slab with plain boxes.
  - *FOB exteriors* (`c874e11`): cast plinth courses under the campus buildings, Motor Pool parapet cap, ground light pools under the 12 campus lamp posts, denser lawn planting.
  - *Boot fix* (`f9524a8`): the Dec 22 boot failure root cause. Medical's status board treated the save's injury list as patient objects; the rest of the game stores injuries as operator name strings. Any save with an injured operator crashed boot at ~95%. Fixed at the data-contract level; a regression test with an injured roster is in `medical-test.mjs`. Lesson: test against real save shapes, not just fresh profiles.
  - *Frame fit* (`de161d1`, plus `1377f46` before it): full-screen layers now anchor and size from the visual viewport (CSS variables published from `visualViewport`, offsets included), fixing the game frame sitting low and cut off under Safari chrome. The boot failure screen also prints the actual error under "BASE LOAD FAILED · TAP TO RETRY"; keep that diagnostic.
- **Top-down rebuild: on branch `bob/topdown-rebuild` at `cdcc98e`, NOT on main.** It renders the actual built 3D site from above with the three visibility tiers (in view full color; previously seen desaturated; never seen near-black with furniture readable), raycast vision cones, an inline boot watchdog in `index.html`, and zoom (pinch, wheel, +/−/FIT buttons, 1× to 6×, world-space fog memory, zoom honoured by the 2D fallbacks). It was merged once on Dec 22 and reverted after a boot scare that was later traced to other causes; it does not return to main on tests alone. It merges only after Laban walks it, and its first plan-view open on his iPhone is the first real iOS test of its HalfFloat + 4× MSAA render target. Known spec gaps on the branch: per-node facing is still the route-direction tick, and go-codes / door actions at nodes are unbuilt. Grade file: `~/workspace/proactivity/blackline-topdown-grade-2026-12-22.md`; log: `~/workspace/proactivity/blackline-topdown-rebuild-log.md`.
- **Open correction lists and standing references (all under `~/workspace/proactivity/`):**
  - `blackline-quality-gap-plan-2026-12-22.md` — your job spec, section 1 above.
  - `blackline-corrections-2026-12-22-walk-be7e7be.md` — Laban's Dec 22 walk corrections (the repairs above addressed these; all fixes are device-unverified until he re-walks).
  - `blackline-corrections-2026-12-21-walkaround-r2.md` and `blackline-corrections-2026-12-21-walkaround.md` — round 2 and round 1 walk corrections; items not explicitly closed stay open.
  - `blackline-topdown-grade-2026-12-22.md` — the FAIL grade and named failures for the top-down view.
  - `blackline-truck-grade-2026-12-21-r3.md` — the truck's standing fail record (see Protected areas; do not act on it).
  - `blackline-master-list-2026-12-20.md` — the program master list, including the 400-item feature list (`blackline-feature-list-2026-12-20.md`). There is always more work than any lane can finish; running out of work is not a real stop condition.
  - `blackline-sound-list-2026-12-21.md` — the sound program (not your lane; Bob runs sound, and character voices stay with Bob).

## 6. First assignment

Paste the block below as your opening prompt in Claude Code.

---

You are the visual/design driver for BLACKLINE, a browser tactical shooter (Three.js, no build step). Repo: ~/workspace/fob-browser-game. Before any edit, read in full: ~/workspace/proactivity/blackline-claude-code-driver-packet.md (your standing orders, protected areas, and gate suite), the repo's HANDOFF.md, ROADMAP.md, and AGENTS.md, and ~/workspace/proactivity/blackline-quality-gap-plan-2026-12-22.md (the graded evidence and the five-phase plan you are executing).

Your assignment is HQ Plaza Phase 1 only: GROUND BREAKUP.

Create branch claude/hq-plaza-p1-ground off main (de161d1) in your own worktree. Scope: the HQ Plaza block's ground only. Asphalt breakup (patches, repairs, stains, wear lanes), concrete joints and grime at curbs and sidewalk edges, road paint worn rather than new. Facades, glass, interiors, figures, and props are later phases: do not touch them, and do not touch any other building. Locate the ground, road, and finish systems first (start from dist/station.mjs, dist/campus.mjs, dist/material.mjs and the finish baking in bake-finishes.py) and state your file domain in your log before editing; if ground work forces an edit in a file that also carries another domain, stop and flag it in the log rather than widening scope.

Rules that bind this assignment: work in small commits, one per surface system; run the full gate suite after every commit (python3 verify.py, whose HANDOFF.md manifest mismatch is pre-existing and not a failure; node test.cjs; node lighting-test.mjs; node loading-test.mjs; node topdown-test.mjs; node generator-test.mjs; node missions-test.mjs; node gait-test.mjs; node vehicle-test.mjs; node medical-test.mjs) and record the results per commit. Protected: global lighting/exposure/Golden Hour are closed, do not touch them; dist/ridge/dusk.jpg stays exactly 112,031 bytes; the save key blackline1 is never wiped; the hero truck is parked, do not touch it. Wear means used-and-maintained on an active base, not a ruin; breakup sits on traffic paths, corners, and service wear, with variation that is not a repeating uniform pattern. Road paint ends worn, not fresh. State the frame cost of anything you add; never trade frame rate silently.

Do not merge or push to main. When the phase is complete and gates are green, write the phase log to ~/workspace/proactivity/blackline-hq-plaza-p1-log.md (commits, gate results per commit, files changed, frame cost, what the walk should check at this block) and finish with a summary in player-visible terms: what the plaza ground does now that it did not do before. Bob reviews, merges, and ships; Laban's iPhone walk grades the phase before Phase 2 begins.
