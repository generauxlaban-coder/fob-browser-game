// Canonical layout datasets for BLACKLINE.
//
// One layout dataset drives both views: the 3D builder and the top-down
// tactical renderer (topdown.mjs) consume the same records, so furniture
// and obstacle positions are identical in both views by construction, and
// the POST gate (postgate.mjs) validates the dataset itself before any
// rendering happens. See blackline-topdown-research-2026-12-21.md s.4.
//
// The FOB geometry in this build is procedural: station.mjs, campus.mjs
// and the room modules place boxes imperatively and there is no
// extractable layout table. FOB_LAYOUT below is therefore a faithful
// transcription of the current room, door and furniture structure.
// Transcription sources are cited per section. Rects are [cx, cz, w, d]
// in world metres, matching the campus.mjs rooms table format. Door
// `wall` names the edge of the FIRST room in `between` the door sits on:
// N = min-z edge, S = max-z edge, E = max-x edge, W = min-x edge.
// Furniture `cover` is low / chest / full, per research s.3 step 6.

export const EXTERIOR = 'exterior'

export const FOB_LAYOUT = {
 id: 'fob',
 name: 'Forward Operating Base',
 meta: {
  source: 'Transcribed from campus.mjs (rooms table), station.mjs (office, hangar), command.mjs, admin.mjs, quarters.mjs, galley.mjs, logistics.mjs, training.mjs.',
  notes: 'The FOB is the home base, not a mission: spawns.objective is null by design. Command HQ (command.mjs) is represented by its Captain\'s Office room; the office door opens into the HQ aisle. Furniture transcription for the briefing and gym interiors is pending; their rooms and doors are complete. Armory and lockers furniture was transcribed with the Shift 8 rebuild (weapon wall, bench, racks; cages, benches, annex partition as one rect across its door gap).'
 },
 floors: [{index: 0, rooms: ['operations', 'briefing', 'armory', 'lockers', 'barracks', 'gym', 'mess', 'medical', 'motorpool', 'office', 'hangar']},
          {index: 1, rooms: ['medical-upper', 'operations-upper', 'barracks-upper']}],
 // campus.mjs `rooms` table (name, x, z, w, d, id), plus the captain's
 // office (station.mjs floor slab 11.91 x 9.97 at [0,-3.885]) and
 // Hangar 05 (station.mjs, fx=-6, fz=-37, clad walls at x=fx+-12,
 // z from -48 to -25.9).
 rooms: [
  {id: 'operations', name: 'Operations', type: 'office', rect: [-14.35, -4.4, 16, 12]},
  {id: 'operations-upper', name: 'Operations — Analyst Floor', type: 'office', rect: [-14.35, -4.4, 16, 12]},
  {id: 'briefing', name: 'Briefing', type: 'briefing', rect: [14.2, -3.9, 15, 11]},
  {id: 'armory', name: 'Armory', type: 'armory', rect: [27, -28, 12, 16]},
  {id: 'lockers', name: 'Lockers', type: 'lockers', rect: [41, -28, 12, 16]},
  {id: 'barracks', name: 'Barracks', type: 'quarters', rect: [42, -5, 17, 16]},
  {id: 'barracks-upper', name: 'Barracks — Upper Berthing', type: 'quarters', rect: [42, -5, 17, 16]},
  {id: 'gym', name: 'Gym', type: 'gym', rect: [58.3, -5, 14.4, 16]},
  {id: 'mess', name: 'Mess hall', type: 'mess', rect: [40, 18, 18, 14]},
  {id: 'medical', name: 'Medical', type: 'medical', rect: [20, 18, 20, 14]},
  {id: 'medical-upper', name: 'Medical — Ward 2', type: 'medical', rect: [20, 18, 20, 14]},
  {id: 'motorpool', name: 'Motor pool', type: 'motorpool', rect: [-42, 19, 19, 12]},
  {id: 'office', name: "Captain's Office", type: 'office', rect: [0, -3.885, 11.91, 9.97]},
  {id: 'hangar', name: 'Hangar 05', type: 'hangar', rect: [-6, -36.95, 24.8, 22.1]}
 ],
 // Campus room entrances are the centred opening in the south face
 // (face = cz + d/2) in quarters.mjs, admin.mjs and training.mjs shells.
 doors: [
  {id: 'operations-door', between: ['operations', EXTERIOR], at: [-14.35, 1.6], wall: 'S', width: 1.2, locked: false},
  {id: 'operations-stair', between: ['operations-upper', 'operations'], at: [-21.6, 1.6], wall: 'S', width: 1, locked: false},
  {id: 'briefing-door', between: ['briefing', EXTERIOR], at: [14.2, 1.6], wall: 'S', width: 1.2, locked: false},
  {id: 'armory-door', between: ['armory', EXTERIOR], at: [27, -20], wall: 'S', width: 1.2, locked: false},
  // East wall door to the covered range walkway, training.mjs shell.
  {id: 'armory-range-door', between: ['armory', EXTERIOR], at: [33, -22], wall: 'E', width: 1.2, locked: false},
  {id: 'lockers-door', between: ['lockers', EXTERIOR], at: [41, -20], wall: 'S', width: 1.2, locked: false},
  {id: 'barracks-door', between: ['barracks', EXTERIOR], at: [42, 3], wall: 'S', width: 1.2, locked: false},
  {id: 'barracks-stair', between: ['barracks-upper', 'barracks'], at: [49.6, -13], wall: 'N', width: 1, locked: false},
  {id: 'gym-door', between: ['gym', EXTERIOR], at: [58.3, 3], wall: 'S', width: 1.2, locked: false},
  {id: 'mess-door', between: ['mess', EXTERIOR], at: [40, 25], wall: 'S', width: 1.8, locked: false},
  {id: 'medical-door', between: ['medical', EXTERIOR], at: [20, 25], wall: 'S', width: 2.2, locked: false},
  {id: 'medical-stair', between: ['medical-upper', 'medical'], at: [28.7, 25], wall: 'S', width: 1, locked: false},
  // Vehicle shutter throat, logistics.mjs shell.
  {id: 'motorpool-door', between: ['motorpool', EXTERIOR], at: [-42, 25], wall: 'S', width: 8.6, locked: false},
  {id: 'office-door', between: ['office', EXTERIOR], at: [0, 1.1], wall: 'S', width: 1.1, locked: false},
  {id: 'hangar-front', between: ['hangar', EXTERIOR], at: [-6, -25.9], wall: 'S', width: 12, locked: false},
  {id: 'hangar-rear', between: ['hangar', EXTERIOR], at: [-6, -48], wall: 'N', width: 5, locked: false}
 ],
 furniture: [
  // Captain's office, station.mjs barrier() calls.
  {id: 'office-desk', room: 'office', kind: 'desk', at: [0, -5], size: [3.75, 1.47], cover: 'chest'},
  {id: 'office-bookshelf-w', room: 'office', kind: 'bookshelf', at: [-4.07, -8], size: [2.2, .82], cover: 'full'},
  {id: 'office-bookshelf-e', room: 'office', kind: 'bookshelf', at: [4.07, -8], size: [2.2, .82], cover: 'full'},
  {id: 'office-sofa', room: 'office', kind: 'sofa', at: [-4.91, -1.15], size: [1.4, 3], cover: 'low'},
  {id: 'office-cabinet', room: 'office', kind: 'cabinet', at: [4.83, -4.4], size: [1.12, 3], cover: 'chest'},
  {id: 'office-archive', room: 'office', kind: 'archive', at: [-5.13, -4.6], size: [.73, 2.42], cover: 'full'},
  {id: 'office-armchair', room: 'office', kind: 'armchair', at: [-.47, -7.43], size: [.96, 1.13], cover: 'low'},
  // Mess hall, campus.mjs interior (tables) and galley serving line.
  {id: 'mess-table-1', room: 'mess', kind: 'table', at: [35.46, 15.9], size: [4.65, 1.01], cover: 'low'},
  {id: 'mess-table-2', room: 'mess', kind: 'table', at: [44.54, 15.9], size: [4.65, 1.01], cover: 'low'},
  {id: 'mess-table-3', room: 'mess', kind: 'table', at: [35.46, 19.26], size: [4.65, 1.01], cover: 'low'},
  {id: 'mess-table-4', room: 'mess', kind: 'table', at: [44.54, 19.26], size: [4.65, 1.01], cover: 'low'},
  {id: 'mess-table-5', room: 'mess', kind: 'table', at: [35.46, 22.62], size: [4.65, 1.01], cover: 'low'},
  {id: 'mess-table-6', room: 'mess', kind: 'table', at: [44.54, 22.62], size: [4.65, 1.01], cover: 'low'},
  {id: 'mess-counter', room: 'mess', kind: 'serving counter', at: [40, 13.62], size: [13.3, 1.15], cover: 'chest'},
  {id: 'mess-fridge-w', room: 'mess', kind: 'fridge', at: [33.23, 11.83], size: [1.44, 1.01], cover: 'full'},
  {id: 'mess-fridge-e', room: 'mess', kind: 'fridge', at: [46.77, 11.83], size: [1.44, 1.01], cover: 'full'},
  // Medical, medical.mjs (rebuilt 20 x 14 over two stories; upper
  // floor furniture is not transcribed).
  {id: 'medical-reception', room: 'medical', kind: 'reception desk', at: [17.6, 20.3], size: [3.2, .75], cover: 'chest'},
  {id: 'medical-board', room: 'medical', kind: 'partition', at: [13.6, 19.6], size: [2.86, .16], cover: 'full'},
  {id: 'medical-waiting-1', room: 'medical', kind: 'waiting seats', at: [13.125, 23.7], size: [4.4, .62], cover: 'low'},
  {id: 'medical-waiting-2', room: 'medical', kind: 'waiting seats', at: [13.125, 21.7], size: [4.4, .62], cover: 'low'},
  {id: 'medical-station', room: 'medical', kind: 'counter', at: [21.3, 17.9], size: [3.6, .75], cover: 'chest'},
  {id: 'medical-triage-1', room: 'medical', kind: 'bed', at: [28.82, 16.75], size: [2.15, .88], cover: 'low'},
  {id: 'medical-triage-2', room: 'medical', kind: 'bed', at: [28.82, 18.85], size: [2.15, .88], cover: 'low'},
  {id: 'medical-treatment', room: 'medical', kind: 'bed', at: [19.2, 12.33], size: [1.1, 2.3], cover: 'low'},
  {id: 'medical-consult', room: 'medical', kind: 'desk', at: [24.3, 13.2], size: [1.6, .8], cover: 'chest'},
  {id: 'medical-pharmacy', room: 'medical', kind: 'counter', at: [28.35, 11.425], size: [2.04, .62], cover: 'chest'},
  {id: 'medical-bed-1', room: 'medical', kind: 'bed', at: [12.3, 12.33], size: [1.1, 2.3], cover: 'low'},
  {id: 'medical-bed-2', room: 'medical', kind: 'bed', at: [15.1, 12.33], size: [1.1, 2.3], cover: 'low'},
  {id: 'medical-wheelchair', room: 'medical', kind: 'wheelchair', at: [10.6, 21.5], size: [.62, .62], cover: 'low'},
  {id: 'medical-break', room: 'medical', kind: 'table', at: [15.2, 17.4], size: [1.3, .8], cover: 'low'},
  // Motor pool, logistics.mjs interior().
  {id: 'motorpool-lift-w', room: 'motorpool', kind: 'vehicle lift', at: [-44.52, 18.68], size: [.68, 3.19], cover: 'chest'},
  {id: 'motorpool-lift-e', room: 'motorpool', kind: 'vehicle lift', at: [-39.48, 18.68], size: [.68, 3.19], cover: 'chest'},
  {id: 'motorpool-bench-w', room: 'motorpool', kind: 'workbench', at: [-49, 13.91], size: [3.97, 1.26], cover: 'chest'},
  {id: 'motorpool-bench-e', room: 'motorpool', kind: 'workbench', at: [-35, 13.91], size: [3.97, 1.26], cover: 'chest'},
  {id: 'motorpool-chest-w', room: 'motorpool', kind: 'tool chest', at: [-49, 17.13], size: [1.67, .89], cover: 'chest'},
  {id: 'motorpool-chest-e', room: 'motorpool', kind: 'tool chest', at: [-35, 17.13], size: [1.67, .89], cover: 'chest'},
  {id: 'motorpool-shelves-w', room: 'motorpool', kind: 'shelves', at: [-50.64, 21.61], size: [.55, 1.18], cover: 'full'},
  {id: 'motorpool-shelves-e', room: 'motorpool', kind: 'shelves', at: [-33.36, 21.61], size: [.55, 1.18], cover: 'full'},
  {id: 'motorpool-tyres-w', room: 'motorpool', kind: 'tyre stack', at: [-49, 23.12], size: [.94, .94], cover: 'low'},
  {id: 'motorpool-tyres-e', room: 'motorpool', kind: 'tyre stack', at: [-35, 23.12], size: [.94, .94], cover: 'low'},
  // Barracks, quarters.mjs barracks() (Shift 9 rebuild: partitions,
  // bunk rows, dayroom and washroom re-derived for the 17 x 16
  // footprint; WC stalls added).
  {id: 'barracks-partition-w', room: 'barracks', kind: 'berthing partition', at: [36.7, -4.9], size: [6.2, .14], cover: 'full'},
  {id: 'barracks-partition-e', room: 'barracks', kind: 'berthing partition', at: [47.3, -4.9], size: [6.2, .14], cover: 'full'},
  {id: 'barracks-bunk-1', room: 'barracks', kind: 'bunk', at: [36.7, -11.4], size: [2.29, 1.05], cover: 'low'},
  {id: 'barracks-bunk-2', room: 'barracks', kind: 'bunk', at: [36.7, -8.7], size: [2.29, 1.05], cover: 'low'},
  {id: 'barracks-bunk-3', room: 'barracks', kind: 'bunk', at: [36.7, -6], size: [2.29, 1.05], cover: 'low'},
  {id: 'barracks-bunk-4', room: 'barracks', kind: 'bunk', at: [47.3, -11.4], size: [2.29, 1.05], cover: 'low'},
  {id: 'barracks-bunk-5', room: 'barracks', kind: 'bunk', at: [47.3, -8.7], size: [2.29, 1.05], cover: 'low'},
  {id: 'barracks-bunk-6', room: 'barracks', kind: 'bunk', at: [47.3, -6], size: [2.29, 1.05], cover: 'low'},
  {id: 'barracks-couch', room: 'barracks', kind: 'dayroom couch', at: [34.65, .25], size: [1.08, 3.68], cover: 'low'},
  {id: 'barracks-card-table', room: 'barracks', kind: 'card table', at: [37.8, .16], size: [1.49, 1.16], cover: 'low'},
  {id: 'barracks-washroom-partition-1', room: 'barracks', kind: 'washroom partition', at: [45.2, 1.24], size: [.13, 3.45], cover: 'full'},
  {id: 'barracks-washroom-partition-2', room: 'barracks', kind: 'washroom partition', at: [47.6, 1.87], size: [5, .14], cover: 'full'},
  {id: 'barracks-wc-stalls', room: 'barracks', kind: 'wc stalls', at: [49.1, 2.4], size: [2.4, 1], cover: 'full'},
  // Operations, operations.mjs interior() (Shift 9 rebuild; the
  // plotting table, server room and evidence board replaced the
  // admin.mjs transcription).
  {id: 'operations-map-table', room: 'operations', kind: 'map table', at: [-16.5, -2.9], size: [2.95, 1.84], cover: 'chest'},
  {id: 'operations-comms-partition', room: 'operations', kind: 'comms partition', at: [-10.6, -7.9], size: [.14, 4.6], cover: 'full'},
  {id: 'operations-server-racks', room: 'operations', kind: 'server racks', at: [-8.6, -9.5], size: [3.8, .95], cover: 'full'},
  {id: 'operations-evidence-board', room: 'operations', kind: 'evidence board', at: [-19.3, -10.13], size: [5.28, .3], cover: 'full'},
  // Armory, training.mjs issue branch and armory5.mjs (Shift 8
  // rebuild: wall and bench on the new rear wall, four rack rows).
  {id: 'armory-weapon-wall', room: 'armory', kind: 'weapon wall', at: [27, -35.5], size: [7.85, .6], cover: 'full'},
  {id: 'armory-bench', room: 'armory', kind: 'gunsmith bench', at: [27, -30.5], size: [4, 1.1], cover: 'chest'},
  {id: 'armory-rack-w1', room: 'armory', kind: 'storage rack', at: [22.03, -33.93], size: [1.18, 2.72], cover: 'full'},
  {id: 'armory-rack-w2', room: 'armory', kind: 'storage rack', at: [22.03, -30.73], size: [1.18, 2.72], cover: 'full'},
  {id: 'armory-rack-w3', room: 'armory', kind: 'storage rack', at: [22.03, -27.53], size: [1.18, 2.72], cover: 'full'},
  {id: 'armory-rack-w4', room: 'armory', kind: 'storage rack', at: [22.03, -24.33], size: [1.18, 2.72], cover: 'full'},
  {id: 'armory-rack-e1', room: 'armory', kind: 'storage rack', at: [31.97, -33.93], size: [1.18, 2.72], cover: 'full'},
  {id: 'armory-rack-e2', room: 'armory', kind: 'storage rack', at: [31.97, -30.73], size: [1.18, 2.72], cover: 'full'},
  {id: 'armory-rack-e3', room: 'armory', kind: 'storage rack', at: [31.97, -27.53], size: [1.18, 2.72], cover: 'full'},
  {id: 'armory-rack-e4', room: 'armory', kind: 'storage rack', at: [31.97, -24.33], size: [1.18, 2.72], cover: 'full'},
  // Lockers, training.mjs locker branch (Shift 8 rebuild: twelve
  // cages at lockerPosition(), four benches, annex partition).
  {id: 'lockers-cage-1', room: 'lockers', kind: 'gear cage', at: [35.72, -31.3], size: [1.14, 1.68], cover: 'full'},
  {id: 'lockers-cage-2', room: 'lockers', kind: 'gear cage', at: [35.72, -29.54], size: [1.14, 1.68], cover: 'full'},
  {id: 'lockers-cage-3', room: 'lockers', kind: 'gear cage', at: [35.72, -27.78], size: [1.14, 1.68], cover: 'full'},
  {id: 'lockers-cage-4', room: 'lockers', kind: 'gear cage', at: [35.72, -26.02], size: [1.14, 1.68], cover: 'full'},
  {id: 'lockers-cage-5', room: 'lockers', kind: 'gear cage', at: [35.72, -24.26], size: [1.14, 1.68], cover: 'full'},
  {id: 'lockers-cage-6', room: 'lockers', kind: 'gear cage', at: [35.72, -22.5], size: [1.14, 1.68], cover: 'full'},
  {id: 'lockers-cage-7', room: 'lockers', kind: 'gear cage', at: [46.28, -31.3], size: [1.14, 1.68], cover: 'full'},
  {id: 'lockers-cage-8', room: 'lockers', kind: 'gear cage', at: [46.28, -29.54], size: [1.14, 1.68], cover: 'full'},
  {id: 'lockers-cage-9', room: 'lockers', kind: 'gear cage', at: [46.28, -27.78], size: [1.14, 1.68], cover: 'full'},
  {id: 'lockers-cage-10', room: 'lockers', kind: 'gear cage', at: [46.28, -26.02], size: [1.14, 1.68], cover: 'full'},
  {id: 'lockers-cage-11', room: 'lockers', kind: 'gear cage', at: [46.28, -24.26], size: [1.14, 1.68], cover: 'full'},
  {id: 'lockers-cage-12', room: 'lockers', kind: 'gear cage', at: [46.28, -22.5], size: [1.14, 1.68], cover: 'full'},
  {id: 'lockers-bench-1', room: 'lockers', kind: 'bench', at: [38.52, -29.6], size: [1.87, .38], cover: 'low'},
  {id: 'lockers-bench-2', room: 'lockers', kind: 'bench', at: [43.48, -29.6], size: [1.87, .38], cover: 'low'},
  {id: 'lockers-bench-3', room: 'lockers', kind: 'bench', at: [38.52, -24.6], size: [1.87, .38], cover: 'low'},
  {id: 'lockers-bench-4', room: 'lockers', kind: 'bench', at: [43.48, -24.6], size: [1.87, .38], cover: 'low'},
  {id: 'lockers-annex-partition', room: 'lockers', kind: 'annex partition', at: [41, -32.8], size: [11.74, .14], cover: 'full'},
  // Hangar 05, station.mjs pallet stacks and rack units.
  {id: 'hangar-rack-1', room: 'hangar', kind: 'rack', at: [3.57, -40.22], size: [1.39, 3.83], cover: 'full'},
  {id: 'hangar-rack-2', room: 'hangar', kind: 'rack', at: [3.57, -36.05], size: [1.39, 3.83], cover: 'full'},
  {id: 'hangar-rack-3', room: 'hangar', kind: 'rack', at: [3.57, -31.88], size: [1.39, 3.83], cover: 'full'},
  {id: 'hangar-crate-1', room: 'hangar', kind: 'crate stack', at: [-13.7, -45.39], size: [1.77, 1.54], cover: 'chest'},
  {id: 'hangar-crate-2', room: 'hangar', kind: 'crate stack', at: [-11.7, -45.39], size: [1.77, 1.54], cover: 'chest'},
  {id: 'hangar-crate-3', room: 'hangar', kind: 'crate stack', at: [-9.7, -45.39], size: [1.77, 1.54], cover: 'chest'},
  {id: 'hangar-crate-4', room: 'hangar', kind: 'crate stack', at: [-2.3, -45.39], size: [1.77, 1.54], cover: 'chest'},
  {id: 'hangar-crate-5', room: 'hangar', kind: 'crate stack', at: [-.3, -45.39], size: [1.77, 1.54], cover: 'chest'},
  {id: 'hangar-crate-6', room: 'hangar', kind: 'crate stack', at: [1.7, -45.39], size: [1.77, 1.54], cover: 'chest'}
 ],
 spawns: {entries: [[0, 53]], extraction: [0, 53], objective: null}
}

