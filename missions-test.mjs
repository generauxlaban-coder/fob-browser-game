// Run with node missions-test.mjs. Covers the mission-select data hook
// (dist/missions.mjs): descriptors carry the fields mission select
// needs, descriptor layouts pass POST, unpassable requests are never
// listed, and a seed reproduces its descriptor.
import assert from 'node:assert/strict'
import {missionDescriptor, missionCatalog} from './dist/missions.mjs'
import {validateLayout} from './dist/postgate.mjs'
import {buildPlan, liveRooms} from './dist/mission-build.mjs'

// (1) A descriptor carries every field mission select needs.
const d = missionDescriptor({tier: 'small', seed: 3})
assert(d, 'small/3 should produce a descriptor')
assert.equal(d.id, 'gen-small-3')
assert.equal(d.tier, 'small')
assert.equal(d.difficulty, 'standard')
assert.equal(d.seed, 3)
assert.equal(d.floors, d.layout.floors.length)
assert.equal(d.rooms, d.layout.rooms.length)
assert.equal(d.hostiles, d.layout.occupants.filter(o => o.kind === 'hostile').length)
assert.equal(d.confidence, 75)
console.log('Descriptor carries the mission-select fields')

// (2) A listed layout passed the POST gate inside generateMission.
assert.equal(validateLayout(d.layout).pass, true, 'descriptor layout must pass POST')
console.log('Descriptor layout passes POST')

// (3) Unpassable requests are never listed, and the catalog keeps
// request order.
assert.equal(missionDescriptor({tier: 'nope'}), null, 'an unknown tier must not list')
const cat = missionCatalog([{tier: 'tiny', seed: 1}, {tier: 'nope'}, {tier: 'small', seed: 2}])
assert.equal(cat.length, 2, 'catalog must skip unpassable requests')
assert.equal(cat[0].tier, 'tiny')
assert.equal(cat[1].tier, 'small')
console.log('Catalog lists only passable missions, in request order')

// (4) Same seed reproduces the same descriptor.
const again = missionDescriptor({tier: 'small', seed: 3})
assert.equal(JSON.stringify(again.layout), JSON.stringify(d.layout), 'same seed must reproduce the same layout')
console.log('Same seed reproduces the same descriptor')

// (5) Two-story missions report two floors, stacked through one
// stairwell (identical stair rect on every floor).
let twoStory = null
for (let seed = 1; seed <= 8 && !twoStory; seed++) {
 const m = missionDescriptor({tier: 'medium', seed})
 if (m && m.floors === 2) twoStory = m
}
assert(twoStory, 'medium seeds 1-8 should include a two-story mission')
const stairs = twoStory.layout.rooms.filter(r => r.type === 'stairs')
assert.equal(stairs.length, 2, 'a two-story layout needs two stair rooms')
assert.equal(stairs[0].rect.join(), stairs[1].rect.join(), 'stair rect must be identical across floors')
console.log('Two-story missions report two floors with stacked stairs')

// (6) The build plan maps a POST-passed layout faithfully: every
// hostile becomes an enemy, the first hostage is the escort target,
// furniture becomes blocks, and entry/extraction sit inside bounds.
for (const req of [{tier: 'tiny', seed: 5}, {tier: 'small', seed: 3}, {tier: 'medium', seed: 2}, {tier: 'large', seed: 4}]) {
 const m = missionDescriptor(req)
 assert(m, `${req.tier}/${req.seed} should produce a descriptor`)
 const plan = buildPlan(m.layout)
 const hostiles = m.layout.occupants.filter(o => o.kind === 'hostile')
 assert.equal(plan.enemies.length, hostiles.length, 'every hostile occupant must become an enemy')
 // Plan points are legalised for the simulation's .28 m body radius:
 // same room as the dataset point, moved at most 1.25 m, and clear of
 // every wall and block by .3 m so routes can actually reach them.
 const clearOf = (p, rad = .3) => ![...plan.walls, ...plan.blocks]
  .some(b => Math.abs(p.x - b.x) < b.w / 2 + rad && Math.abs(p.z - b.z) < b.d / 2 + rad)
 for (let i = 0; i < hostiles.length; i++) {
  assert.equal(plan.enemies[i].room, hostiles[i].room, 'enemy stays in its dataset room')
  assert(Math.hypot(plan.enemies[i].x - hostiles[i].at[0], plan.enemies[i].z - hostiles[i].at[1]) <= 1.25,
   'enemy legalisation moves a point at most 1.25 m')
 }
 const hostages = m.layout.occupants.filter(o => o.kind === 'hostage')
 if (hostages.length) {
  assert.equal(plan.host.room, hostages[0].room, 'first hostage is the escort target, in its room')
  assert(Math.hypot(plan.host.x - hostages[0].at[0], plan.host.z - hostages[0].at[1]) <= 1.25,
   'hostage legalisation moves a point at most 1.25 m')
 }
 for (const p of [...plan.enemies, ...(plan.host ? [plan.host] : []), ...plan.bystanders,
   ...plan.nodes, plan.entry, plan.extraction])
  assert(clearOf(p), 'every plan point is radius-clear of walls and blocks')
 // Squad spawns: six legalised points, all in exterior space (never
 // inside a room - a neighbouring wing beside the entry door must
 // not swallow an operator).
 assert.equal(plan.spawns.length, 6, 'plan lays out six squad spawn points')
 for (const p of plan.spawns) {
  assert(clearOf(p), 'every spawn point is radius-clear')
  for (const r of plan.rooms)
   assert(Math.abs(p.x - r.rect[0]) >= r.rect[2] / 2 + .3 || Math.abs(p.z - r.rect[1]) >= r.rect[3] / 2 + .3,
    'spawn points stay outside every room')
 }
 assert.equal(plan.bystanders.length, m.layout.occupants.length - hostiles.length - (hostages.length ? 1 : 0),
  'remaining hostages and civilians are bystanders')
 const floorRooms = new Set(m.layout.floors[0].rooms)
 assert.equal(plan.blocks.length, m.layout.furniture.filter(f => floorRooms.has(f.room)).length,
  'every ground-floor furniture record becomes a block')
 assert(plan.walls.length > 0, 'a plan needs walls')
 for (const w of plan.walls) assert(w.w > 0 && w.d > 0 && w.h === 3, 'wall segments are positive and full height')
 for (const p of [plan.entry, plan.extraction])
  assert(p.x > plan.bounds.minX && p.x < plan.bounds.maxX && p.z > plan.bounds.minZ && p.z < plan.bounds.maxZ,
   'entry and extraction sit inside the playable bounds')
 // (7) Every door touching the built floor is a real opening in the
 // plan: no wall segment may cover a door point. (Upper-floor doors
 // belong to floors this plan does not build.)
 for (const door of m.layout.doors.filter(d => d.between.some(id => floorRooms.has(id)))) {
  const [dx, dz] = door.at
  const covered = plan.walls.some(w =>
   Math.abs(dx - w.x) < w.w / 2 - .05 && Math.abs(dz - w.z) < w.d / 2 - .05)
  assert(!covered, `door ${door.id} must not be walled over`)
 }
 // Route nodes include entry and extraction.
 assert(plan.nodes.some(n => n.x === plan.entry.x && n.z === plan.entry.z), 'entry is a route node')
 assert(plan.nodes.some(n => n.x === plan.extraction.x && n.z === plan.extraction.z), 'extraction is a route node')
}
console.log('Build plan maps layouts faithfully, doors stay open')

