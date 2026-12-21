// Mission generator core for BLACKLINE (standalone, not wired into
// the playable loop). Produces layout datasets in the exact canonical
// shape of layout.mjs, validated by the POST gate (postgate.mjs)
// before anything is returned: a candidate that fails POST is
// regenerated with the next attempt seed, and a layout that cannot
// pass is never returned. See
// blackline-topdown-research-2026-12-21.md s.3 and s.5, and the
// generative vision doc s.3 (believable architecture rules).
//
// Method: one guillotine partition of the footprint per building,
// room types carried through the partition in zone order (social,
// service, circulation, private) so neighbours tend to make sense;
// doors come from a rule-filtered spanning tree over the shared-wall
// graph (plus a few loop edges), so the three adjacency rules, the
// bathroom/closet door rules and lockout-proofing hold by
// construction and are then proven by POST. Furniture is placed
// against walls, inside its room, clear of every door zone.
//
// generateMission({tier, seed, difficulty}) ->
//   {layout, report}   layout is null only if the retry bound ran out.

import {EXTERIOR} from './layout.mjs'
import {validateLayout} from './postgate.mjs'

export const MAX_ATTEMPTS = 50

// ---------------------------------------------------------------- RNG
// mulberry32 over an FNV-1a hash of (seed, salt): every attempt and
// every dressing pass gets its own reproducible stream.
function hashSeed(seed, salt) {
 let h = 0x811c9dc5
 const s = String(seed) + '|' + salt
 for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) }
 return h >>> 0
}
export function rngFromSeed(seed, salt = '') {
 let a = hashSeed(seed, salt)
 return () => {
  a |= 0; a = a + 0x6D2B79F5 | 0
  let t = Math.imul(a ^ a >>> 15, 1 | a)
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t
  return ((t ^ t >>> 14) >>> 0) / 4294967296
 }
}
const pick = (rng, arr) => arr[Math.floor(rng() * arr.length)]
const range = (rng, lo, hi) => lo + rng() * (hi - lo)
const r2 = v => Math.round(v * 100) / 100

// ------------------------------------------------------------ geometry
const EPS = .03
const edges = r => ({N: r[1] - r[3] / 2, S: r[1] + r[3] / 2, W: r[0] - r[2] / 2, E: r[0] + r[2] / 2})
const rectOf = (cx, cz, w, d) => [r2(cx), r2(cz), r2(w), r2(d)]
function overlapLen(a0, a1, b0, b1) { return Math.min(a1, b1) - Math.max(a0, b0) }
// Shared wall between two rects: {len, axis, at} or null. axis 'x'
// means the wall is the vertical line x=at (rooms side by side).
function sharedWall(a, b) {
 const ea = edges(a), eb = edges(b)
 if (Math.abs(ea.E - eb.W) < EPS || Math.abs(eb.E - ea.W) < EPS) {
  const len = overlapLen(ea.N, ea.S, eb.N, eb.S)
  if (len > .05) return {len, axis: 'x', at: Math.abs(ea.E - eb.W) < EPS ? ea.E : ea.W}
 }
 if (Math.abs(ea.S - eb.N) < EPS || Math.abs(eb.S - ea.N) < EPS) {
  const len = overlapLen(ea.W, ea.E, eb.W, eb.E)
  if (len > .05) return {len, axis: 'z', at: Math.abs(ea.S - eb.N) < EPS ? ea.S : ea.N}
 }
 return null
}
const overlaps = (a, b) => // positive-area overlap of two [cx,cz,w,d]
 overlapLen(a[0] - a[2] / 2, a[0] + a[2] / 2, b[0] - b[2] / 2, b[0] + b[2] / 2) > 0 &&
 overlapLen(a[1] - a[3] / 2, a[1] + a[3] / 2, b[1] - b[3] / 2, b[1] + b[3] / 2) > 0

