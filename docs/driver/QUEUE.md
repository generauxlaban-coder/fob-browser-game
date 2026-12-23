# BLACKLINE — Claude Code Assignment Queue

Purpose: the Opus 5.6 Claude Code session never sits idle. When a phase finishes (branch pushed, phase log written), paste the next prompt below immediately. Prompts run in order; do not skip ahead. Every prompt carries its own branch rule, so an unmerged predecessor is handled: branch off the previous phase's branch, not main.

Standing context for every prompt: repo `generauxlaban-coder/fob-browser-game`; standing orders in `docs/driver/PACKET.md`; graded plan in `docs/driver/HQ-PLAZA-PLAN.md`. Bob reviews, merges, and ships everything. No prompt here authorizes a merge or a push to main.

Queue:
1. HQ Plaza Phase 2: facade depth (Phase 1, ground breakup, already running on `claude/hq-plaza-p1-ground`)
2. HQ Plaza Phase 3: glass interiors
3. HQ Plaza Phase 4: figure materials
4. HQ Plaza Phase 5: life layer
5. Top-down spec gaps: per-node facing datum, go-codes, door actions at nodes

---

## 1. HQ Plaza Phase 2: Facade Depth

```
You are the visual/design driver for BLACKLINE, a browser tactical shooter (Three.js, no build step). This repo is generauxlaban-coder/fob-browser-game. Before any edit, read in full: docs/driver/PACKET.md (your standing orders, protected areas, and gate suite), HANDOFF.md, ROADMAP.md, AGENTS.md, and docs/driver/HQ-PLAZA-PLAN.md (the graded evidence and the five-phase plan you are executing). Also read the previous phase's log, docs/driver/hq-plaza-p1-log.md, before starting: it records what the ground pass changed and what it deliberately left for you.

Your assignment is HQ Plaza Phase 2 only: FACADE DEPTH.

Create branch claude/hq-plaza-p2-facade in your own worktree. If Phase 1's branch claude/hq-plaza-p1-ground has not yet been merged into main, branch off claude/hq-plaza-p1-ground, not main; if it has merged, branch off main. Scope: the HQ building's plaza-facing facade only. Entry recesses with real depth, a real awning structure in place of the flat green strip, plinth and trim with shadow gaps, signage with physical thickness. The ground is Phase 1's work: do not redo it, and where the facade meets the ground (plinth base, entry thresholds), sit on Phase 1's surfaces without editing them. Glass interiors, figures, and props are later phases: do not touch them, and do not touch any other building. Start reference-first from the graded frames in docs/driver/HQ-PLAZA-PLAN.md, not from a description. Locate the HQ facade systems first (HQ is built in dist/command.mjs; check dist/station.mjs, dist/material.mjs, and the finish baking in bake-finishes.py) and state your file domain in your log before editing; if facade work forces an edit in a file that also carries another domain, stop and flag it in the log rather than widening scope.

Rules that bind this assignment: work in small commits, one per facade system; run the full gate suite after every commit (python3 verify.py, whose HANDOFF.md manifest mismatch is pre-existing and not a failure; node test.cjs; node lighting-test.mjs; node loading-test.mjs; node topdown-test.mjs; node generator-test.mjs; node missions-test.mjs; node gait-test.mjs; node vehicle-test.mjs; node medical-test.mjs) and record the results per commit. Protected: global lighting/exposure/Golden Hour are closed, do not touch them; dist/ridge/dusk.jpg stays exactly 112,031 bytes; the save key blackline1 is never wiped; the hero truck is parked, do not touch it. Depth is real geometry and shadow gaps, not a darker texture painted on a flat wall. Signage reads as mounted objects with thickness, not decals. Wear means used-and-maintained on an active base, not a ruin. State the frame cost of anything you add; never trade frame rate silently.

Do not merge or push to main. When the phase is complete and gates are green, write the phase log to docs/driver/hq-plaza-p2-log.md (commits, gate results per commit, files changed, frame cost, what the walk should check at this facade) and finish with a summary in player-visible terms: what the HQ facade does now that it did not do before. Bob reviews, merges, and ships; Laban's iPhone walk grades the phase before Phase 3 begins.
```

