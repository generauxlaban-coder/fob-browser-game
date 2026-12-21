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
 ],
 houseGround: [ // medium: ground floor (garage attached separately)
  ['living', 20], ['dining', 10], ['kitchen', 10], ['hall', 8],
  ['utility', 6], ['bathroom', 4.5], ['bedroom', 11], ['closet', 2]
 ],
 houseUpper: [ // medium: upper floor, one type per non-stair leaf
  'hall', 'bedroom', 'bedroom', 'bedroom', 'bathroom', 'bathroom', 'closet'
 ],
 compoundGround: [ // large/largest: one house of a compound
  ['living', 15], ['kitchen', 8], ['hall', 6], ['bathroom', 4], ['bedroom', 11], ['closet', 2]
 ],
 compoundUpper: ['hall', 'bedroom', 'bedroom', 'bathroom', 'closet'],
 blockGround: [ // largest: the big shared building on the block
  ['office', 12], ['office', 11], ['storage', 8], ['hall', 10],
  ['bathroom', 4.5], ['kitchen', 9], ['utility', 6], ['office', 10]
 ],
 blockUpper: ['hall', 'office', 'office', 'office', 'storage', 'bathroom', 'closet']
}
const ROOM_NAMES = {
 living: 'Living room', dining: 'Dining room', kitchen: 'Kitchen', hall: 'Hall',
 bedroom: 'Bedroom', bathroom: 'Bathroom', closet: 'Closet', utility: 'Utility room',
 office: 'Office', storage: 'Storage', garage: 'Garage', stairs: 'Stairwell', street: 'Street'
}

// Door rules beyond the POST three: bathrooms open to a hall or an
// ensuite bedroom only; a closet has exactly one door, to a bedroom
// or a hall; bedrooms never open to kitchens or other bedrooms.
const TERMINAL = new Set(['bathroom', 'closet']) // doors in, never a through-route
const DOOR_RULES = {
 bathroom: new Set(['hall', 'bedroom', 'living']),
 closet: new Set(['bedroom', 'hall', 'living', 'stairs']),
 kitchen: new Set(['hall', 'living', 'dining', 'utility', 'stairs']),
 bedroom: new Set(['hall', 'living', 'bathroom', 'closet']),
 garage: new Set(['hall', 'utility', 'living']),
 stairs: new Set(['hall', 'living', 'kitchen', 'closet']),
 dining: new Set(['hall', 'living', 'kitchen']),
 office: new Set(['hall', 'living', 'office', 'storage', 'utility']),
 utility: new Set(['hall', 'kitchen', 'garage', 'living', 'office', 'storage']),
 storage: new Set(['hall', 'utility', 'garage', 'office']),
 living: new Set(['hall', 'kitchen', 'dining', 'bedroom', 'office', 'utility', 'garage', 'stairs', 'living', 'closet', 'bathroom']),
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
   if (horiz ? zs > room.rect[3] - .04 : xs > room.rect[2] - .04) continue // cross-axis must fit the room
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
  // Exact edge arithmetic, no rounding: both neighbours of a split
  // derive their shared edge from the same split value, so leaves
  // tile with zero drift and can never overlap by rounding.
  return [{type: items[0][0], rect: [(x0 + x1) / 2, (z0 + z1) / 2, x1 - x0, z1 - z0]}]
 }
 const total = items.reduce((s, i) => s + i[1], 0)
 // Try split points in order of area balance; a split that starves
 // a child below the minimum leaf size falls through to the next.
 const splits = []
 let acc = 0
 for (let k = 1; k < items.length; k++) {
  acc += items[k - 1][1]
  splits.push({k, diff: Math.abs(total - 2 * acc), aArea: acc})
 }
 splits.sort((a, b) => a.diff - b.diff)
 const [x0, z0, x1, z1] = box, w = x1 - x0, d = z1 - z0
 for (const {k, aArea} of splits) {
  const aItems = items.slice(0, k), bItems = items.slice(k)
  const frac = Math.min(.82, Math.max(.18, (aArea / total) * (.9 + .2 * rng())))
  if (w >= d) {
   const sx = r2(x0 + w * frac)
   if (sx - x0 < MIN_LEAF || x1 - sx < MIN_LEAF) continue
   const a = partition(rng, [x0, z0, sx, z1], aItems)
   const b = a && partition(rng, [sx, z0, x1, z1], bItems)
   if (a && b) return [...a, ...b]
  } else {
   const sz = r2(z0 + d * frac)
   if (sz - z0 < MIN_LEAF || z1 - sz < MIN_LEAF) continue
   const a = partition(rng, [x0, z0, x1, sz], aItems)
   const b = a && partition(rng, [x0, sz, x1, z1], bItems)
   if (a && b) return [...a, ...b]
  }
 }
 return null
}