// Door clear zone on one side of a door, replicating postgate.mjs so
// furniture placement avoids exactly what POST will check. side +1 is
// into the first room of door.between, -1 out of it.
function doorZone(door, side) {
 const [x, z] = door.at, w = door.width, depth = Math.min(w, 1.2)
 const horiz = door.wall === 'N' || door.wall === 'S'
 const dir = (door.wall === 'S' || door.wall === 'E') ? 1 : -1
 const inward = side > 0 ? -dir : dir
 if (horiz) {
  const z0 = z + Math.min(0, inward * depth), z1 = z + Math.max(0, inward * depth)
  return [x, (z0 + z1) / 2, w, Math.abs(z1 - z0)]
 }
 const x0 = x + Math.min(0, inward * depth), x1 = x + Math.max(0, inward * depth)
 return [(x0 + x1) / 2, z, Math.abs(x1 - x0), w]
}

// ------------------------------------------------------- room programs
// Ordered item lists: the partition keeps list neighbours near each
// other, so the order is the zoning (social, service, circulation,
// private). Areas are nominal square metres, jittered per attempt.
const PROGRAMS = {
 apartment: [ // tiny: one small unit
  ['living', 15], ['kitchen', 7.5], ['hall', 6], ['bedroom', 11], ['bathroom', 4], ['closet', 2]
 ],
 house: [ // small: single-story house
  ['living', 18], ['dining', 9], ['kitchen', 9], ['hall', 7],
  ['bedroom', 12], ['bedroom', 10], ['bathroom', 4.5], ['closet', 2]
 ]
}
const ROOM_NAMES = {
 living: 'Living room', dining: 'Dining room', kitchen: 'Kitchen', hall: 'Hall',
 bedroom: 'Bedroom', bathroom: 'Bathroom', closet: 'Closet', utility: 'Utility room',
 office: 'Office', storage: 'Storage', garage: 'Garage', stairs: 'Stairwell'
}

// Door rules beyond the POST three: bathrooms open to a hall or an
// ensuite bedroom only; a closet has exactly one door, to a bedroom
// or a hall; bedrooms never open to kitchens or other bedrooms.
const TERMINAL = new Set(['bathroom', 'closet']) // doors in, never a through-route
const DOOR_RULES = {
 bathroom: new Set(['hall', 'bedroom']),
 closet: new Set(['bedroom', 'hall']),
 kitchen: new Set(['hall', 'living', 'dining', 'utility']),
 bedroom: new Set(['hall', 'living', 'bathroom', 'closet']),
 garage: new Set(['hall', 'utility', 'living']),
 stairs: new Set(['hall', 'living']),
 dining: new Set(['hall', 'living', 'kitchen']),
 office: new Set(['hall', 'living']),
 utility: new Set(['hall', 'kitchen', 'garage', 'living']),
 storage: new Set(['hall', 'utility', 'garage']),
 living: new Set(['hall', 'kitchen', 'dining', 'bedroom', 'office', 'utility', 'garage', 'stairs', 'living']),
 hall: new Set(['living', 'dining', 'kitchen', 'bedroom', 'bathroom', 'closet', 'utility', 'office', 'storage', 'garage', 'stairs', 'hall'])
}
const doorAllowed = (ta, tb) => (DOOR_RULES[ta]?.has(tb) ?? true) && (DOOR_RULES[tb]?.has(ta) ?? true)

