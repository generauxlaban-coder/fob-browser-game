// Mission builder mapping for BLACKLINE: canonical layout dataset in,
// plain-data build plan out. Pure data in, plain data out (no DOM, no
// three.js), so the mapping is node-testable and the playable loop in
// game.mjs stays a thin consumer.
//
// The dataset (layout.mjs shape, produced by generator.mjs, proven by
// postgate.mjs before it can ever reach this module through
// missions.mjs) describes rooms as rects, doors as gaps on named walls,
// furniture as footprints and occupants as points. The plan turns that
// into exactly what the V4 simulation consumes:
//   walls     - collision/sight segments {x,z,w,d,h}: room edges with
//               door gaps subtracted, collinear segments merged, so a
//               shared wall is built once and every door in the
//               dataset is a real opening in the built wall line.
//   blocks    - furniture footprints with a height from cover class.
//   entry / extraction / objective - from layout.spawns, untouched.
//   enemies   - hostile occupant points, in dataset order.
//   host      - the first hostage occupant (the escort target).
//   bystanders- remaining hostages and all civilians {x,z,kind}.
//   nodes     - route-graph waypoints: room centres, door points,
//               entry and extraction.
//   bounds    - playable box covering rooms, entry and extraction.
//   ground    - slab rect covering the bounds.
//
// Multi-floor datasets: buildPlan maps ONE floor (default 0). The
// playable loop only offers single-floor missions until the simulation
// grows floor switching; see the overnight scaffold log.

const q = n => Math.round(n * 100) / 100
const WALL_T = .22, WALL_H = 3
const COVER_H = {low: .55, chest: 1.05, full: 2.4}

// Presentation data for the site builder (mission-style.mjs): which
// floor kind each room type wears. The mapping is data, not geometry;
// the renderer turns the kind into a finish from the FOB set.
const FLOOR_KIND = {living: 'wood', dining: 'wood', bedroom: 'wood', closet: 'wood',
 kitchen: 'tile', bathroom: 'bath', hall: 'stone', stairs: 'concrete',
 office: 'carpet', storage: 'concrete', garage: 'concrete', utility: 'concrete',
 street: 'asphalt'}

// Generated rects carry float dust: the two sides of one shared wall
// can be recorded a few millimetres apart (57.6275 vs 57.62), and a
// door on that wall carries a third nearby value. Wall lines are
// therefore clustered: coordinates within 6 cm of each other are the
// same line, canonicalised to their mean, so a door gap always lands
// on the wall interval it is meant to cut.
function clusterLines(values) {
 const sorted = [...new Set(values.map(q))].sort((a, b) => a - b)
 const clusters = []
 for (const v of sorted) {
  const last = clusters[clusters.length - 1]
  if (last && v - last.max <= .06) { last.values.push(v); last.max = v }
  else clusters.push({values: [v], max: v})
 }
 return clusters.map(c => ({at: q(c.values.reduce((s, v) => s + v, 0) / c.values.length),
  lo: c.values[0] - .03, hi: c.max + .03}))
}

function groupByLine(entries, clusters) {
 const canon = v => {
  for (const c of clusters) if (v >= c.lo && v <= c.hi) return c.at
  return q(v)
 }
 const map = new Map()
 for (const e of entries) {
  const line = canon(e.line)
  if (!map.has(line)) map.set(line, [])
  map.get(line).push([Math.min(e.a, e.b), Math.max(e.a, e.b)])
 }
 return map
}

function mergeIntervals(list) {
 const sorted = [...list].sort((a, b) => a[0] - b[0])
 const out = []
 for (const [a, b] of sorted) {
  const last = out[out.length - 1]
  if (last && a <= last[1] + .02) last[1] = Math.max(last[1], b)
  else out.push([a, b])
 }
 return out
}

function subtractGaps(intervals, gaps) {
 let segs = intervals
 for (const [ga, gb] of gaps) {
  const next = []
  for (const [a, b] of segs) {
   if (gb <= a || ga >= b) { next.push([a, b]); continue }
   if (ga > a) next.push([a, ga])
   if (gb < b) next.push([gb, b])
  }
  segs = next
 }
 return segs.filter(([a, b]) => b - a >= .15)
}

