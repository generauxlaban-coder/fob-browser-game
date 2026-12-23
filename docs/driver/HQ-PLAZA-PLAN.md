# BLACKLINE quality gap, graded from Laban's Dec 22 gameplay video

Video: 27 seconds, FOB / HQ Plaza and East Campus, Day 03, build de161d1 era.
Frames pulled at 8-second intervals, graded below. This is the evidence base, not a vibe.

## What the frames actually show

Frame 1, HQ Plaza:
- Ground is one flat dark asphalt sheet, no breakup, no patches, no wear, lane paint is showroom-clean yellow.
- HQ building is a box with a finish on it: flat facade, no depth at the entries, awning is a flat green strip.
- Glass is large and clean but the interiors behind it read empty and pale.
- Two foreground figures: the tan operator reads plastic, flat material, no fabric or gear variation. The two background figures are small and generic.
- Streetlights are thin poles with a lit head in daylight, no ground pooling visible in this light.

Frame 2, plaza road:
- Road surface dominates the frame and it is one uniform material edge to edge. No cracks, repairs, stains, tire wear, or edge detail.
- Sidewalk and curb are flat gray bands, no joints or grime lines.
- Building face on the right is mostly glass with thin mullions; interior is bright and bare.
- Nothing lives in the space: no props, clutter, signage detail, or parked anything in view.

Frame 3, East Campus close figures:
- This is the best frame and it still shows the gap: two tan operators are near-identical in material and tone, gear is molded-looking, faces and helmets are smooth.
- The green-scrubs figure is a single flat color with no fabric break-up.
- Planter grass is uniform spikes in a clean box, ground behind them is again the flat sheet.
- Interior through the glass is desks and light, readable but sparse.

## Why this is not the TikTok quality

Not one cause. In the order it costs us:

1. Builders cannot see. Every visual change is built blind and only graded when Laban walks it on his iPhone. No screenshot pass exists on this VM, so iteration speed is one walk per cycle instead of ten renders per cycle.
2. Surfaces have no second layer. The Warzone read comes from material breakup at three distances: macro variation, mid detail, close detail. Our ground and facades currently have one layer.
3. Spread too thin. Nine buildings got partial passes, so everything sits at the same flat level. No single area has ever been taken all the way.
4. Model tier on visual work. Design and geometry judgment is where frontier models separate; the free flash-tier lanes and the silent departments were carrying too much of it.

## The closing plan, ready to run on Laban's word

Pick ONE block: HQ Plaza, the exact block in this video, because the evidence is already captured for it.

Phase order, one commit per phase, gates after each, nothing else touched:
1. Ground first: asphalt breakup (patches, repairs, stains, wear lanes), concrete joints and grime at curbs, road paint worn, not new.
2. Facade depth: entry recesses, real awning structure, plinth and trim with shadow gaps, signage with thickness.
3. Glass interiors: dress the HQ interior that the glass shows, desks, people, warm interior light contrast against daylight.
4. Figures at this block: material variation on the two operator kits (fabric vs plate vs skin), scrubs broken into top, pants, shoes, skin.
5. Life layer: props and clutter placed off-grid, parked detail, planter planting that is not uniform spikes.

Visual loop for this block, binding:
- No phase merges on tests alone. Each phase ships, Laban walks just that block, screenshots come back, Bob grades frame by frame against this file before the next phase starts.
- Reference-first: each phase starts from a named reference screenshot set, not from a description.

## The one decision that is Laban's

Claude Max at $100/mo puts a frontier model in the visual driver seat full-time. The $0 route still runs this plan, slower and blinder. No spend happens without his explicit word.