// ------------------------------------------------------------- furniture
// [kind, w, d, cover] in want order; placed against walls, first fit.
const FURNISH = {
 living: [['sofa', 2.2, .95, 'low'], ['tv stand', 1.8, .45, 'chest'], ['armchair', .9, .9, 'low'], ['table', 1.5, .85, 'low'], ['bookshelf', 1.2, .35, 'full']],
 kitchen: [['counter', 1.4, .65, 'chest'], ['counter', 1.2, .65, 'chest'], ['stove', .65, .65, 'chest'], ['fridge', .8, .75, 'full'], ['sink', .9, .6, 'chest']],
 bedroom: [['bed', 1.5, 2.0, 'low'], ['wardrobe', 1.6, .6, 'full'], ['nightstand', .5, .45, 'low'], ['desk', 1.3, .6, 'chest']],
 bathroom: [['tub', 1.7, .75, 'low'], ['sink', .9, .5, 'chest'], ['toilet', .65, .45, 'low'], ['shower', .9, .9, 'low']],
 hall: [['shelf', 1.0, .35, 'full'], ['bench', 1.2, .4, 'low']],
 closet: [['shelf', 1.0, .4, 'full'], ['shelf', .8, .4, 'full']],
 dining: [['table', 1.9, 1.0, 'low'], ['sideboard', 1.5, .45, 'chest']],
 utility: [['washer', .7, .65, 'chest'], ['appliance', .7, .65, 'chest'], ['shelf', 1.1, .4, 'full'], ['water heater', .7, .7, 'full']],
 office: [['desk', 1.5, .7, 'chest'], ['bookshelf', 1.2, .35, 'full'], ['cabinet', 1.0, .5, 'full']],
 storage: [['shelves', 1.2, .5, 'full'], ['crate stack', 1.1, 1.1, 'chest'], ['shelves', 1.0, .5, 'full']],
 garage: [['workbench', 1.8, .6, 'chest'], ['shelves', 1.2, .5, 'full'], ['tyre stack', .9, .9, 'low']],
 stairs: []
}

function furnish(rng, room, zones, out, prefix) {
 const e = edges(room.rect)
 const placed = []
 const walls = ['N', 'S', 'W', 'E'].sort(() => rng() - .5)
 for (const [kind, w, d, cover] of FURNISH[room.type] || []) {
  let done = false
  for (const wall of walls) {
   if (done) break
   const horiz = wall === 'N' || wall === 'S'
   // On N/S walls the piece keeps its [w,d]; on W/E walls it rotates.
   const xs = horiz ? w : d, zs = horiz ? d : w
   const lo = (horiz ? e.W : e.N) + (horiz ? xs : zs) / 2 + .04
   const hi = (horiz ? e.E : e.S) - (horiz ? xs : zs) / 2 - .04
   if (hi < lo) continue
   const cross = horiz
    ? (wall === 'N' ? e.N + zs / 2 + .02 : e.S - zs / 2 - .02)
    : (wall === 'W' ? e.W + xs / 2 + .02 : e.E - xs / 2 - .02)
   const start = lo + rng() * (hi - lo)
   for (let t = 0; t <= 10 && !done; t++) {
    const c = hi - lo < .001 ? lo : lo + ((start - lo + (hi - lo) * t / 10) % (hi - lo))
    const at = horiz ? [r2(c), r2(cross)] : [r2(cross), r2(c)]
    const rect = [at[0], at[1], xs, zs]
    if (placed.some(p => overlaps(rect, p))) continue
    if (zones.some(z => overlaps(rect, z))) continue
    placed.push(rect)
    out.push({id: `${prefix}${room.id}-${kind.replace(/\s+/g, '-')}-${placed.length + 1}`, room: room.id, kind, at, size: [xs, zs], cover})
    done = true
   }
  }
 }
}