// ------------------------------------------------------- building builder
function partitionLeaves(rng, footprint, program) {
 const [W, D] = footprint
 const items = program.map(([t, a]) => [t, a * (.85 + .3 * rng())])
 const leaves = partition(rng, [-W / 2, -D / 2, W / 2, D / 2], items)
 if (!leaves) return null
 for (const l of leaves)
  if (l.rect[2] < MIN_LEAF || l.rect[3] < MIN_LEAF || l.rect[2] * l.rect[3] < 1.6) return null
 return leaves
}
const swLen = (a, b) => { const sw = sharedWall(a, b); return sw ? sw.len : 0 }
function adjacencyOf(rooms) {
 const adj = new Map(rooms.map(r => [r.id, []]))
 for (let i = 0; i < rooms.length; i++) for (let j = i + 1; j < rooms.length; j++) {
  const sw = sharedWall(rooms[i].rect, rooms[j].rect)
  if (sw) { adj.get(rooms[i].id).push({to: rooms[j].id, sw}); adj.get(rooms[j].id).push({to: rooms[i].id, sw}) }
 }
 return adj
}

// Doors and furniture for one floor's room list. opts:
// {prefix, footprint, rootId, exterior, extraExterior:[{room,side,width}]}
// Returns {doors, furniture, entryDoor} or null when the floor's
// rooms cannot satisfy the believability checks or the door tree.
function planFloor(rng, rooms, opts) {
 const byId = new Map(rooms.map(r => [r.id, r]))
 const adj = adjacencyOf(rooms)
 const doorable = (a, b) => {
  const link = adj.get(a).find(l => l.to === b)
  return link && link.sw.len >= 1.0 && doorAllowed(byId.get(a).type, byId.get(b).type) ? link : null
 }
 // Believability checks on the room set itself (fail = regenerate).
 const baths = rooms.filter(r => r.type === 'bathroom')
 for (let i = 0; i < baths.length; i++) for (let j = i + 1; j < baths.length; j++)
  if (swLen(baths[i].rect, baths[j].rect) > 1.2) return null // no back-to-back bathrooms
 const hall = rooms.find(r => r.type === 'hall')
 if (hall && adj.get(hall.id).length < 2) return null
 const kitchen = rooms.find(r => r.type === 'kitchen')
 if (kitchen && !adj.get(kitchen.id).some(l => ['hall', 'living', 'dining'].includes(byId.get(l.to).type) && l.sw.len >= 1.0)) return null
 for (const c of rooms.filter(r => r.type === 'closet'))
  if (!adj.get(c.id).some(l => ['bedroom', 'hall', 'living', 'stairs'].includes(byId.get(l.to).type) && l.sw.len >= 1.0)) return null
 for (const b of rooms.filter(r => r.type === 'bedroom'))
  if (!adj.get(b.id).some(l => ['hall', 'living'].includes(byId.get(l.to).type) && l.sw.len >= 1.0)) return null

 const fp = edges(opts.footprint)
 const extEdge = r => {
  const e = edges(r.rect)
  for (const side of ['S', 'E', 'W', 'N'])
   if (Math.abs(e[side] - fp[side]) < EPS) {
    const len = side === 'S' || side === 'N' ? r.rect[2] : r.rect[3]
    if (len >= 1.3) return side
   }
  return null
 }
 let root = opts.rootId ? byId.get(opts.rootId) : null
 if (!root) {
  root = rooms.find(r => r.type === 'living' && extEdge(r)) || rooms.find(r => r.type === 'hall' && extEdge(r)) ||
   rooms.find(r => extEdge(r) && !TERMINAL.has(r.type))
  if (!root) return null
 }

 let seq = 0
 const doors = []
 const doorPairs = new Set()
 const addDoor = (a, b) => {
  const link = adj.get(a).find(l => l.to === b)
  const sw = link.sw, ra = byId.get(a), rb = byId.get(b)
  let door
  if (sw.axis === 'x') {
   const west = ra.rect[0] < rb.rect[0] ? ra : rb, east = west === ra ? rb : ra
   const zMid = r2((Math.max(edges(west.rect).N, edges(east.rect).N) + Math.min(edges(west.rect).S, edges(east.rect).S)) / 2)
   door = {id: `${opts.prefix}door-${++seq}`, between: [west.id, east.id], at: [sw.at, zMid], wall: 'E', width: r2(Math.min(1.0, Math.max(.75, sw.len - .25))), locked: false}
  } else {
   const north = ra.rect[1] < rb.rect[1] ? ra : rb, south = north === ra ? rb : ra
   const xMid = r2((Math.max(edges(north.rect).W, edges(south.rect).W) + Math.min(edges(north.rect).E, edges(south.rect).E)) / 2)
   door = {id: `${opts.prefix}door-${++seq}`, between: [north.id, south.id], at: [xMid, sw.at], wall: 'S', width: r2(Math.min(1.0, Math.max(.75, sw.len - .25))), locked: false}
  }
  doors.push(door)
  doorPairs.add([a, b].sort().join('|'))
  return door
 }
 // Spanning tree from the root; bathrooms and closets are leaves.
 const seen = new Set([root.id]), queue = [root.id]
 while (queue.length) {
  const cur = queue.shift()
  if (TERMINAL.has(byId.get(cur).type)) continue
  for (const l of adj.get(cur)) {
   if (seen.has(l.to) || !doorable(cur, l.to)) continue
   seen.add(l.to); addDoor(cur, l.to); queue.push(l.to)
  }
 }
 // Loop doors for tactical choice, never into a closet or bathroom.
 for (const r of rooms) for (const l of adj.get(r.id)) {
  if (doorPairs.has([r.id, l.to].sort().join('|'))) continue
  if (TERMINAL.has(r.type) || TERMINAL.has(byId.get(l.to).type)) continue
  if (doorable(r.id, l.to) && rng() < .22) addDoor(r.id, l.to)
 }
 // Exterior doors: the entry, earned back doors, and any the caller
 // attached (the garage's vehicle door).
 const extRooms = new Set()
 const addExteriorDoor = (room, side, width) => {
  const e = edges(room.rect)
  const horiz = side === 'S' || side === 'N'
  const c = horiz ? room.rect[0] : room.rect[1]
  const off = (rng() - .5) * Math.max(0, (horiz ? room.rect[2] : room.rect[3]) - width - 1) * .5
  const at = horiz ? [r2(c + off), r2(e[side])] : [r2(e[side]), r2(c + off)]
  const door = {id: `${opts.prefix}door-${++seq}`, between: [room.id, EXTERIOR], at, wall: side, width, locked: false}
  doors.push(door); extRooms.add(room.id)
  return door
 }
 let entryDoor = null
 if (opts.exterior) {
  entryDoor = addExteriorDoor(root, extEdge(root), 1.1)
  for (const r of rooms) {
   if (r === root || TERMINAL.has(r.type) || r.type === 'garage' || r.type === 'stairs') continue
   const side = extEdge(r)
   if (side && ['kitchen', 'hall', 'dining'].includes(r.type) && rng() < .45) addExteriorDoor(r, side, .95)
  }
 }
 for (const x of opts.extraExterior || []) addExteriorDoor(byId.get(x.room), x.side, x.width)
 // Every room is reached by the tree or by its own exterior door.
 const reached = new Set([...seen, ...extRooms])
 if (reached.size < rooms.length) return null

 const zonesFor = roomId => doors
  .filter(d => d.between.includes(roomId))
  .map(d => doorZone(d, d.between[0] === roomId ? +1 : -1))
 const furniture = []
 for (const r of rooms) furnish(rng, r, zonesFor(r.id), furniture, opts.prefix)
 return {doors, furniture, entryDoor}
}