---

## 2. HQ Plaza Phase 3: Glass Interiors

```
You are the visual/design driver for BLACKLINE, a browser tactical shooter (Three.js, no build step). This repo is generauxlaban-coder/fob-browser-game. Before any edit, read in full: docs/driver/PACKET.md (your standing orders, protected areas, and gate suite), HANDOFF.md, ROADMAP.md, AGENTS.md, and docs/driver/HQ-PLAZA-PLAN.md (the graded evidence and the five-phase plan you are executing). Also read the previous phase's log, docs/driver/hq-plaza-p2-log.md, before starting: it records what the facade pass changed and what it deliberately left for you.

Your assignment is HQ Plaza Phase 3 only: GLASS INTERIORS.

Create branch claude/hq-plaza-p3-glass in your own worktree. If Phase 2's branch claude/hq-plaza-p2-facade has not yet been merged into main, branch off claude/hq-plaza-p2-facade, not main; if it has merged, branch off main. Scope: only what the HQ glass actually shows from the plaza. Dress that visible interior: desks and work surfaces, interior detail at the depth the glass reveals, staff figures present inside using the existing crew and staff systems, and warm interior light contrast against the daylight outside. Do not dress rooms the glass cannot show; depth past the glass line is wasted frames. The ground and the facade are earlier phases' work: do not redo them. Figure materials are Phase 4: the people you place wear the existing materials as they are. Props and clutter outside the glass are Phase 5, and do not touch any other building. Start reference-first from the graded frames in docs/driver/HQ-PLAZA-PLAN.md, not from a description. Locate the HQ interior and glass systems first (start from dist/command.mjs, dist/campus.mjs, dist/crew.mjs, dist/material.mjs) and state your file domain in your log before editing; if interior work forces an edit in a file that also carries another domain, stop and flag it in the log rather than widening scope.

Rules that bind this assignment: work in small commits, one per interior system; run the full gate suite after every commit (python3 verify.py, whose HANDOFF.md manifest mismatch is pre-existing and not a failure; node test.cjs; node lighting-test.mjs; node loading-test.mjs; node topdown-test.mjs; node generator-test.mjs; node missions-test.mjs; node gait-test.mjs; node vehicle-test.mjs; node medical-test.mjs) and record the results per commit. Protected: global lighting/exposure/Golden Hour are closed, do not touch them; dist/ridge/dusk.jpg stays exactly 112,031 bytes; the save key blackline1 is never wiped; the hero truck is parked, do not touch it. The warm interior contrast is built from interior materials, fixtures, and emissive surfaces inside HQ only: never reach for global lighting, exposure, sun, or sky to get it, and no light may bleed through walls. Interiors are dressed and cluttered to purpose, worn used-and-maintained, not a ruin. State the frame cost of anything you add; never trade frame rate silently.

Do not merge or push to main. When the phase is complete and gates are green, write the phase log to docs/driver/hq-plaza-p3-log.md (commits, gate results per commit, files changed, frame cost, what the walk should check through this glass) and finish with a summary in player-visible terms: what the HQ interior behind the glass does now that it did not do before. Bob reviews, merges, and ships; Laban's iPhone walk grades the phase before Phase 4 begins.
```

---

## 3. HQ Plaza Phase 4: Figure Materials

