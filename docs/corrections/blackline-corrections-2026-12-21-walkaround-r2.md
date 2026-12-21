# BLACKLINE walk-around corrections, round 2 (Dec 21, 2026, ~3:36 PM ET)

Build walked: 8cc099d (shifts 7-10: Medical/Operations/Barracks/Lockers/Armory/Gym/Briefing rebuilds + boot fix).
Screenshots: ~/workspace/proactivity/blackline-walkaround-2026-12-21-r2/

## Batch 1 (10 photos, Laban's narration in order)

1. **Invisible hitboxes at South Gate sandbags** (01, 02): gaps that read as passable block the player. Collision does not match the visible geometry around the sandbag walls. Fix the colliders to match the meshes, both spots he marked in red.
2. **Barrier graphics bad, everything blurry** (03): the concrete barriers at South Gate are low-detail/blurry.
3. **Sandbags look like beans** (04): the rebuilt individual sacks read as flat brown discs/beans stacked, not sandbags. "They look horrible, not sandbags at all. They look stupid." The shift 6 sandbag rebuild FAILS on device. Needs real sandbag form: plump irregular sacks, fabric texture, proper stacking.
4. **Weird light ray at Command entrance** (05): a visible light shaft/cone shining down in the office entrance that makes no sense. Remove/fix the fixture effect.
5. **Captain Generaux's desk** (06): desk objects unidentifiable, graphics terrible. "You can't even make out what the objects on the desk are supposed to be." Desktop props need readable models.
6. **NPC faces all the same** (07): pilot's face; Laban: a lot of NPCs share the same face. STANDING RULE: no NPC shares a face with another; unique faces and skin tones for everyone, especially the operators.
7. **Motor Pool interior** (08): plain, ugly, untextured, dry, empty. A real motor pool: mechanic equipment, oil spills on the ground, tools, life. Full dressing pass required.
8. **Motor Pool toolbox** (09): barely identifiable as a toolbox, graphics 0/10 per Laban.
9. **LTV outside Motor Pool** (10): still lacking graphical quality, 2/10 per Laban. (The vehicle finish problem again, same family as the pickup toy-finish nit.)

## Batch 2 (10 photos, items 10-20)

10. **Helicopter 2/10** (11): graphics lacking again. STANDING DIRECTIVE from Laban: model vehicles and rooms off real references — "It's not hard for you to go online and look at real vehicles to model off of. Also, I'm sure there's 3-D renderings out there too that you can use of different things." Reference-first modeling is now the required method for vehicles and hero props.
11. **Cargo plane tail hitbox** (12): the collider extends behind the airplane so you can't walk under the tail where there is visible room. Same collision-mismatch family as item 1.
12. **Generators** (13): horrible graphics, major improvement needed.
13. **Hangar 05 entrance threshold** (14): the threshold makes no sense, lines don't line up, weird slatted lines, graphically subpar.
14. **Forklift** (15): still horrible, 1/10. Laban acknowledges it's slated, not top of list.
15. **Denim boxes in Hangar 05** (16): brown boxes with a brown denim design on the shelving. "I thought we were steering away from denim designs. Obviously that's unrealistic. What are we doing?" 1/10. The shift 6 denim sweep missed the hangar shelf boxes/wood.
16. **ATC tower** (17): too small, graphics blurry/dogwater, AND it should be enterable: climb up into a control cab with air traffic controllers at the top. New functional requirement, not just a finish fix.
17. **Range targets** (18): the front targets cover the back ones. Stagger them to the sides so all targets are visible down the lane, and make them move.
18. **Locker room interior** (19): operators, cages, locker contents, all of it 0/10, disproportionate, "looks worse than Roblox games." The shift 8 Lockers rebuild FAILS on device as a graphics pass (structure may stand; the finish/props/figures do not).
19. **Lockers shower room** (20 + following photos in his narration): too small; a bench sits right in the entrance obstructing the doorway, which violates his own generator rule (nothing blocks doorways); the bathroom stall wall is passable, you can walk straight through it, and the stall door isn't openable; sinks and toilets -10/10; floor-to-ceiling is the same whitetile look so it reads like a swimming pool, trippy and unpleasant; doesn't look like a bathroom. NOTE: the whitetile finish shipped as an A/B in shift 3 is implicated; this is the device verdict on it in wet rooms.
20. **Locker interior close-up** (next batch photos): gear inside a cage looks like stone, horrible proportions, doesn't look real. Use online images of plate carriers and kit for color schemes and texture reference. POSITIVE: he likes that the locker doors open.

## Batch 3 (9 photos, items 21-28)