// ------------------------------------------------------------- partition
const MIN_LEAF = 1.15
// Works on edge boxes [x0,z0,x1,z1]; the split coordinate is rounded
// once and shared by both children, so leaves tile exactly and can
// never overlap by rounding drift.
function partition(rng, box, items) {
 if (items.length === 1) {
  const [x0, z0, x1, z1] = box
  return [{type: items[0][0], rect: rectOf((x0 + x1) / 2, (z0 + z1) / 2, x1 - x0, z1 - z0)}]
 }
 const total = items.reduce((s, i) => s + i[1], 0)
 let best = 1, bestDiff = Infinity, acc = 0
 for (let k = 1; k < items.length; k++) {
  acc += items[k - 1][1]
  const diff = Math.abs(total - 2 * acc)
  if (diff < bestDiff) { bestDiff = diff; best = k }
 }
 const aItems = items.slice(0, best), bItems = items.slice(best)
 const aArea = aItems.reduce((s, i) => s + i[1], 0)
 const [x0, z0, x1, z1] = box, w = x1 - x0, d = z1 - z0
 let frac = Math.min(.82, Math.max(.18, (aArea / total) * (.9 + .2 * rng())))
 if (w >= d) {
  const sx = r2(x0 + w * frac)
  if (sx - x0 < MIN_LEAF || x1 - sx < MIN_LEAF) return null
  const a = partition(rng, [x0, z0, sx, z1], aItems)
  const b = partition(rng, [sx, z0, x1, z1], bItems)
  return a && b ? [...a, ...b] : null
 }
 const sz = r2(z0 + d * frac)
 if (sz - z0 < MIN_LEAF || z1 - sz < MIN_LEAF) return null
 const a = partition(rng, [x0, z0, x1, sz], aItems)
 const b = partition(rng, [x0, sz, x1, z1], bItems)
 return a && b ? [...a, ...b] : null
}