export function buildPlan(layout, floor = 0) {
 const floorRooms = new Set(layout.floors[floor]?.rooms || [])
 const rooms = layout.rooms.filter(r => floorRooms.has(r.id))
 const byId = new Map(layout.rooms.map(r => [r.id, r]))

 // Wall intervals per line: H lines run along x at a fixed z,
 // V lines along z at a fixed x. Door gaps are centred on the door's
 // `at` with the door's width; only doors touching a room on this
 // floor (or the exterior face of one) cut this floor's walls.
 const hSpans = [], vSpans = [], hGapList = [], vGapList = []
 for (const r of rooms) {
  const [cx, cz, w, d] = r.rect
  hSpans.push({line: cz - d / 2, a: cx - w / 2, b: cx + w / 2}, {line: cz + d / 2, a: cx - w / 2, b: cx + w / 2})
  vSpans.push({line: cx - w / 2, a: cz - d / 2, b: cz + d / 2}, {line: cx + w / 2, a: cz - d / 2, b: cz + d / 2})
 }
 for (const door of layout.doors) {
  if (!door.between.some(id => floorRooms.has(id))) continue
  const [x, z] = door.at, half = door.width / 2
  if (door.wall === 'N' || door.wall === 'S') hGapList.push({line: z, a: x - half, b: x + half})
  else vGapList.push({line: x, a: z - half, b: z + half})
 }
 const hClusters = clusterLines([...hSpans.map(e => e.line), ...hGapList.map(e => e.line)])
 const vClusters = clusterLines([...vSpans.map(e => e.line), ...vGapList.map(e => e.line)])
 const hLines = groupByLine(hSpans, hClusters), vLines = groupByLine(vSpans, vClusters)
 const hGaps = groupByLine(hGapList, hClusters), vGaps = groupByLine(vGapList, vClusters)
 const walls = []
 for (const [line, spans] of hLines)
  for (const [a, b] of subtractGaps(mergeIntervals(spans), mergeIntervals(hGaps.get(line) || [])))
   walls.push({x: q((a + b) / 2), z: line, w: q(b - a), d: WALL_T, h: WALL_H})
 for (const [line, spans] of vLines)
  for (const [a, b] of subtractGaps(mergeIntervals(spans), mergeIntervals(vGaps.get(line) || [])))
   walls.push({x: line, z: q((a + b) / 2), w: WALL_T, d: q(b - a), h: WALL_H})

 // Exterior annotation: a wall segment is exterior when exactly one
 // side of it is inside a room of this floor; the outward normal
 // points to the side that is not. Both sides inside = interior.
 // Neither side inside (a freestanding edge, e.g. a street frontage)
 // counts as exterior, normal pointing away from the rooms' centroid.
 const inRoom = (x, z) => rooms.some(r =>
  Math.abs(x - r.rect[0]) < r.rect[2] / 2 - .01 && Math.abs(z - r.rect[1]) < r.rect[3] / 2 - .01)
 const centroid = rooms.length
  ? {x: q(rooms.reduce((s, r) => s + r.rect[0], 0) / rooms.length),
     z: q(rooms.reduce((s, r) => s + r.rect[1], 0) / rooms.length)} : {x: 0, z: 0}
 for (const w of walls) {
  const horiz = w.w >= w.d, off = WALL_T / 2 + .08
  const aIn = horiz ? inRoom(w.x, w.z + off) : inRoom(w.x + off, w.z)
  const bIn = horiz ? inRoom(w.x, w.z - off) : inRoom(w.x - off, w.z)
  let nx = 0, nz = 0
  if (aIn !== bIn) { const s = aIn ? -1 : 1; if (horiz) nz = s; else nx = s }
  else if (aIn) { if (horiz) nz = 1; else nx = 1 }
  else { const dx = w.x - centroid.x, dz = w.z - centroid.z
   if (Math.abs(dx) > Math.abs(dz)) nx = Math.sign(dx) || 1; else nz = Math.sign(dz) || 1 }
  w.ext = aIn !== bIn || !aIn
  w.nx = nx; w.nz = nz
 }

 // Furniture facing: the generator places every piece against a
 // wall, so the piece faces away from the nearest room edge, into
 // the room. yaw uses the game's convention (facing = (sin, cos)).
 const blocks = layout.furniture
  .filter(f => floorRooms.has(f.room))
  .map(f => {
   const room = byId.get(f.room)
   let yaw = 0
   if (room) {
    const [cx, cz, rw, rd] = room.rect
    const dw = f.at[0] - (cx - rw / 2), de = (cx + rw / 2) - f.at[0]
    const dn = f.at[1] - (cz - rd / 2), ds = (cz + rd / 2) - f.at[1]
    const m = Math.min(dw, de, dn, ds)
    yaw = Math.atan2(m === dw ? 1 : m === de ? -1 : 0, m === dn ? 1 : m === ds ? -1 : 0)
   }
   return {x: f.at[0], z: f.at[1], w: f.size[0], d: f.size[1],
    h: COVER_H[f.cover] ?? COVER_H.chest, kind: f.kind, room: f.room, yaw: q(yaw)}
  })

 const rawEntry = layout.spawns.entries[0] || [0, 0]
 const rawExtraction = layout.spawns.extraction || rawEntry
 const objective = layout.spawns.objective || null

 let minX = 1e9, minZ = 1e9, maxX = -1e9, maxZ = -1e9
 const grow = (x, z) => { minX = Math.min(minX, x); maxX = Math.max(maxX, x); minZ = Math.min(minZ, z); maxZ = Math.max(maxZ, z) }
 for (const r of rooms) { grow(r.rect[0] - r.rect[2] / 2, r.rect[1] - r.rect[3] / 2); grow(r.rect[0] + r.rect[2] / 2, r.rect[1] + r.rect[3] / 2) }
 grow(rawEntry[0], rawEntry[1]); grow(rawExtraction[0], rawExtraction[1])
 const bounds = {minX: q(minX - 3), minZ: q(minZ - 3), maxX: q(maxX + 3), maxZ: q(maxZ + 3)}
 const ground = {x: q((bounds.minX + bounds.maxX) / 2), z: q((bounds.minZ + bounds.maxZ) / 2),
  w: q(bounds.maxX - bounds.minX), d: q(bounds.maxZ - bounds.minZ)}

 // Point legalisation. The generator places occupants with .25 m
 // clearance from furniture; the simulation's body radius is .28 m,
 // so a dataset point can be unroutable by centimetres (a hostage
 // standing .27 m from a bed can never be pathed to: every segment
 // endpoint must be radius-clear). The plan therefore nudges every
 // point it hands the simulation to the nearest radius-clear spot,
 // staying inside the point's own room when it has one. The dataset
 // itself is never modified.
 const RAD = .3
 const pointClear = (x, z) => {
  if (x <= bounds.minX + RAD || x >= bounds.maxX - RAD || z <= bounds.minZ + RAD || z >= bounds.maxZ - RAD) return false
  for (const b of [...walls, ...blocks])
   if (Math.abs(x - b.x) < b.w / 2 + RAD && Math.abs(z - b.z) < b.d / 2 + RAD) return false
  return true
 }
 const legalise = (x, z, room = null, extra = null) => {
  if (pointClear(x, z) && (!extra || extra(x, z))) return {x, z}
  for (let r = .1; r <= 1.2; r += .1) {
   const steps = Math.max(8, Math.round(r * 16))
   for (let i = 0; i < steps; i++) {
    const a = i / steps * Math.PI * 2, nx = q(x + Math.cos(a) * r), nz = q(z + Math.sin(a) * r)
    if (room && (Math.abs(nx - room.rect[0]) > room.rect[2] / 2 - .35 || Math.abs(nz - room.rect[1]) > room.rect[3] / 2 - .35)) continue
    if (pointClear(nx, nz) && (!extra || extra(nx, nz))) return {x: nx, z: nz}
   }
  }
  return {x, z}
 }

 const occupants = layout.occupants || []
 const enemies = occupants.filter(o => o.kind === 'hostile')
  .map(o => ({...legalise(o.at[0], o.at[1], byId.get(o.room)), room: o.room}))
 const hostages = occupants.filter(o => o.kind === 'hostage')
 const host = hostages.length ? {...legalise(hostages[0].at[0], hostages[0].at[1], byId.get(hostages[0].room)), room: hostages[0].room} : null
 const bystanders = [
  ...hostages.slice(1).map(o => ({...legalise(o.at[0], o.at[1], byId.get(o.room)), kind: 'hostage', room: o.room})),
  ...occupants.filter(o => o.kind === 'civilian')
   .map(o => ({...legalise(o.at[0], o.at[1], byId.get(o.room)), kind: 'civilian', room: o.room}))
 ]
 const entry = legalise(rawEntry[0], rawEntry[1])
 const extraction = legalise(rawExtraction[0], rawExtraction[1])

 // Squad spawns. The entry point sits 1.6 m outside one exterior
 // door, but a neighbouring wing can stand right beside it (a house
 // whose garage wall runs past the front door): a fixed formation
 // offset around the entry can land an operator inside that wing.
 // The plan therefore lays out six spawn points itself, stepping
 // outward from the entry door along its outward normal, every
 // point legalised and constrained to exterior space (never inside
 // any room of the built floor).
 const entryDoor = (layout.doors || [])
  .filter(dr => dr.between.includes('exterior'))
  .sort((a, b) => Math.hypot(a.at[0] - rawEntry[0], a.at[1] - rawEntry[1]) -
   Math.hypot(b.at[0] - rawEntry[0], b.at[1] - rawEntry[1]))[0]
 let outX = entry.x - ground.x, outZ = entry.z - ground.z
 if (entryDoor) { outX = entry.x - entryDoor.at[0]; outZ = entry.z - entryDoor.at[1] }
 const outLen = Math.hypot(outX, outZ) || 1
 outX /= outLen; outZ /= outLen
 const outsideRooms = (x, z) => !rooms.some(r =>
  Math.abs(x - r.rect[0]) < r.rect[2] / 2 + .3 && Math.abs(z - r.rect[1]) < r.rect[3] / 2 + .3)
 const spawns = []
 for (let i = 0; i < 6; i++) {
  const back = .55 + .65 * Math.floor(i / 2), side = (i % 2 ? .5 : -.5)
  const p = legalise(q(entry.x + outX * back - outZ * side), q(entry.z + outZ * back + outX * side), null, outsideRooms)
  spawns.push(outsideRooms(p.x, p.z) && pointClear(p.x, p.z) ? p : entry)
 }

 const nodeKeys = new Set(), nodes = []
 const addNode = (x, z, must = true) => {
  const p = legalise(x, z)
  if (!must && !pointClear(p.x, p.z)) return
  const key = q(p.x).toFixed(1) + ',' + q(p.z).toFixed(1)
  if (nodeKeys.has(key)) return
  nodeKeys.add(key); nodes.push(p)
 }
 for (const r of rooms) {
  addNode(r.rect[0], r.rect[1])
  // Quarter points: centrelines get blocked by furniture often
  // enough that a room needs more than one anchor.
  for (const sx of [-1, 1]) for (const sz of [-1, 1])
   addNode(r.rect[0] + sx * r.rect[2] / 4, r.rect[1] + sz * r.rect[3] / 4, false)
 }
 for (const door of layout.doors) if (door.between.some(id => floorRooms.has(id))) addNode(door.at[0], door.at[1])
 // Approach points around every occupant: a person standing in a
 // furniture pocket (a hostage beside a bed) is reachable from open
 // floor nearby even when the room-centre line to them is blocked.
 for (const p of [...enemies, ...(host ? [host] : []), ...bystanders])
  for (const [dx, dz] of [[.9, 0], [-.9, 0], [0, .9], [0, -.9]]) addNode(p.x + dx, p.z + dz, false)
 addNode(entry.x, entry.z); addNode(extraction.x, extraction.z)

 // Doors on this floor, for the renderer's leaves and porch detail.
 // The wall segments above already have the gaps cut; this is the
 // same door set, carried as plain data.
 const doors = (layout.doors || [])
  .filter(dr => dr.between.some(id => floorRooms.has(id)))
  .map(dr => ({x: q(dr.at[0]), z: q(dr.at[1]), w: dr.width, wall: dr.wall,
   ext: dr.between.includes('exterior')}))

 return {walls, blocks, entry, extraction, spawns, entryDir: {x: q(outX), z: q(outZ)},
  objective: objective ? {x: objective.at[0], z: objective.at[1], room: objective.room} : null,
  enemies, host, bystanders, nodes, bounds, ground, doors,
  rooms: rooms.map(r => ({id: r.id, name: r.name, type: r.type, rect: r.rect,
   floor: FLOOR_KIND[r.type] || 'concrete'}))}
}

// Which rooms are in view right now: a room is live when an observer
// stands in it or has an unobstructed sight line to its centre.
// sight(a, b) is the caller's line-of-sight test over {x, z} points.
// Pure and testable; the game accumulates the result into its seen set
// (previously-seen = memory tier, never-seen stays black).
export function liveRooms(layout, observers, sight, floor = 0) {
 const ids = new Set(layout.floors[floor]?.rooms || [])
 const live = new Set()
 for (const r of layout.rooms) {
  if (!ids.has(r.id)) continue
  const [cx, cz, w, d] = r.rect
  for (const o of observers) {
   if (Math.abs(o.x - cx) <= w / 2 && Math.abs(o.z - cz) <= d / 2) { live.add(r.id); break }
   if (sight(o, {x: cx, z: cz})) { live.add(r.id); break }
  }
 }
 return live
}
