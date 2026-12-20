# BLACKLINE field review

Reported ready, awaiting device check. The owner's phone is the sign-off for every phase. No physical phone was available to the reviewer.

| Phase | Commit | Staff Lot ms / MiB | HQ entrance ms / MiB | Change |
| --- | --- | --- | --- | --- |
| Baseline | 86f3da4 | 2173 / 638.36 | 5506 / 637.65 | Default apron at 13:30 |
| 1 | 4c3531e | 1874 / 638.36 | 5181 / 637.65 | Weight of the post-material planar reflection goes from 1 to 0 in full daylight. The previous Dry Apron override hid the issue. |
| 2 | d69910e | 1985 / 629.70 | 4580 / 628.98 | Canton at hoist, one crew-cab GLB, five finishes, one reveal, 750 and 2500 ms retries |
| 3 | 64322b4 | 1845 / 630.42 | 4599 / 629.71 | Foot contacts, dialogue facing, garment shading, voice mapping, armed dot, district label and 50–100 m moving steel |
| 4 | 8f878e3 | 1731 / 635.92 | 4606 / 635.21 | Ground wear, scale corrections, signs, office and briefing room |
| 5 | QA only | 1773 / 635.92 | 5192 / 635.21 | Same game files as phase 4 |

The benchmark uses a fresh Chromium profile, SwiftShader, deterministic clock, static population setup, two warmups and three timed 384 × 216 renders with synchronous GPU readback. Draw calls and triangles are for the main pass. The original and final Staff Lot figures were 351 / 459905 and 366 / 473047. HQ measured 773 / 1039208 and 803 / 1027824. Live WebGL texture storage estimates include mip chains and targets. The phone may use different formats, buffers or driver overhead.

**Timing flag** — The QA-only repeat at HQ was 12.7% higher than phase 4. The screenshot hash, draws, triangles, allocation estimate and game files were identical. The 3-frame measurements remain 5.7% below baseline at HQ and 18.4% below at Staff Lot. No game-changing phase measured over 10% slower than its predecessor.

## Device checklist

1. Use default settings at 13:30. Check the Staff Lot towards the Armory, the roads through Training and East Campus, the plaza edges and Motor Pool apron for reflected silhouettes or sheen. Compare the actual shadows to the objects. At 17:34 check the original sunset and low-sun reflections.
2. Circle both sides of the flag and watch its hoist in motion. Approach the truck from 20 m, inspect the bed, opaque glazing, panel edges, stock wheels and blue paint. Cold-load with a slow connection. No wheels or shadows should precede the truck.
3. Check foot plants, pivots, idle orientation, conversation sightlines, dark uniforms, skin and repeated faces at 2 m. Check the dot while unarmed, at the firing line, in dialogue and menus, during transport and after ending practice. Cross Operations repeatedly. Test all five movers, repeat shots, metallic feedback, recovery, manual reset, an NPC handoff and the ten-shot limit. Confirm subtitles can be toggled. Recordings are blocked, so expect silent dialogue.
4. Inspect wall bases, concrete edges, mat, crosswalks, bay wear, parking stripes and signs while moving. Check the galley fruit beside staff, boots, microscope, surveillance camera, racks and cart dimensions. Inspect the command desk and shelf from both sides of the glass and the briefing screen and seats from both ends of the room.
5. Relaunch at spawn, check for partial entities, climb or approach the range sightline, and walk the Motor Pool approach in both directions. Check for lighting changes, disappearing furniture, memory-driven reloads and frame pacing at HQ and Staff Lot. Verify that the existing blackline1 save remains available.

## Boundaries

No recorded cast was available. dist/recordings.mjs contains the 20 lines, 12 named mappings and stable support identifiers. Recorded takes must be registered before playback. Caption-only fallback remains available. Do not use the old synthetic files as final dialogue.

The physical scale sweep measured 75 imported placements and used local checks for procedural details. It does not certify every prop, sign or animation. The truck uses opaque tint. Character faces still share source models. These are device review priorities.

## Evidence

The final cold capture in Chromium marked spawn after 46.75 s. Frame 20 showed the gate and frame 21 showed the plaza with NPCs. There was no recorded shadow-only frame. The next composited frame arrived 8.66 s after the mark, so the first three seconds contained a single world frame. A separate instrumented server saw a 404 for the browser favicon. The dedicated midday Staff Lot cold run used a camera override and showed the assembled truck on the first visible frame.

Compared to 86f3da4, these SHA-256 digests match before and after.

| Input | SHA-256 |
| --- | --- |
| 17:34 serialized preset | `29a634b55b50e15f532a7ddcaab45d00bae322fbd10b52d2f6a8d5bdef719c42` |
| Isolated 17:34 sky PNG | `0d9a2f383d2caf2994b7bd5c67344258b8e718e554b63e9a793ca4d795d4d63e` |
| Light limits | `19aa81593b7a05a51d607ff1f69eae2a2e47bfa7bfb0fc13857681d8c86c6db4` |
| Load coordination | `427b9ad131d901db4f88cad5595ff362a5fc3ef2fefeda3dc378499bdfd18bfa` |

The full sunset scene changed with the assets. The preset, isolated sky and shared room lighting match baseline. No additional game assets or code changed in the QA phase.

All three required Node suites passed in each phase. The campaign checks cover steel movement, per-hit lockout, reset, stance contact, wall rejection and voice mapping. The original transfer check stopped at `Verification failed: HANDOFF.md`. The original manifest was left in place. Collision and HQ entry tests passed.

The optional Playwright smoke test hit its 90-second startup timeout during concurrent rendering. An isolated retry on the same build with longer waits and an explicit wait for blackline-spawn completed every assertion. Output included zero unreachable stops, interaction points outside range or misaligned locker positions. Touch travel passed at widths 844 and 568. The simulated shift visited 12 lockers and 56 distinct stops. Scripted aim against the moving positions returned “5 plates hit in 5 shots. Best   5 / 5.”

Nine-frame follow-up after two warmups with the same 1 cm/frame camera motion measured lot 1749 ms (+1.0% vs phase 4, -19.5% vs baseline), entrance 4498 ms (-2.3% vs phase 4, -18.3% vs baseline). The longer run ends 6 cm farther along than the three-frame camera pass. Both runs are included.