// Upper-floor room assignment over the shared partition: the stair
// leaf is fixed, the hall sits next to it, bedrooms take the large
// leaves, bathrooms and closets the small ones by a hall or bedroom.
function assignUpperFloor(rng, leaves, stairIdx, program, prefix, f, suffix) {
 const rooms = new Array(leaves.length).fill(null)
 const area = i => leaves[i].rect[2] * leaves[i].rect[3]
 const counts = {}
 const setRoom = (i, type) => {
  counts[type] = (counts[type] || 0) + 1
  const n = counts[type]
  rooms[i] = {id: `${prefix}${type}${n > 1 ? '-' + n : ''}${suffix}`, name: ROOM_NAMES[type] + (n > 1 ? ' ' + n : ''), type, rect: leaves[i].rect, floor: f}
 }
 rooms[stairIdx] = {id: `${prefix}stairs${suffix}`, name: 'Stairwell', type: 'stairs', rect: leaves[stairIdx].rect, floor: f}
 const free = leaves.map((l, i) => i).filter(i => i !== stairIdx)
 const need = [...program]
 const take = t => { const k = need.indexOf(t); if (k < 0) return false; need.splice(k, 1); return true }
 const drop = i => free.splice(free.indexOf(i), 1)
 let hallIdx = -1
 if (need.includes('hall')) {
  const cands = free.filter(i => swLen(leaves[i].rect, leaves[stairIdx].rect) >= 1.0)
  if (!cands.length) return null
  cands.sort((a, b) => free.filter(j => swLen(leaves[b].rect, leaves[j].rect) >= 1.0).length - free.filter(j => swLen(leaves[a].rect, leaves[j].rect) >= 1.0).length)
  hallIdx = cands[0]
  setRoom(hallIdx, 'hall'); take('hall'); drop(hallIdx)
 }
 // Bedrooms must door to the hall (no living room upstairs), so only
 // leaves beside the hall leaf qualify; largest first.
 for (const i of [...free].sort((a, b) => area(b) - area(a))) {
  if (!need.includes('bedroom')) break
  if (hallIdx >= 0 && swLen(leaves[i].rect, leaves[hallIdx].rect) < 1.0) continue
  setRoom(i, 'bedroom'); take('bedroom'); drop(i)
 }
 if (need.includes('bedroom')) return null
 while (need.includes('bathroom')) {
  const assigned = rooms.filter(Boolean)
  const cands = free
   .filter(i => assigned.some(r => (r.type === 'hall' || r.type === 'bedroom') && swLen(leaves[i].rect, r.rect) >= 1.0))
   .filter(i => !assigned.some(r => r.type === 'bathroom' && swLen(leaves[i].rect, r.rect) > 1.2))
   .sort((a, b) => area(a) - area(b))
  if (!cands.length) return null
  setRoom(cands[0], 'bathroom'); take('bathroom'); drop(cands[0])
 }
 while (need.includes('closet')) {
  const assigned = rooms.filter(Boolean)
  const cands = free
   .filter(i => assigned.some(r => (r.type === 'hall' || r.type === 'bedroom' || r.type === 'stairs') && swLen(leaves[i].rect, r.rect) >= 1.0))
   .sort((a, b) => area(a) - area(b))
  if (!cands.length) return null
  setRoom(cands[0], 'closet'); take('closet'); drop(cands[0])
 }
 while (need.length) {
  if (!free.length) return null
  setRoom(free[0], need[0]); take(need[0]); drop(free[0])
 }
 return free.length ? null : rooms
}

