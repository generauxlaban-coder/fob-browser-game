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
 for (let i = 0; i < hostiles.length; i++)
  assert.deepEqual([plan.enemies[i].x, plan.enemies[i].z], hostiles[i].at, 'enemy points keep dataset order and position')
 const hostages = m.layout.occupants.filter(o => o.kind === 'hostage')
 if (hostages.length) assert.deepEqual([plan.host.x, plan.host.z], hostages[0].at, 'first hostage is the escort target')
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

console.log('Mission-select hook checks passed')
