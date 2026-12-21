// POST gate validator for layout datasets (layout.mjs).
//
// POST = power-on self test, run on a layout dataset after generation
// (and on authored layouts at load). Every check must pass before the
// mission is shown or loaded; a failing layout is regenerated, never
// presented. Implements the checks from
// blackline-topdown-research-2026-12-21.md s.5 that apply to a static
// dataset: doors, adjacency rules, connectivity, no-specialist
// solvability (lockout-proofing), spawns/objective, geometry sanity,
// and furniture placement. Pure data in, report out; no rendering.
//
// validateLayout(layout) -> {pass: boolean, failures: string[]}

import {EXTERIOR} from './layout.mjs'

const TOL = .35 // metres; transcription and wall-thickness slack

const edges = r => ({
 N: r[1] - r[3] / 2, S: r[1] + r[3] / 2,
 W: r[0] - r[2] / 2, E: r[0] + r[2] / 2
})
const inside = (x, z, r, pad = 0) => {
 const e = edges(r)
 return x >= e.W - pad && x <= e.E + pad && z >= e.N - pad && z <= e.S + pad
}
const rectsOverlap = (a, b) =>
 Math.min(a[0] + a[2] / 2, b[0] + b[2] / 2) - Math.max(a[0] - a[2] / 2, b[0] - b[2] / 2) > .01 &&
 Math.min(a[1] + a[3] / 2, b[1] + b[3] / 2) - Math.max(a[1] - a[3] / 2, b[1] - b[3] / 2) > .01

// The clear zone a door needs on one side: width of the door, extending
// `depth` metres from the wall line into the room on that side.
function doorZone(door, room, side) {
 const [x, z] = door.at, w = door.width, depth = Math.min(w, 1.2)
 const horiz = door.wall === 'N' || door.wall === 'S'
 const dir = (door.wall === 'S' || door.wall === 'E') ? 1 : -1
 // side +1 = into the first room (against dir), -1 = out of it.
 const inward = side > 0 ? -dir : dir
 if (horiz) {
  const z0 = z + Math.min(0, inward * depth), z1 = z + Math.max(0, inward * depth)
  return [x, (z0 + z1) / 2, w, Math.abs(z1 - z0)]
 }
 const x0 = x + Math.min(0, inward * depth), x1 = x + Math.max(0, inward * depth)
 return [(x0 + x1) / 2, z, Math.abs(x1 - x0), w]
}