// ------------------------------------------------------- building builder
// One floor of one building. spec: {program, footprint:[w,d]}.
// Returns {rooms, doors, furniture, entry} in local coordinates, or
// null when this attempt's partition cannot satisfy the rules.
function buildFloor(rng, spec, floorIndex, prefix) {
 const [W, D] = spec.footprint
 const items = spec.program.map(([t, a]) => [t, a * (.85 + .3 * rng())])
 const leaves = partition(rng, [-W / 2, -D / 2, W / 2, D / 2], items)
 if (!leaves) return null
 for (const l of leaves)
  if (l.rect[2] < MIN_LEAF || l.rect[3] < MIN_LEAF || l.rect[2] * l.rect[3] < 1.6) return null

 const counts = {}
 const rooms = leaves.map(l => {
  counts[l.type] = (counts[l.type] || 0) + 1
  const n = counts[l.type]
  return {id: `${prefix}${l.type}${n > 1 ? '-' + n : ''}`, name: ROOM_NAMES[l.type] + (n > 1 ? ' ' + n : ''), type: l.type, rect: l.rect, floor: floorIndex}
 })
 const byId = new Map(rooms.map(r => [r.id, r]))

 // Shared-wall adjacency with doorable length.
 const adj = new Map(rooms.map(r => [r.id, []]))
 for (let i = 0; i < rooms.length; i++) for (let j = i + 1; j < rooms.length; j++) {
  const sw = sharedWall(rooms[i].rect, rooms[j].rect)
  if (sw) { adj.get(rooms[i].id).push({to: rooms[j].id, sw}); adj.get(rooms[j].id).push({to: rooms[i].id, sw}) }
 }
 const doorable = (a, b) => {
  const link = adj.get(a).find(l => l.to === b)
  return link && link.sw.len >= 1.0 && doorAllowed(byId.get(a).type, byId.get(b).type) ? link : null
 }

 // Believability checks on the partition itself (fail = regenerate).
 const baths = rooms.filter(r => r.type === 'bathroom')
 for (let i = 0; i < baths.length; i++) for (let j = i + 1; j < baths.length; j++) {
  const sw = sharedWall(baths[i].rect, baths[j].rect)
  if (sw && sw.len > 1.2) return null // no back-to-back bathrooms
 }
 const hall = rooms.find(r => r.type === 'hall')
 if (hall && adj.get(hall.id).length < 2) return null
 const kitchen = rooms.find(r => r.type === 'kitchen')
 if (kitchen && !adj.get(kitchen.id).some(l => ['hall', 'living', 'dining'].includes(byId.get(l.to).type) && l.sw.len >= 1.0)) return null
 for (const c of rooms.filter(r => r.type === 'closet'))
  if (!adj.get(c.id).some(l => ['bedroom', 'hall'].includes(byId.get(l.to).type) && l.sw.len >= 1.0)) return null
 for (const b of rooms.filter(r => r.type === 'bedroom'))
  if (!adj.get(b.id).some(l => ['hall', 'living'].includes(byId.get(l.to).type) && l.sw.len >= 1.0)) return null

 // Entry room: living or hall with a real exterior edge.
 const fp = edges(rectOf(0, 0, W, D))
 const extEdge = r => {
  const e = edges(r.rect)
  for (const side of ['S', 'E', 'W', 'N'])
   if (Math.abs(e[side] - fp[side]) < EPS) {
    const len = side === 'S' || side === 'N' ? r.rect[2] : r.rect[3]
    if (len >= 1.3) return side
   }
  return null
 }
 const entry = rooms.find(r => r.type === 'living' && extEdge(r)) || rooms.find(r => r.type === 'hall' && extEdge(r)) ||
  rooms.find(r => extEdge(r) && !TERMINAL.has(r.type))
 if (!entry) return null

 // Spanning tree of doors from the entry, over allowed doorable
 // edges; bathrooms and closets are leaves, never through-routes.
 const doors = []
 const doorPairs = new Set()
 const addDoor = (a, b) => {
  const link = adj.get(a).find(l => l.to === b)
  const sw = link.sw, ra = byId.get(a), rb = byId.get(b)
  let door
  if (sw.axis === 'x') {
   const west = ra.rect[0] < rb.rect[0] ? ra : rb, east = west === ra ? rb : ra
   const zMid = r2((Math.max(edges(west.rect).N, edges(east.rect).N) + Math.min(edges(west.rect).S, edges(east.rect).S)) / 2)
   door = {id: `${prefix}door-${doors.length + 1}`, between: [west.id, east.id], at: [sw.at, zMid], wall: 'E', width: r2(Math.min(1.0, Math.max(.75, sw.len - .25))), locked: false}
  } else {
   const north = ra.rect[1] < rb.rect[1] ? ra : rb, south = north === ra ? rb : ra
   const xMid = r2((Math.max(edges(north.rect).W, edges(south.rect).W) + Math.min(edges(north.rect).E, edges(south.rect).E)) / 2)
   door = {id: `${prefix}door-${doors.length + 1}`, between: [north.id, south.id], at: [xMid, sw.at], wall: 'S', width: r2(Math.min(1.0, Math.max(.75, sw.len - .25))), locked: false}
  }
  doors.push(door)
  doorPairs.add([a, b].sort().join('|'))
  return door
 }
 const seen = new Set([entry.id]), queue = [entry.id]
 while (queue.length) {
  const cur = queue.shift()
  if (TERMINAL.has(byId.get(cur).type)) continue
  for (const l of adj.get(cur)) {
   if (seen.has(l.to) || !doorable(cur, l.to)) continue
   seen.add(l.to); addDoor(cur, l.to); queue.push(l.to)
  }
 }
 if (seen.size < rooms.length) return null
 // A few loop doors for tactical choice, never into a closet/bathroom.
 for (const r of rooms) for (const l of adj.get(r.id)) {
  if (doorPairs.has([r.id, l.to].sort().join('|'))) continue
  if (TERMINAL.has(r.type) || TERMINAL.has(byId.get(l.to).type)) continue
  if (doorable(r.id, l.to) && rng() < .22) addDoor(r.id, l.to)
 }

 // Exterior doors: the entry, plus a back door where the plan earns one.
 const addExteriorDoor = (room, side, width) => {
  const e = edges(room.rect)
  const horiz = side === 'S' || side === 'N'
  const c = horiz ? room.rect[0] : room.rect[1]
  const off = (rng() - .5) * Math.max(0, (horiz ? room.rect[2] : room.rect[3]) - width - 1) * .5
  const at = horiz ? [r2(c + off), r2(e[side])] : [r2(e[side]), r2(c + off)]
  doors.push({id: `${prefix}door-${doors.length + 1}`, between: [room.id, EXTERIOR], at, wall: side, width, locked: false})
  return at
 }
 const entrySide = extEdge(entry)
 addExteriorDoor(entry, entrySide, 1.1)
 const entryDoor = doors[doors.length - 1]
 for (const r of rooms) {
  if (r === entry || TERMINAL.has(r.type)) continue
  const side = extEdge(r)
  if (side && ['kitchen', 'hall', 'dining'].includes(r.type) && rng() < .45) addExteriorDoor(r, side, .95)
 }

 // Furniture, with every door zone of this floor kept clear.
 const zonesFor = roomId => doors
  .filter(d => d.between.includes(roomId))
  .map(d => doorZone(d, d.between[0] === roomId ? +1 : -1))
 const furniture = []
 for (const r of rooms) furnish(rng, r, zonesFor(r.id), furniture, prefix)

 return {rooms, doors, furniture, entryDoor, entryRoom: entry.id}
}

