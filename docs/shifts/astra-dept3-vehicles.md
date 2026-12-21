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