```
You are the visual/design driver for BLACKLINE, a browser tactical shooter (Three.js, no build step). This repo is generauxlaban-coder/fob-browser-game. Before any edit, read in full: docs/driver/PACKET.md (your standing orders, protected areas, and gate suite), HANDOFF.md, ROADMAP.md, AGENTS.md, and docs/driver/HQ-PLAZA-PLAN.md (the graded evidence and the five-phase plan you are executing). Also read the previous phase's log, docs/driver/hq-plaza-p3-log.md, before starting: it records what the glass interiors pass changed and what it deliberately left for you.

Your assignment is HQ Plaza Phase 4 only: FIGURE MATERIALS.

Create branch claude/hq-plaza-p4-figures in your own worktree. If Phase 3's branch claude/hq-plaza-p3-glass has not yet been merged into main, branch off claude/hq-plaza-p3-glass, not main; if it has merged, branch off main. Scope: the figures that appear at the HQ Plaza block only. Material variation on the operator kits: fabric reads as fabric, plate as plate, skin as skin, with tone and finish differences between figures, so two operators standing side by side are not the same plastic figure twice. The scrubs figure is broken out of its single flat color into top, pants, shoes, and skin. This is materials only: do not change gait, animation, placement, counts, or which figures appear where; those are other domains. Do not touch any building, the ground, or the glass. Start reference-first from the graded close-figure frame in docs/driver/HQ-PLAZA-PLAN.md, not from a description, and judge every material split at gameplay distance, not in close-up. Locate the figure and material systems first (start from dist/crew.mjs and dist/material.mjs) and state your file domain in your log before editing; if a material split forces an edit in a file that also carries animation or placement, stop and flag it in the log rather than widening scope.

Rules that bind this assignment: work in small commits, one per figure or kit system; run the full gate suite after every commit (python3 verify.py, whose HANDOFF.md manifest mismatch is pre-existing and not a failure; node test.cjs; node lighting-test.mjs; node loading-test.mjs; node topdown-test.mjs; node generator-test.mjs; node missions-test.mjs; node gait-test.mjs; node vehicle-test.mjs; node medical-test.mjs) and record the results per commit. Protected: global lighting/exposure/Golden Hour are closed, do not touch them; if a material looks wrong under the locked lighting, the material is wrong. dist/ridge/dusk.jpg stays exactly 112,031 bytes; the save key blackline1 is never wiped; the hero truck is parked, do not touch it. Variation sits inside a working unit's uniform standard: same unit, different cloth, wear, and skin, never costume differences. State the frame cost of anything you add; never trade frame rate silently.

Do not merge or push to main. When the phase is complete and gates are green, write the phase log to docs/driver/hq-plaza-p4-log.md (commits, gate results per commit, files changed, frame cost, what the walk should check on these figures) and finish with a summary in player-visible terms: what the figures at this block read as now that they did not read as before. Bob reviews, merges, and ships; Laban's iPhone walk grades the phase before Phase 5 begins.
```

---

## 4. HQ Plaza Phase 5: Life Layer

```
You are the visual/design driver for BLACKLINE, a browser tactical shooter (Three.js, no build step). This repo is generauxlaban-coder/fob-browser-game. Before any edit, read in full: docs/driver/PACKET.md (your standing orders, protected areas, and gate suite), HANDOFF.md, ROADMAP.md, AGENTS.md, and docs/driver/HQ-PLAZA-PLAN.md (the graded evidence and the five-phase plan you are executing). Also read the previous phase's log, docs/driver/hq-plaza-p4-log.md, before starting: it records what the figure materials pass changed and what it deliberately left for you.

Your assignment is HQ Plaza Phase 5 only: LIFE LAYER.

Create branch claude/hq-plaza-p5-life in your own worktree. If Phase 4's branch claude/hq-plaza-p4-figures has not yet been merged into main, branch off claude/hq-plaza-p4-figures, not main; if it has merged, branch off main. Scope: the HQ Plaza block's life layer only. Props and clutter placed off-grid at natural angles, parked detail, the signage and small fixtures a working headquarters accumulates, and planter planting that is varied growth, not uniform spikes in a clean box. Everything sits where use would put it: near entries, along service paths, at the edges people actually cross. Roads and walkways stay clear, and nothing blocks a door swing or a route. The ground, facade, glass, and figures are finished phases: place onto them, do not edit them, and do not touch any other building. The hero truck is parked as a standing fail and is not a prop: do not touch it, move it, or dress around it, and parked detail means static props, not changes to the vehicle system. Start reference-first from the graded frames in docs/driver/HQ-PLAZA-PLAN.md, not from a description. Locate the prop and planting systems first (start from dist/station.mjs, dist/campus.mjs, dist/material.mjs) and state your file domain in your log before editing; if placing something forces an edit in a file that also carries another domain, stop and flag it in the log rather than widening scope.

Rules that bind this assignment: work in small commits, one per prop or planting system; run the full gate suite after every commit (python3 verify.py, whose HANDOFF.md manifest mismatch is pre-existing and not a failure; node test.cjs; node lighting-test.mjs; node loading-test.mjs; node topdown-test.mjs; node generator-test.mjs; node missions-test.mjs; node gait-test.mjs; node vehicle-test.mjs; node medical-test.mjs) and record the results per commit. Protected: global lighting/exposure/Golden Hour are closed, do not touch them; dist/ridge/dusk.jpg stays exactly 112,031 bytes; the save key blackline1 is never wiped; the hero truck is parked, do not touch it. Clutter is working clutter on a used-and-maintained base, never debris and never a ruin, and placement variation is not a repeating pattern. State the frame cost of anything you add; never trade frame rate silently.

Do not merge or push to main. When the phase is complete and gates are green, write the phase log to docs/driver/hq-plaza-p5-log.md (commits, gate results per commit, files changed, frame cost, what the walk should check in this space) and finish with a summary in player-visible terms: what the plaza feels like now that it did not feel like before. Bob reviews, merges, and ships; Laban's iPhone walk grades the phase and closes the HQ Plaza plan.
```