// One building: a single partition shared by every floor (stacked
// walls, one stair leaf at the same x,y on all floors), an attached
// garage on the ground floor when the spec asks for one.
function buildBuilding(rng, spec, prefix) {
 const leaves = partitionLeaves(rng, spec.footprint, spec.programs[0])
 if (!leaves) return null
 const stories = spec.programs.length
 let stairIdx = -1
 if (stories > 1) {
  // The stair leaf must door to a hall or living room on the ground
  // floor, so candidates need a hall, living or kitchen leaf beside
  // size window is relative to the footprint: an absolute window
  // silently disqualifies every leaf at compound scale.
  const fpArea = spec.footprint[0] * spec.footprint[1]
  // Converting a leaf to the stairwell must not strand a bathroom:
  // every bathroom keeps a hall or bedroom neighbour afterwards.
  const bathSafe = i => leaves.every((b, bi) => b.type !== 'bathroom' ||
   leaves.some((o, j) => j !== bi && j !== i && ['hall', 'bedroom', 'living'].includes(o.type) && swLen(b.rect, o.rect) >= 1.0))
  const cands = leaves.map((l, i) => [l, i]).filter(([l, i]) =>
   ['closet', 'storage', 'utility', 'dining', 'bedroom', 'office'].includes(l.type) &&
   l.rect[2] * l.rect[3] >= Math.max(3.5, fpArea * .04) && l.rect[2] * l.rect[3] <= fpArea * .30 &&
   leaves.some((o, j) => j !== i && ['hall', 'living', 'kitchen'].includes(o.type) && swLen(l.rect, o.rect) >= 1.0) && bathSafe(i))
  if (!cands.length) return null
  stairIdx = cands[Math.floor(rng() * cands.length)][1]
 }
 const fpRect = rectOf(0, 0, spec.footprint[0], spec.footprint[1])
 let garageRoom = null, garageExtra = null
 if (spec.garage) {
  const side = rng() < .5 ? 'E' : 'W'
  const gw = r2(range(rng, 4.2, 6)), gd = r2(Math.min(spec.footprint[1] - 1, range(rng, 5.5, 7)))
  const fe = edges(fpRect)
  const gx = side === 'E' ? fe.E + gw / 2 : fe.W - gw / 2
  garageRoom = {id: prefix + 'garage', name: 'Garage', type: 'garage', rect: rectOf(gx, fe.S - gd / 2, gw, gd), floor: 0}
  garageExtra = {room: garageRoom.id, side: 'S', width: 3.0}
 }
 const floors = [], extraDoors = []
 let entryPoint = null
 for (let f = 0; f < stories; f++) {
  const suffix = stories > 1 ? '-f' + f : ''
  let floorRooms
  if (f === 0) {
   const counts = {}
   floorRooms = leaves.map((l, i) => {
    if (i === stairIdx) return {id: `${prefix}stairs${suffix}`, name: 'Stairwell', type: 'stairs', rect: l.rect, floor: 0}
    counts[l.type] = (counts[l.type] || 0) + 1
    const n = counts[l.type]
    return {id: `${prefix}${l.type}${n > 1 ? '-' + n : ''}${suffix}`, name: ROOM_NAMES[l.type] + (n > 1 ? ' ' + n : ''), type: l.type, rect: l.rect, floor: 0}
   })
   if (garageRoom) floorRooms.push(garageRoom)
  } else {
   floorRooms = assignUpperFloor(rng, leaves, stairIdx, spec.programs[f], prefix, f, suffix)
   if (!floorRooms) return null
  }
  const plan = planFloor(rng, floorRooms, {
   prefix: `${prefix}f${f}-`, footprint: fpRect,
   rootId: f === 0 ? null : `${prefix}stairs${suffix}`,
   exterior: f === 0,
   extraExterior: f === 0 && garageExtra ? [garageExtra] : []
  })
  if (!plan) return null
  floors.push({rooms: floorRooms, doors: plan.doors, furniture: plan.furniture})
  if (f === 0) entryPoint = outsidePoint(plan.entryDoor)
  if (f > 0) {
   const upper = floorRooms.find(r => r.type === 'stairs')
   extraDoors.push({id: `${prefix}stairs-link-${f}`, between: [`${prefix}stairs-f${f - 1}`, upper.id], at: [upper.rect[0], r2(edges(upper.rect).N)], wall: 'N', width: 1.0, locked: false})
  }
 }
 return {floors, extraDoors, entryPoint}
}