// Cedar House, transcribed from game.mjs begin(): the ground slab is
// 16 x 14 centred [0,-1]; walls are the wall() calls and the extra
// walls.push() entries in begin(); furniture walls are the oak boxes
// and sofa footprints in the same function. Mission-local coordinates.
export const CEDAR_LAYOUT = {
 id: 'cedar-house',
 name: 'Cedar House',
 meta: {
  source: 'game.mjs begin() (wall calls, walls.push entries, furnish footprints).',
  notes: 'Hostage spot is one of five in game.mjs ([-6,-3],[6,-3],[0,-6],[-4,3.8],[4,3.8]); the dataset records the central spot. Guard spots [-5,-4.7],[5,-4.7] and one of [-2,1.1]/[2,1.1] are placement pools, not fixed spawns, so they are not recorded as spawns here.'
 },
 floors: [{index: 0, rooms: ['living', 'central', 'west-middle', 'east-middle', 'west-rear', 'east-rear']}],
 rooms: [
  {id: 'living', name: 'Living room', type: 'living', rect: [0, 2.5, 16, 7]},
  {id: 'central', name: 'Central room', type: 'hall', rect: [0, -4.5, 6, 7]},
  {id: 'west-middle', name: 'West middle room', type: 'room', rect: [-5.5, -2.05, 5, 2.1]},
  {id: 'east-middle', name: 'East middle room', type: 'room', rect: [5.5, -2.05, 5, 2.1]},
  {id: 'west-rear', name: 'West rear room', type: 'bedroom', rect: [-5.5, -5.55, 5, 4.9]},
  {id: 'east-rear', name: 'East rear room', type: 'bedroom', rect: [5.5, -5.55, 5, 4.9]}
 ],
 doors: [
  // Gap in the front wall segments (wall(+-5,6,6,.24)) at z=6.
  {id: 'cedar-entry', between: ['living', EXTERIOR], at: [0, 6], wall: 'S', width: 4, locked: false},
  // Gap in the cross wall (wall(+-5,-1,6,.22)) at z=-1.
  {id: 'cedar-living-central', between: ['living', 'central'], at: [0, -1], wall: 'N', width: 4, locked: false},
  // Open sides: the x=+-3 partition walls span only z -8..-3.1.
  {id: 'cedar-central-west', between: ['central', 'west-middle'], at: [-3, -2.05], wall: 'W', width: 2.1, locked: false},
  {id: 'cedar-central-east', between: ['central', 'east-middle'], at: [3, -2.05], wall: 'E', width: 2.1, locked: false},
  // Rear rooms open at their front edge (z=-3.1) to the middle rooms.
  {id: 'cedar-west-rear-door', between: ['west-middle', 'west-rear'], at: [-5.5, -3.1], wall: 'N', width: 5, locked: false},
  {id: 'cedar-east-rear-door', between: ['east-middle', 'east-rear'], at: [5.5, -3.1], wall: 'N', width: 5, locked: false}
 ],
 furniture: [
  {id: 'cedar-sofa-w', room: 'living', kind: 'sofa', at: [-5.65, 5.22], size: [2.9, .98], cover: 'low'},
  {id: 'cedar-sofa-e', room: 'living', kind: 'sofa', at: [5.65, 5.22], size: [2.9, .98], cover: 'low'},
  {id: 'cedar-counter-w', room: 'living', kind: 'counter', at: [-6, 1.5], size: [1.8, 1], cover: 'chest'},
  {id: 'cedar-counter-e', room: 'living', kind: 'counter', at: [6, 1.5], size: [1.8, 1], cover: 'chest'},
  {id: 'cedar-cabinet-w', room: 'west-rear', kind: 'cabinet', at: [-5, -6], size: [1.7, 1.1], cover: 'chest'},
  {id: 'cedar-cabinet-e', room: 'east-rear', kind: 'cabinet', at: [5, -6], size: [1.7, 1.1], cover: 'chest'}
 ],
 spawns: {entries: [[0, 8]], extraction: [0, 10], objective: {room: 'central', at: [0, -6]}}
}