export function validateLayout(layout) {
 const failures = []
 const rooms = new Map(layout.rooms.map(r => [r.id, r]))
 const fail = m => failures.push(m)

 // Floors reference real rooms, and every room is on a floor.
 const floored = new Set()
 for (const f of layout.floors) for (const id of f.rooms) {
  if (!rooms.has(id)) fail(`floor ${f.index} lists unknown room ${id}`)
  if (floored.has(id)) fail(`room ${id} appears on two floors`)
  floored.add(id)
 }
 for (const r of layout.rooms) if (!floored.has(r.id)) fail(`room ${r.id} is on no floor`)

 // Geometry sanity: rooms on a floor do not overlap.
 for (const f of layout.floors) {
  const rs = f.rooms.map(id => rooms.get(id)).filter(Boolean)
  for (let i = 0; i < rs.length; i++) for (let j = i + 1; j < rs.length; j++)
   if (rectsOverlap(rs[i].rect, rs[j].rect)) fail(`rooms ${rs[i].id} and ${rs[j].id} overlap`)
 }

 // Doors: exist for every room, sit on a real shared wall, and the
 // named adjacency rules hold on the final door graph.
 const doorCount = new Map()
 for (const d of layout.doors) {
  const [a, b] = d.between
  const ra = rooms.get(a)
  if (!ra) { fail(`door ${d.id} starts at unknown room ${a}`); continue }
  if (b !== EXTERIOR && !rooms.has(b)) { fail(`door ${d.id} leads to unknown room ${b}`); continue }
  doorCount.set(a, (doorCount.get(a) || 0) + 1)
  if (b !== EXTERIOR) doorCount.set(b, (doorCount.get(b) || 0) + 1)
  const e = edges(ra.rect), [x, z] = d.at
  const onWall = d.wall === 'N' || d.wall === 'S'
   ? Math.abs(z - e[d.wall]) <= TOL && x >= e.W - TOL && x <= e.E + TOL
   : Math.abs(x - e[d.wall]) <= TOL && z >= e.N - TOL && z <= e.S + TOL
  if (!onWall) fail(`door ${d.id} is not on the ${d.wall} wall of ${a}`)
  if (b !== EXTERIOR) {
   const eb = edges(rooms.get(b).rect)
   const nearEdge = Math.min(Math.abs(z - eb.N), Math.abs(z - eb.S), Math.abs(x - eb.W), Math.abs(x - eb.E))
   if (nearEdge > TOL || !inside(x, z, rooms.get(b).rect, TOL))
    fail(`door ${d.id} does not sit on a shared wall between ${a} and ${b}`)
   const ta = ra.type, tb = rooms.get(b).type
   const pair = [ta, tb].sort().join('/')
   if (pair === 'bathroom/bathroom') fail(`door ${d.id} connects two bathrooms`)
   if (pair === 'closet/kitchen') fail(`door ${d.id} connects a kitchen to a closet`)
   if (pair === 'closet/closet') fail(`door ${d.id} connects two closets`)
  }
 }
 for (const r of layout.rooms)
  if (!doorCount.get(r.id)) fail(`room ${r.id} has no door`)

 // Furniture: inside its room, and never in a door's clear zone on
 // either side (research s.5 checks 1 and 9).
 for (const f of layout.furniture) {
  const r = rooms.get(f.room)
  if (!r) { fail(`furniture ${f.id} is in unknown room ${f.room}`); continue }
  const fr = [f.at[0], f.at[1], f.size[0], f.size[1]]
  if (!inside(f.at[0], f.at[1], r.rect) ||
      fr[0] - fr[2] / 2 < r.rect[0] - r.rect[2] / 2 - .01 ||
      fr[0] + fr[2] / 2 > r.rect[0] + r.rect[2] / 2 + .01 ||
      fr[1] - fr[3] / 2 < r.rect[1] - r.rect[3] / 2 - .01 ||
      fr[1] + fr[3] / 2 > r.rect[1] + r.rect[3] / 2 + .01)
   fail(`furniture ${f.id} is not fully inside room ${f.room}`)
 }
 for (const d of layout.doors) {
  const zones = [doorZone(d, null, +1)]
  if (d.between[1] !== EXTERIOR) zones.push(doorZone(d, null, -1))
  for (const f of layout.furniture) {
   if (!d.between.includes(f.room)) continue
   const fr = [f.at[0], f.at[1], f.size[0], f.size[1]]
   if (zones.some(z => rectsOverlap(fr, z))) fail(`furniture ${f.id} blocks door ${d.id}`)
  }
 }

 // Connectivity: flood the door graph from the exterior.
 const graph = new Map()
 const link = (a, b, locked) => {
  if (!graph.has(a)) graph.set(a, [])
  graph.get(a).push([b, locked])
 }
 for (const d of layout.doors) {
  link(d.between[0], d.between[1], d.locked)
  link(d.between[1], d.between[0], d.locked)
 }
 const reach = useLocked => {
  const seen = new Set([EXTERIOR]), queue = [EXTERIOR]
  while (queue.length) {
   const cur = queue.pop()
   for (const [next, locked] of graph.get(cur) || [])
    if ((useLocked || !locked) && !seen.has(next)) { seen.add(next); queue.push(next) }
  }
  return seen
 }
 const all = reach(true)
 for (const r of layout.rooms)
  if (!all.has(r.id)) fail(`room ${r.id} is unreachable from the entry`)

 // Lockout-proofing (research s.5 check 4): with every locked door
 // treated as impassable, the objective and extraction must still be
 // reachable. Losing the one specialist who opens doors can never
 // strand the mission.
 const noSpecialist = reach(false)
 const {objective, extraction} = layout.spawns
 if (objective) {
  if (!rooms.has(objective.room)) fail(`objective room ${objective.room} does not exist`)
  else {
   if (!inside(objective.at[0], objective.at[1], rooms.get(objective.room).rect))
    fail('objective point is outside its room')
   if (!noSpecialist.has(objective.room))
    fail('objective is unreachable with locked doors impassable (lockout)')
  }
 }
 if (extraction) {
  const host = layout.rooms.find(r => inside(extraction[0], extraction[1], r.rect))
  if (host && !noSpecialist.has(host.id))
   fail('extraction is unreachable with locked doors impassable (lockout)')
 }
 if (!layout.spawns.entries.length) fail('layout has no entry spawn')

 return {pass: failures.length === 0, failures}
}