// ------------------------------------------------------------- assembly
function assembleLayout(id, name, meta, buildings, spawns = null) {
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
   spawns: spawns || {entries, extraction: entries[0], objective: null}},
  entries
 }
}

function outsidePoint(door) {
 const [x, z] = door.at
 if (door.wall === 'S') return [x, r2(z + 1.6)]
 if (door.wall === 'N') return [x, r2(z - 1.6)]
 if (door.wall === 'E') return [r2(x + 1.6), z]
 return [r2(x - 1.6), z]
}

function translateBuilding(b, dx, dz) {
 const mv = p => [r2(p[0] + dx), r2(p[1] + dz)]
 for (const fl of b.floors) {
  for (const r of fl.rooms) r.rect = [r2(r.rect[0] + dx), r2(r.rect[1] + dz), r.rect[2], r.rect[3]]
  for (const d of fl.doors) d.at = mv(d.at)
  for (const f of fl.furniture) f.at = mv(f.at)
 }
 for (const d of b.extraDoors || []) d.at = mv(d.at)
 b.entryPoint = mv(b.entryPoint)
 return b
}

// Compounds: several buildings side by side along x, fronts aligned
// at z=0, gaps between them. With a street, a street room runs along
// the fronts with vehicles parked on it (largest tier).
function buildCompound(rng, specs, withStreet) {
 const built = []
 let cursor = 0
 for (const spec of specs) {
  const b = buildBuilding(rng, spec, `b${built.length}-`)
  if (!b) return null
  let minX = 1e9, maxX = -1e9, maxS = -1e9
  for (const fl of b.floors) for (const r of fl.rooms) {
   minX = Math.min(minX, r.rect[0] - r.rect[2] / 2); maxX = Math.max(maxX, r.rect[0] + r.rect[2] / 2)
   maxS = Math.max(maxS, r.rect[1] + r.rect[3] / 2)
  }
  translateBuilding(b, cursor - minX, -maxS)
  cursor += (maxX - minX) + range(rng, 6, 9)
  built.push(b)
 }
 const entries = built.map(b => b.entryPoint)
 if (!withStreet)
  return {buildings: built, spawns: {entries, extraction: [r2(entries[0][0]), 3], objective: null}}
 let minX = 1e9, maxX = -1e9
 for (const b of built) for (const fl of b.floors) for (const r of fl.rooms) {
  minX = Math.min(minX, r.rect[0] - r.rect[2] / 2); maxX = Math.max(maxX, r.rect[0] + r.rect[2] / 2)
 }
 minX -= 4; maxX += 4
 const street = {id: 'street', name: 'Street', type: 'street', rect: rectOf((minX + maxX) / 2, 6, maxX - minX, 8), floor: 0}
 const vehicles = []
 const nVeh = 3 + Math.floor(rng() * 3)
 for (let i = 0; i < nVeh; i++) {
  const x = r2(minX + 4 + i * ((maxX - minX - 8) / Math.max(1, nVeh - 1 || 1)) + range(rng, -.6, .6))
  vehicles.push({id: `street-vehicle-${i + 1}`, room: 'street', kind: 'vehicle', at: [x, i % 2 ? 7.4 : 4.4], size: [4.4, 1.8], cover: 'low'})
 }
 const streetBuilding = {
  floors: [{rooms: [street], doors: [{id: 'street-door', between: ['street', EXTERIOR], at: [street.rect[0], 10], wall: 'S', width: 1.2, locked: false}], furniture: vehicles}],
  extraDoors: [], entryPoint: [street.rect[0], 11.6]
 }
 return {buildings: [...built, streetBuilding],
  spawns: {entries: [...entries, streetBuilding.entryPoint], extraction: [street.rect[0], 9], objective: null}}
}

