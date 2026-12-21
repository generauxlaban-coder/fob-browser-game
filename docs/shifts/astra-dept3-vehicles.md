# Department 3 · Vehicles · Astra

## Shift 1 — plan for Bob

Base 5b58736, branch astra/dept3-vehicles. Bob reviews and ships. No deployment from this branch.

1. Collect and inspect photographic references before modeling each vehicle. Record sources here and use original geometry and finishes. Compare close, side, rear and Staff Lot views against the base.
2. Re-bake the 2018 Silverado 1500 LTZ Z71 crew cab, short bed, 7 in lift, 26 × 14 in turbine wheels, 35 × 13.5R26 tires. Keep the five-piece GLB contract, one load, captain schedule and reserved spot. Test dimensions, wheel contact and fitted collision.
3. Review the utility helicopter, Motor Pool LTV and forklift against real machines, in order. Address proportions, hardware, glazing, surfaces and collision. Check the cargo aircraft in model space at pedestrian height and test the path below its tail.
4. Round 2 items 9, 10, 11 and 14 are vehicle work. Review item 12 for towable equipment. Items 1–8, 13, 15–39 outside the vehicles themselves stay with their owners, including the Motor Pool room and tool chest. No edits to buildings, staff, lighting, exposure, save, briefing, dossier or tactical files. Limit airfield work to vehicle placement and collision. Log conflicts here.
5. Each commit runs verify.py and the test, lighting, loading, topdown and generator Node suites. Track the known HANDOFF.md manifest exception separately. Any other failure holds the push for diagnosis. Keep renders and measurements for Bob. Reported ready, awaiting device check applies to reviewed candidates only.

## Silverado candidate · reported ready, awaiting device check

Plan commit 7d51188 passed the five Node gates. verify.py reported only HANDOFF.md. Studied [Chevrolet 2018 brochure](https://www.auto-brochures.com/makes/Chevrolet/Silverado/Chevrolet_US%20Silverado_2018.pdf) LTZ photos and dimension table and [Fuel forged wheels](https://www.fueloffroad.com/wheels/forged). Used owner's written dimensions, not an exact wheel SKU. Revised cab, nose, lift, brightwork, tires, wheels and Z71 markings. Marine paint roughness .255, clearcoat .52, coat roughness .19. Checked profile, bed, wheel and lot renders. Vehicle test checks baked dimensions and contact. Five primitives retained, GLB 1,819,644 → 3,136,968 bytes, lot 392 calls with 18,128 extra triangles. Check phone paint, lift silhouette and wheel detail.

## Utility helicopter · reported ready, awaiting device check

7c66968 passed all Node checks, verify.py only HANDOFF.md. Studied [Fort McCoy](https://upload.wikimedia.org/wikipedia/commons/2/2e/National-Guard-UH-60-Black-Hawk-operations-at-Fort-McCoy.jpg) and [Australian Army](https://upload.wikimedia.org/wikipedia/commons/5/5d/Australian_Army_Black_Hawk_Zhu-2.jpg) Black Hawks. Reworked cockpit panels, seals, airframe finish and rotor hardware. Walk-height rectangles rotate with the aircraft. Checked cockpit, front, pad and flank. Still a procedural approximation, particularly the nose. Test gear and tail clearance on foot.

## Motor Pool LTV · reported ready, awaiting device check

a176726 passed all Node gates, verify.py only HANDOFF.md. Studied [Oshkosh L-ATV](https://upload.wikimedia.org/wikipedia/commons/3/35/Oshkosh_L-ATV_in_2024.jpg) and [JLTV](https://upload.wikimedia.org/wikipedia/commons/a/a3/JLTV-DEC14-4999.jpg). Retained existing 5.17 m carrier mesh and maps. Paint roughness .94 → .64 nominal, masked glazing .17, rubber .87. Added hub bolts, screen ribs, tow fittings and step treads in one extra draw. The old 2.18 × 4.91 collider missed mirrors and ends. Five sections now cover all tested walk-height source vertices. Reviewed nose, side and approach. The source mesh still limits silhouette and interior detail.

## Forklift · reported ready, awaiting device check

2cece24 passed all Node gates, verify.py only HANDOFF.md. [Toyota Geneo](https://upload.wikimedia.org/wikipedia/commons/c/c2/Toyota_L%26F_Geneo_005.JPG) and [working forklift](https://upload.wikimedia.org/wikipedia/commons/3/38/Shipprovisioning.jpg) informed the twin rams, chain guides, slotted cover, solid tires, step and dark steel cage finish. Replaced uniform .44 roughness with .46 enamel, .48 mast and .89 rubber masks. Preserved the original 3.94 m envelope, separated forks from chassis collision, then adjusted width for the projecting lugs. Compared side and mast renders and reviewed the tine approach. Cab and controls remain sourced from the existing GLB.

## Cargo aircraft · reported ready, awaiting device check

7eec25c passed all Node gates, verify.py only HANDOFF.md. Replaced a 4.9 × 27.66 m rectangle with sections of cargo.glb clipped at 1.8 m. Aft limit −13.83 → −3.77 m. The actual free() check at yaw .33 and normal player radius accepted local centreline z −13, −9, −5 and −4.1, rejected −3, both main gear and nose gear, and accepted (5,1) below the wing. Reviewed tail and walk-under views. Bounds approximate the silhouette in steps, not triangle physics.

## Mobile power · reported ready, awaiting device check

23f2538 passed all Node gates, verify.py only HANDOFF.md. Studied [Caterpillar Olympian](https://upload.wikimedia.org/wikipedia/commons/f/f6/Caterpillar_%28Olympian%29_Generator_Set.jpg) and [Cummins](https://upload.wikimedia.org/wikipedia/commons/e/e0/Cumminspower.jpg). Generator enamel and running gear roughness .94 → .51 and .78 nominal. Fitted louver intake, catches, hub bolts and jack, including clamp collision. Checked the cable and generator approach renders. Reverse camera was obstructed by staff. Both trailer tower sizes get tapered drawbar collision only. Lighting remains untouched. Any building-mounted generators are outside this department.

## Collision follow-up · reported ready, awaiting device check

148fca0 passed all Node gates, verify.py only HANDOFF.md. The assembled-mesh audit found missing helicopter projection up to 143 mm at the door pillar. Fitted the rail, rotorcraft wheels, nose, doors and tail strut and added an assembled airframe test. Silverado body box 2.03 × 5.842 → 2.078 × 5.852 m including trim, plus fitted steps, mirrors and tread. Both clearances are tested in local metres. Vehicle collision uses the existing 2D movement solver and 1.8 m pedestrian envelope, not exact mesh physics.

## Load failure and handoff to Bob · reported ready, awaiting device check

a991934 passed all Node gates. Only verify.py HANDOFF.md remains from baseline. A terminal placement exception was logged then swallowed even if collision was already registered. Forward that error to placed() for vehicles only. Tested the exhausted pickup path with a rejected asset promise. Existing retries, captain visibility and boot gate implementation are untouched.

Final Chromium check on the assembled scene found zero misses over 156,917 opaque, non-basic walk-height vertex samples across seven representative objects, within 1 mm. This checks coverage, not every possible false positive. The cargo tail probe repeated its ten results. Staff Lot at the fixed camera went from 392 calls and 529,901 triangles to 393 and 552,821. Estimated textures 688,155,184 bytes at both. No physical phone performance claim.

Review order for Bob: Silverado finish and wheel fit, helicopter nose and glazing, LTV armor, forklift step and mast, walking under the tail and past the tow bars, generator intake. Forward changes only through Bob's review. No shared documentation or cross-department edits. No open plan conflict.
