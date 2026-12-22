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

 const blocks = layout.furniture
  .filter(f => floorRooms.has(f.room))
  .map(f => ({x: f.at[0], z: f.at[1], w: f.size[0], d: f.size[1],
   h: COVER_H[f.cover] ?? COVER_H.chest, kind: f.kind, room: f.room}))

 const occupants = layout.occupants || []
 const enemies = occupants.filter(o => o.kind === 'hostile')
  .map(o => ({x: o.at[0], z: o.at[1], room: o.room}))
 const hostages = occupants.filter(o => o.kind === 'hostage')
 const host = hostages.length ? {x: hostages[0].at[0], z: hostages[0].at[1], room: hostages[0].room} : null
 const bystanders = [
  ...hostages.slice(1).map(o => ({x: o.at[0], z: o.at[1], kind: 'hostage', room: o.room})),
  ...occupants.filter(o => o.kind === 'civilian')
   .map(o => ({x: o.at[0], z: o.at[1], kind: 'civilian', room: o.room}))
 ]

 const entry = layout.spawns.entries[0] || [0, 0]
 const extraction = layout.spawns.extraction || entry
 const objective = layout.spawns.objective || null

 let minX = 1e9, minZ = 1e9, maxX = -1e9, maxZ = -1e9
 const grow = (x, z) => { minX = Math.min(minX, x); maxX = Math.max(maxX, x); minZ = Math.min(minZ, z); maxZ = Math.max(maxZ, z) }
 for (const r of rooms) { grow(r.rect[0] - r.rect[2] / 2, r.rect[1] - r.rect[3] / 2); grow(r.rect[0] + r.rect[2] / 2, r.rect[1] + r.rect[3] / 2) }
 grow(entry[0], entry[1]); grow(extraction[0], extraction[1])
 const bounds = {minX: q(minX - 3), minZ: q(minZ - 3), maxX: q(maxX + 3), maxZ: q(maxZ + 3)}
 const ground = {x: q((bounds.minX + bounds.maxX) / 2), z: q((bounds.minZ + bounds.maxZ) / 2),
  w: q(bounds.maxX - bounds.minX), d: q(bounds.maxZ - bounds.minZ)}

 const nodeKeys = new Set(), nodes = []
 const addNode = (x, z) => {
  const key = q(x).toFixed(1) + ',' + q(z).toFixed(1)
  if (nodeKeys.has(key)) return
  nodeKeys.add(key); nodes.push({x: q(x), z: q(z)})
 }
 for (const r of rooms) addNode(r.rect[0], r.rect[1])
 for (const door of layout.doors) if (door.between.some(id => floorRooms.has(id))) addNode(door.at[0], door.at[1])
 addNode(entry[0], entry[1]); addNode(extraction[0], extraction[1])

 return {walls, blocks, entry: {x: entry[0], z: entry[1]},
  extraction: {x: extraction[0], z: extraction[1]},
  objective: objective ? {x: objective.at[0], z: objective.at[1], room: objective.room} : null,
  enemies, host, bystanders, nodes, bounds, ground,
  rooms: rooms.map(r => ({id: r.id, name: r.name, type: r.type, rect: r.rect}))}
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