const houseSpec = (rng, w, d, stories) => ({
 footprint: [r2(range(rng, w[0], w[1])), r2(range(rng, d[0], d[1]))],
 programs: stories > 1 ? [PROGRAMS.compoundGround, ...Array(stories - 1).fill(PROGRAMS.compoundUpper)] : [PROGRAMS.compoundGround],
 garage: true
})

// Per-tier build dispatch: {buildings, spawns} for assembly.
function buildForTier(rng, tier) {
 const single = b => b && {buildings: [b], spawns: null}
 if (tier === 'tiny')
  return single(buildBuilding(rng, {footprint: [r2(range(rng, 8.5, 10.5)), r2(range(rng, 6.5, 8))], programs: [PROGRAMS.apartment], garage: false}, ''))
 if (tier === 'small')
  return single(buildBuilding(rng, {footprint: [r2(range(rng, 10.5, 13)), r2(range(rng, 8, 10))], programs: [PROGRAMS.house], garage: false}, ''))
 if (tier === 'medium') {
  const stories = rng() < .4 ? 1 : 2
  return single(buildBuilding(rng, {
   footprint: [r2(range(rng, 12, 15)), r2(range(rng, 9, 11.5))],
   programs: stories > 1 ? [PROGRAMS.houseGround, PROGRAMS.houseUpper] : [PROGRAMS.houseGround],
   garage: true
  }, ''))
 }
 if (tier === 'large')
  return buildCompound(rng, [
   houseSpec(rng, [9.5, 12], [7.5, 9.5], 2 + Math.floor(rng() * 2)),
   houseSpec(rng, [9.5, 12], [7.5, 9.5], 1 + Math.floor(rng() * 2)),
   houseSpec(rng, [9.5, 12], [7.5, 9.5], 1 + Math.floor(rng() * 3))
  ], false)
 if (tier === 'largest') {
  const blockStories = 2 + Math.floor(rng() * 2)
  return buildCompound(rng, [
   houseSpec(rng, [10, 13], [8, 10], 1 + Math.floor(rng() * 3)),
   {footprint: [r2(range(rng, 16, 20)), r2(range(rng, 11, 14))],
    programs: [PROGRAMS.blockGround, ...Array(blockStories - 1).fill(PROGRAMS.blockUpper)], garage: false},
   houseSpec(rng, [10, 13], [8, 10], 2 + Math.floor(rng() * 2)),
   houseSpec(rng, [10, 13], [8, 10], 1 + Math.floor(rng() * 2))
  ], true)
 }
 return null
}