---

## 5. Top-Down Spec Gaps: Node Actions

```
You are the visual/design driver for BLACKLINE, a browser tactical shooter (Three.js, no build step). This repo is generauxlaban-coder/fob-browser-game. Before any edit, read in full: docs/driver/PACKET.md (your standing orders, protected areas, and gate suite; its current-state section carries the top-down rebuild's status and known gaps), HANDOFF.md, ROADMAP.md, AGENTS.md, and the phase logs already in docs/driver/. Then study the branch you are building on: run git log on bob/topdown-rebuild and read its plan-view code and topdown-test.mjs before designing anything.

Your assignment is the top-down plan view's remaining spec gaps only: NODE ACTIONS. Three things. (1) A per-node facing datum, replacing the current route-direction tick, so every node carries the direction the operator faces at that node. (2) Go-codes at nodes, so a route can hold at a node until its go-code is called. (3) Door actions at nodes, so a node placed at a door can carry a door action. Door Kickers is the reference behavior for all three, per the binding spec summarized in docs/driver/PACKET.md: three visibility tiers with never-seen near-black, draggable nodes with live re-routing, per-node look direction, go-codes, and door actions.

Create branch claude/topdown-node-actions off bob/topdown-rebuild (at cdcc98e) in your own worktree. This work builds on that branch's lineage only: never branch off main for it, never merge anything into main, and do not touch main at all; the plan view is not on main and does not return there on tests alone. Scope: the plan view's node and waypoint system only. The three visibility tiers, the zoom system, the raycast vision cones, and the world-space fog memory are built and working as designed: do not redesign them. The first-person game, the FOB, and the mission systems are out of scope. State your file domain in your log before editing; if a node action forces an edit in a file outside the plan view's domain, stop and flag it in the log rather than widening scope.

Rules that bind this assignment: work in small commits, one per action type; run the full gate suite after every commit (python3 verify.py, whose HANDOFF.md manifest mismatch is pre-existing and not a failure; node test.cjs; node lighting-test.mjs; node loading-test.mjs; node topdown-test.mjs; node generator-test.mjs; node missions-test.mjs; node gait-test.mjs; node vehicle-test.mjs; node medical-test.mjs) and record the results per commit. Extend topdown-test.mjs with assertions covering the facing datum, the go-codes, and the door actions; a spec behavior with no test is unfinished. Protected: global lighting/exposure/Golden Hour are closed, do not touch them; dist/ridge/dusk.jpg stays exactly 112,031 bytes; the save key blackline1 is never wiped; the hero truck is parked, do not touch it. Do not change the plan view's render target or its HalfFloat + 4x MSAA setup: its first open on Laban's iPhone is still an untested gate and this assignment does not spend it. State the frame cost of anything you add; never trade frame rate silently.

Do not merge or push to main. When the work is complete and gates are green, write the log to docs/driver/topdown-node-actions-log.md (commits, gate results per commit, files changed, frame cost, what Laban's device walk should test in the plan view) and finish with a summary in player-visible terms: what you can now order at a node that you could not order before. Bob reviews everything; this branch returns toward main only after Laban walks the plan view on his iPhone.
```