// (8) Room visibility: standing in a room makes it live; a sight line
// to a room centre makes it live; no observers and no sight, no live.
{
 const m = missionDescriptor({tier: 'small', seed: 3})
 const first = m.layout.rooms[0]
 const inside = {x: first.rect[0], z: first.rect[1]}
 assert(liveRooms(m.layout, [inside], () => false).has(first.id), 'an occupied room is live')
 assert.equal(liveRooms(m.layout, [{x: 999, z: 999}], () => false).size, 0, 'no sight, no live rooms')
 assert.equal(liveRooms(m.layout, [{x: 999, z: 999}], () => true).size, m.layout.rooms.length,
  'clear sight everywhere makes every room live')
}
console.log('Room visibility follows observers and sight lines')

// (9) Presentation data for the site renderer: every room carries a
// floor kind, every wall knows whether it is exterior and which way
// is out, every furniture block carries a facing yaw, and the plan
// lists the floor's doors (the entry door among them, exterior).
{
 const FLOORS = new Set(['wood', 'tile', 'bath', 'stone', 'concrete', 'carpet', 'asphalt'])
 for (const req of [{tier: 'tiny', seed: 5}, {tier: 'small', seed: 3}, {tier: 'medium', seed: 2}, {tier: 'large', seed: 4}]) {
  const m = missionDescriptor(req)
  const plan = buildPlan(m.layout)
  for (const r of plan.rooms) assert(FLOORS.has(r.floor), `room ${r.id} floor kind is known`)
  assert(plan.walls.some(w => w.ext), 'a building has exterior walls')
  assert(plan.walls.some(w => !w.ext) || plan.rooms.length === 1, 'multi-room plans have interior walls')
  for (const w of plan.walls) {
   assert.equal(typeof w.ext, 'boolean', 'wall exterior flag is boolean')
   assert(Math.abs(w.nx) + Math.abs(w.nz) === 1, 'wall outward normal is a unit axis')
   if (w.ext) {
    // The outward side of an exterior wall is not inside any room.
    const ox = w.x + w.nx * .3, oz = w.z + w.nz * .3
    assert(!plan.rooms.some(r => Math.abs(ox - r.rect[0]) < r.rect[2] / 2 - .01 &&
     Math.abs(oz - r.rect[1]) < r.rect[3] / 2 - .01), 'exterior normal points out of the building')
   }
  }
  for (const b of plan.blocks) {
   assert(Number.isFinite(b.yaw) && Math.abs(b.yaw) <= Math.PI, 'block carries a facing yaw')
   // Facing points into the block's own room, away from its nearest edge.
   const room = plan.rooms.find(r => r.id === b.room)
   if (room) {
    const fx = Math.sin(b.yaw), fz = Math.cos(b.yaw)
    assert(Math.abs(b.x + fx * .3 - room.rect[0]) <= room.rect[2] / 2 &&
     Math.abs(b.z + fz * .3 - room.rect[1]) <= room.rect[3] / 2, 'block faces into its room')
   }
  }
  const floorRooms = new Set(m.layout.floors[0].rooms)
  const datasetDoors = m.layout.doors.filter(dr => dr.between.some(id => floorRooms.has(id)))
  assert.equal(plan.doors.length, datasetDoors.length, 'plan lists every door on the floor')
  assert(plan.doors.some(dr => dr.ext), 'the entry door is listed as exterior')
  for (const dr of plan.doors) assert(dr.w > 0 && (dr.wall === 'N' || dr.wall === 'S' || dr.wall === 'E' || dr.wall === 'W'),
   'door entries carry width and wall side')
 }
}
console.log('Plan carries floor kinds, wall faces, furniture yaw and doors')

console.log('Mission-select hook checks passed')