// ------------------------------------------------------------- dressing
// Mission dressing on a POST-passing layout: hostile, hostage and
// civilian placement, the objective, and the intel picture. Intel is
// a separate record from ground truth (research s.3, never-set
// elements): the briefing shows layout.intel, POST validates the
// actual objective in spawns. Difficulty moves three independent
// dials: hostile count, twist probability, intel reliability.
export const DIFFICULTY = {
 easy: {mult: .5, twist: .05, confidence: 100},
 standard: {mult: 1, twist: .2, confidence: 75},
 hard: {mult: 1.5, twist: .4, confidence: 50},
 hardcore: {mult: 2, twist: .55, confidence: 25}
}
const BASE_HOSTILES = {tiny: 3, small: 5, medium: 7, large: 12, largest: 18}
const CIV_RANGE = {tiny: [0, 1], small: [0, 2], medium: [1, 3], large: [2, 5], largest: [3, 7]}
const HOSTAGES = {tiny: 1, small: 1, medium: 2, large: 2, largest: 3}
const TWISTS = ['false-surrender', 'hidden-occupant', 'intel-wrong', 'extra-civilians', 'power-outage', 'secondary-objective', 'hostage-runs', 'innocent-threat']
const HOSTILE_ALERT = ['unaware', 'relaxed', 'relaxed', 'alert', 'vigilant']
const HOSTAGE_STATE = ['standing', 'sitting', 'kneeling', 'lying down', 'restrained', 'hooded', 'injured', 'held at gunpoint', 'hiding']
const CIVILIAN_STATE = ['sleeping', 'watching television', 'cooking', 'working', 'talking', 'hiding']

function freePoint(rng, layout, room, placedHere, minDist) {
 const e = edges(room.rect)
 if (e.E - e.W < 1.1 || e.S - e.N < 1.1) return null
 const furn = layout.furniture.filter(f => f.room === room.id)
 for (let t = 0; t < 40; t++) {
  const p = [r2(range(rng, e.W + .55, e.E - .55)), r2(range(rng, e.N + .55, e.S - .55))]
  if (furn.some(f => Math.abs(p[0] - f.at[0]) < f.size[0] / 2 + .25 && Math.abs(p[1] - f.at[1]) < f.size[1] / 2 + .25)) continue
  if (placedHere.some(q => Math.hypot(q[0] - p[0], q[1] - p[1]) < minDist)) continue
  return p
 }
 return null
}

