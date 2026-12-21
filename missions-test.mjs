// Run with node missions-test.mjs. Covers the mission-select data hook
// (dist/missions.mjs): descriptors carry the fields mission select
// needs, descriptor layouts pass POST, unpassable requests are never
// listed, and a seed reproduces its descriptor.
import assert from 'node:assert/strict'
import {missionDescriptor, missionCatalog} from './dist/missions.mjs'
import {validateLayout} from './dist/postgate.mjs'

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

console.log('Mission-select hook checks passed')