// ------------------------------------------------------------- assembly
function assembleLayout(id, name, meta, buildings) {
 const floors = [], rooms = [], doors = [], furniture = []
 const floorCount = Math.max(...buildings.map(b => b.floors.length))
 for (let f = 0; f < floorCount; f++) {
  const ids = []
  for (const b of buildings) if (b.floors[f]) ids.push(...b.floors[f].rooms.map(r => r.id))
  floors.push({index: f, rooms: ids})
 }
 for (const b of buildings) for (const fl of b.floors) {
  for (const r of fl.rooms) { const {floor, ...room} = r; rooms.push(room) }
  doors.push(...fl.doors); furniture.push(...fl.furniture)
 }
 for (const b of buildings) doors.push(...(b.extraDoors || []))
 const entries = buildings.map(b => b.entryPoint)
 return {
  layout: {id, name, meta, floors, rooms, doors, furniture,
   spawns: {entries, extraction: entries[0], objective: null}},
  entries
 }
}

// Single-building tiers (tiny, small) for this stage; multi-story,
// garages and compounds arrive in later stages of the generator.
function outsidePoint(door) {
 const [x, z] = door.at
 if (door.wall === 'S') return [x, r2(z + 1.6)]
 if (door.wall === 'N') return [x, r2(z - 1.6)]
 if (door.wall === 'E') return [r2(x + 1.6), z]
 return [r2(x - 1.6), z]
}
function buildSingle(rng, program, footprint) {
 const fl = buildFloor(rng, {program: PROGRAMS[program], footprint}, 0, '')
 if (!fl) return null
 return {floors: [{rooms: fl.rooms, doors: fl.doors, furniture: fl.furniture}], entryPoint: outsidePoint(fl.entryDoor)}
}

export function generateMission(opts = {}) {
 const tier = opts.tier || 'small'
 const seed = opts.seed ?? 1
 const difficulty = opts.difficulty || 'standard'
 for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
  const rng = rngFromSeed(seed, 'attempt-' + attempt)
  let built = null
  if (tier === 'tiny') built = buildSingle(rng, 'apartment', [r2(range(rng, 8.5, 10.5)), r2(range(rng, 6.5, 8))])
  else if (tier === 'small') built = buildSingle(rng, 'house', [r2(range(rng, 10.5, 13)), r2(range(rng, 8, 10))])
  else return {layout: null, report: {tier, seed, difficulty, attempts: 0, error: `tier ${tier} not yet supported`}}
  if (!built) continue
  const {layout} = assembleLayout(`gen-${tier}-${seed}`, `Generated ${tier} (${seed})`,
   {source: 'dist/generator.mjs', seed, tier, difficulty}, [built])
  const post = validateLayout(layout)
  if (!post.pass) continue
  return {layout, report: {tier, seed, difficulty, attempts: attempt, rooms: layout.rooms.length, doors: layout.doors.length, furniture: layout.furniture.length, pass: true}}
 }
 return {layout: null, report: {tier, seed, difficulty, attempts: MAX_ATTEMPTS, pass: false}}
}