function dressMission(layout, tier, seed, difficulty) {
 const rng = rngFromSeed(seed, 'dress-' + difficulty)
 const spec = DIFFICULTY[difficulty] || DIFFICULTY.standard
 const byId = new Map(layout.rooms.map(r => [r.id, r]))
 // Entry rooms (the room behind each exterior entry door) stay
 // clear of hostiles and the hostage: nobody briefs into a kill zone
 // at the door they chose.
 const entryRooms = new Set()
 for (const e of layout.spawns.entries)
  for (const d of layout.doors) {
   if (d.between[1] !== EXTERIOR) continue
   if (Math.hypot(d.at[0] - e[0], d.at[1] - e[1]) < 2.2) entryRooms.add(d.between[0])
  }
 const placedByRoom = new Map()
 const occupants = []
 const place = (kind, room, state) => {
  const here = placedByRoom.get(room.id) || []
  const at = freePoint(rng, layout, room, here, 1.4) || freePoint(rng, layout, room, here, .8) || freePoint(rng, layout, room, here, .4)
  if (!at) return false
  here.push(at); placedByRoom.set(room.id, here)
  occupants.push({id: `${kind}-${occupants.filter(o => o.kind === kind).length + 1}`, kind, room: room.id, at, state})
  return true
 }
 const eligible = types => layout.rooms.filter(r => types.includes(r.type) && !entryRooms.has(r.id))
 // Hostiles first, spread across the eligible rooms.
 const hostileRooms = eligible(['living', 'bedroom', 'hall', 'kitchen', 'dining', 'office', 'storage', 'utility'])
 const wantHostiles = Math.max(1, Math.round(BASE_HOSTILES[tier] * spec.mult))
 let hostileCount = 0, guard = 0
 while (hostileRooms.length && hostileCount < wantHostiles && guard++ < wantHostiles * 30) {
  if (place('hostile', pick(rng, hostileRooms), pick(rng, HOSTILE_ALERT))) hostileCount++
 }
 // The hostage goes deep: the eligible room farthest from an entry.
 const deep = eligible(['bedroom', 'office', 'living', 'storage'])
  .sort((a, b) => Math.min(...layout.spawns.entries.map(e => Math.hypot(b.rect[0] - e[0], b.rect[1] - e[1]))) -
   Math.min(...layout.spawns.entries.map(e => Math.hypot(a.rect[0] - e[0], a.rect[1] - e[1]))))
 const hostageRoom = deep[0]
 for (let i = 0; i < HOSTAGES[tier] && hostageRoom; i++) place('hostage', hostageRoom, pick(rng, HOSTAGE_STATE))
 // Civilians live in the social rooms.
 const civRooms = eligible(['living', 'kitchen', 'bedroom', 'dining', 'hall'])
 const [cLo, cHi] = CIV_RANGE[tier]
 const wantCivs = cLo + Math.floor(rng() * (cHi - cLo + 1))
 for (let i = 0; i < wantCivs && civRooms.length; i++) place('civilian', pick(rng, civRooms), pick(rng, CIVILIAN_STATE))
 // Objective: a concrete point in a plausible room, never the
 // hostage room when there is a choice.
 const objRooms = eligible(['bedroom', 'office', 'living', 'storage', 'dining']).filter(r => r !== hostageRoom)
 const objRoom = pick(rng, objRooms.length ? objRooms : deep)
 const objAt = objRoom && freePoint(rng, layout, objRoom, placedByRoom.get(objRoom.id) || [], .4)
 if (objRoom && objAt) layout.spawns.objective = {room: objRoom.id, at: objAt}
 // Twist roll, kept rare at low difficulty (vision s.6).
 const twist = rng() < spec.twist ? pick(rng, TWISTS) : null
 if (twist === 'extra-civilians') for (let i = 0; i < 2 && civRooms.length; i++) place('civilian', pick(rng, civRooms), pick(rng, CIVILIAN_STATE))
 // Intel: confidence tier drives how much of the truth the briefing
 // gets. The reported objective is wrong exactly when reliability
 // fails (or the twist says the intel is wrong).
 let confidence = spec.confidence, reliability = confidence / 100
 if (difficulty === 'hardcore' && rng() < .35) { confidence = 'unknown'; reliability = .25 }
 const altRooms = layout.spawns.objective
  ? layout.rooms.filter(r => r.id !== layout.spawns.objective.room && ['bedroom', 'office', 'living', 'storage'].includes(r.type))
  : []
 const reportedObjectiveRoom = layout.spawns.objective
  ? (altRooms.length && (twist === 'intel-wrong' || rng() > reliability))
   ? pick(rng, altRooms).id
   : layout.spawns.objective.room
  : null
 const reportedHostiles = confidence === 'unknown' ? null
  : Math.max(0, Math.round(hostileCount * (reliability > .9 ? 1 : range(rng, .6, 1.3))))
 layout.occupants = occupants
 layout.twist = twist
 layout.intel = {confidence, reportedObjectiveRoom, reportedHostiles}
 return {hostiles: hostileCount, hostages: occupants.filter(o => o.kind === 'hostage').length,
  civilians: occupants.filter(o => o.kind === 'civilian').length, twist, confidence}
}

export function generateMission(opts = {}) {
 const tier = opts.tier || 'small'
 const seed = opts.seed ?? 1
 const difficulty = opts.difficulty || 'standard'
 for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
  const rng = rngFromSeed(seed, 'attempt-' + attempt)
  if (!['tiny', 'small', 'medium', 'large', 'largest'].includes(tier))
   return {layout: null, report: {tier, seed, difficulty, attempts: 0, error: `tier ${tier} not yet supported`}}
  const built = buildForTier(rng, tier)
  if (!built) continue
  const {layout} = assembleLayout(`gen-${tier}-${seed}`, `Generated ${tier} (${seed})`,
   {source: 'dist/generator.mjs', seed, tier, difficulty}, built.buildings, built.spawns)
  const dressed = dressMission(layout, tier, seed, difficulty)
  const post = validateLayout(layout)
  if (!post.pass) continue
  return {layout, report: {tier, seed, difficulty, attempts: attempt, rooms: layout.rooms.length, doors: layout.doors.length, furniture: layout.furniture.length, ...dressed, pass: true}}
 }
 return {layout: null, report: {tier, seed, difficulty, attempts: MAX_ATTEMPTS, pass: false}}
}
