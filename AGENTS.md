# BLACKLINE - Forward Base: standing instructions for Codex

Read HANDOFF.md and ROADMAP.md before starting any task. They are the
authority on what this game is, what already works, and what the owner wants
next. Do not re-derive or re-ask what they already answer.

## The project

- Playable build: the V4 tree in `dist/`. Serve only `dist/` over HTTP:
  `python3 -m http.server 8000 --bind 127.0.0.1 --directory dist`
  No build step, bundler, CDN, database, or API key. Everything needed is
  vendored in `dist/` (Three.js r160 plus local modules).
- Entry and UI: `dist/index.html`, `dist/ops.css`. Main loop:
  `dist/game.mjs`. World modules: `station.mjs`, `campus.mjs`,
  `airfield.mjs`, `vehicles.mjs`, `crew.mjs`, `hub.mjs`, `weather.mjs`,
  `mirror.mjs`, `material.mjs`.
- `history/` holds pristine earlier revisions. Never edit it.
- `work-in-progress/` is unconnected draft material. Do not import from it
  unless the task explicitly says to connect a named piece.

## Verify before you call anything done

Run both, from the repo root, and report the actual output:

```sh
python3 verify.py
node test.cjs
```

Known state at handoff: `node test.cjs` passes fully. `verify.py` flags 11
text files against SHA256SUMS even though they are byte-identical to the
pristine V4 snapshot in `history/`; the manifest came from a slightly
different export. Do not "fix" game files to satisfy the manifest. If a task
changes files, say plainly which checks you ran and what they printed.

For any visual or gameplay change, also do a screenshot pass: serve `dist/`,
open the game, capture the view before and after your change at the spots
the change touches, look at the screenshots yourself, and compare against
the task's goal before finishing. A change you have not seen rendered is
not done.

For every visual change include the Staff Lot before and after at 13:30
(`python3 entry-test.py LABEL lot`). Inspect the full teal pickup, wheel
alignment and contact shadows in the reserved bay.

## How to work

- One task, one shippable change. If a request bundles five changes, do
  the first one completely, verify it, and list the rest as follow-ups.
- Cut scope before quality. A smaller finished thing beats a larger
  half-finished one, every time.
- No placeholders in anything presented as finished: no gray boxes, no
  primitive stand-in geometry, no "temporary" materials left in the build.
- Keep the working game working. V4 must stay playable and recoverable;
  prefer additive changes and small, reviewable diffs over rewrites.
- Update HANDOFF.md at the end of a task when the state of the game
  changed: what you changed, what you verified, what is still open.
- When you hit a blocker (missing asset, unclear instruction, failing
  check you did not cause), stop and report it instead of improvising
  around it or burning the run on retries.

## Quality bar (owner's direction, from HANDOFF.md)

- Priority order: perfect the FOB first and use it as the quality standard
  for everything later. Do not start new mission content, multiplayer, or
  advanced movement until the base is at that standard.
- Buildings must be distinctive: each facility gets its own footprint,
  silhouette, floor plan, lighting, and details suited to its role. No
  reused rectangular shell with a different sign. Backs, sides, and roofs
  must hold up to a walk-around.
- Visual direction: modern naval campus, glass, pale concrete, clean
  interiors. Keep the sky, sunset, and lighting character the owner likes.
  Reduce mirror-like wet pavement where it clashes with materials.
- Consistent texture scale everywhere, including furniture and close-up
  surfaces. Believable proportions for vehicles and people.
- Performance is part of quality: target a stable 30 fps on Quality and
  60 fps on Performance on an iPhone Pro Max class device. If a change
  costs frames, say so and say how much. Never trade the frame rate away
  silently.
- The owner's standing UI complaint is the briefing screen: dense
  paragraph, cramped choices, small preview. The direction is a large
  overhead mission map beside a compact orders panel, readable at a
  glance on a landscape phone.

## Hard rules

- Preserve the browser save: `localStorage` key `blackline1`. Extend state
  with defaults; never wipe or migrate it destructively.
- Do not rename functions casually: `test.cjs` extracts some functions by
  source boundaries and renaming breaks the harness.
- Keep station names, coordinates, and proximity actions synchronized
  across the files that hold them.
- No new remote dependencies. If a library is truly needed, vendor it
  into `dist/` the way Three.js already is.
- Original content only: environments, dialogue, characters, and UI art
  are this game's own. References (Door Kickers, Ready or Not, Warzone,
  DMZ) are for feel and structure, never assets or text to copy.