21. **Attire must match the space** (21): a Gym operator is working out in full battle rattle (helmet, NVGs, balaclava). STANDING RULE: people wear what belongs in their space — PT gear in the gym/training area, scrubs in the hospital, full kit walking around, at the range and in the armory.
22. **Barracks rear entrance blocked by a bed** (22): a bunk sits in the entrance, violating the cardinal no-furniture-blocking-doorways rule; a bed would never sit that close to a door. The stair door does not work, he cannot reach the stairs; he says the same door failure exists in Medical. Graphics still dogwater in the same shot.
23. **Barracks shower room** (23): open shower room layout makes no sense inside a barracks; whitetile floor-to-ceiling overload again (same failure as item 19); mirrors and sinks horrible.
24. **Shower walls broken** (24): shower partition walls don't connect to the exterior walls, and the walls are permeable, he walked through them. STANDING RULE restated: every wall needs collision.
25. **Sinks and mirrors** (25): mirrors must be reflective, you should see yourself in them ("that's common sense"); sinks look like stone. Model from dorm-shower references via image search, per the reference-first directive.
26. **Floating dayroom board** (26, 27): the DAYROOM sign board floats in mid-room with nothing holding it. Floating objects violate a cardinal generation rule, and the FOB is hand-built, not generated, so there is no excuse.
27. **NPC clipping** (28): an NPC sits backwards in a chair with his legs clipping through it. NPCs must not clip through anything. Also the coffee table is the same color and texture as the floor.
28. **Briefing front** (29): the BRIEFING sign text is cut off by the awning; the windows don't run to the ceiling or the walls, leaving open-air gaps that make no sense.

SYSTEMIC NOTE (Bob): items 1, 11, 19, 22, 24, 26 are violations of Laban's own cardinal rules (doorway clearance, collision matches geometry, every wall collides, no floating objects) inside the fixed FOB. The fix program should extend the POST-gate style automated validation to the campus dataset so these fail the build instead of reaching his phone.

## Batch 4 (9 photos, items 29-34, Medical-heavy)

29. **Medical exterior envelope broken** (30, 31): windows and walls missing on the corners in multiple places. "A building needs walls." The shift 7 shell is incomplete at its corners.
30. **Walkway obstacle again** (32): planter bench back in the middle of an HQ Plaza walkway, the same failure class as round 1 items 3/9.
31. **Medical stairs door + VERDICT: complete Medical redesign** (33): the stairs door is not openable, you can't walk through it, it doesn't even look like a door (1/10). It should be a double door (equipment has to move between floors), and a medical building needs an elevator for wheelchairs. Laban's words: "we still need a complete redesign of the medical building," and the hospital is still pretty small. The shift 7 Medical FAILS as a design, not just a finish.
32. **Medical bed and dresser float off the wall** (34, 35): bed not against the wall, dresser not against the wall; the bed sits low and reads as stone, not a medical bed (1/10). Model from real hospital room images.
33. **Floating computer** (36): a hospital worker sits at a desk with the computer floating; the workspace makes no graphical sense.
34. **Medical interiors generally** (37, 38): floating objects, layout that doesn't make sense, textures all reused and ugly. "It's nowhere near where we need it to be."

## Batch 5 (7 photos, items 35-39) + the method standard

35. **Medical walls missing, stairs broken** (39, 40): exterior wall sections of Medical didn't render in and have no collision where they're missing. The stairs float as open treads, unrealistic for a hospital; a flower box/planter sits at the bottom blocking stair access; the stairs have no collision so the second floor is unreachable on foot; the stair takes up half the room with huge, disproportionate spacing.
36. **Check-in desk** (41, 42): desk height way too high, the NPC can't see over it; wooden slats on the front make no sense; the CHECK IN signs are visible from the front, invisible from the back (single-sided); the clipboard is ginormous and the only object on the desk. Desks need real contents: computer, sticky notes, stapler, what actually sits on a desk. STANDING RULE (Laban): for everything in these buildings, look up what would actually be in the room, on the counters, inside the openable cabinets. "These are no brainer things."
37. **Medical entrance door** (43): didn't render in on two reboots; floating, doesn't open, no collision, half of it missing.
38. **Giant directional signs** (44): no collision hitboxes (walk straight through), and they're ginormous. REMOVE the giant directional signs entirely; unrealistic for a military base.
39. **Another missing wall section** (45): exterior wall section missing with no collision hitbox.

**LABAN'S VERDICT ON THE CURRENT BUILD: FOB 2 out of 10.** "Functionally, it's disgusting."

**THE METHOD STANDARD (Laban, this batch):** everything built from here gets methodically planned before code: every piece of furniture researched online against the real thing, with a purpose, proportional to its room, correct texture and material, placed deliberately with its lighting considered. He also opened the tooling question directly: is there a better coding bot than the free NVIDIA tier, and are we using the best available? (Answered in chat Dec 21, ~4:04 PM ET: honest answer was no; the bottlenecks are process, assets, and coder, in that order; see the daily memory note.)
