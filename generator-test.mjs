// Run with node generator-test.mjs. Covers the mission generator
// (dist/generator.mjs): every tier must produce a POST-passing layout
// within the retry bound, generation is reproducible per seed, seeds
// vary the layout, difficulty moves hostile counts in the expected
// direction, and no generated layout violates the adjacency rules or
// the door-block rule.
import assert from 'node:assert/strict'
import {generateMission, MAX_ATTEMPTS} from './dist/generator.mjs'
import {validateLayout} from './dist/postgate.mjs'
import {EXTERIOR} from './dist/layout.mjs'

const edges = r => ({N: r[1] - r[3] / 2, S: r[1] + r[3] / 2, W: r[0] - r[2] / 2, E: r[0] + r[2] / 2})
function sharedWallLen(a, b) {
 const ea = edges(a), eb = edges(b)
 const ov = (a0, a1, b0, b1) => Math.min(a1, b1) - Math.max(a0, b0)
 if (Math.abs(ea.E - eb.W) < .03 || Math.abs(eb.E - ea.W) < .03) return Math.max(0, ov(ea.N, ea.S, eb.N, eb.S))
 if (Math.abs(ea.S - eb.N) < .03 || Math.abs(eb.S - ea.N) < .03) return Math.max(0, ov(ea.W, ea.E, eb.W, eb.E))
 return 0
}

function checkLayout(layout, label) {
 const post = validateLayout(layout)
 assert.equal(post.pass, true, `${label} failed POST: ${post.failures.join('; ')}`)
 const byId = new Map(layout.rooms.map(r => [r.id, r]))
 const floorOf = new Map()
 layout.floors.forEach(f => f.rooms.forEach(id => floorOf.set(id, f.index)))
 // The three adjacency rules on the door graph.
 for (const d of layout.doors) {
  const [a, b] = d.between
  if (b === EXTERIOR) continue
  const pair = [byId.get(a).type, byId.get(b).type].sort().join('/')
  assert.notEqual(pair, 'bathroom/bathroom', `${label}: back-to-back bathrooms at ${d.id}`)
  assert.notEqual(pair, 'closet/kitchen', `${label}: kitchen opens to a closet at ${d.id}`)
  assert.notEqual(pair, 'closet/closet', `${label}: closets connect at ${d.id}`)
 }
 // Back-to-back also means sharing a long wall, door or not.
 const baths = layout.rooms.filter(r => r.type === 'bathroom')
 for (let i = 0; i < baths.length; i++) for (let j = i + 1; j < baths.length; j++) {
  if (floorOf.get(baths[i].id) !== floorOf.get(baths[j].id)) continue
  assert(sharedWallLen(baths[i].rect, baths[j].rect) <= 1.2, `${label}: bathrooms share a long wall`)
 }
 // Garages only ever sit on the ground floor.
 for (const g of layout.rooms.filter(r => r.type === 'garage'))
  assert.equal(floorOf.get(g.id), 0, `${label}: garage ${g.id} is not on the ground floor`)
 // Kitchens carry their working zones.
 for (const k of layout.rooms.filter(r => r.type === 'kitchen')) {
  const zones = layout.furniture.filter(f => f.room === k.id && ['counter', 'stove', 'fridge', 'sink'].includes(f.kind))
  assert(zones.length >= 2, `${label}: kitchen ${k.id} has only ${zones.length} work-zone pieces`)
 }
}

// (a) Tiers generate POST-passing layouts within the retry bound.
for (const tier of ['tiny', 'small', 'medium', 'large', 'largest']) {
 for (const seed of [1, 2, 3, 7, 42]) {
  const {layout, report} = generateMission({tier, seed})
  assert(layout, `${tier}/${seed}: generation exhausted retries`)
  assert(report.attempts <= MAX_ATTEMPTS, `${tier}/${seed}: attempts ${report.attempts} over bound`)
  checkLayout(layout, `${tier}/${seed}`)
 }
 console.log(`${tier}: 5 seeds generate POST-passing layouts`)
}

// (b) Same seed reproduces the same layout exactly.
{
 const a = generateMission({tier: 'small', seed: 11}).layout
 const b = generateMission({tier: 'small', seed: 11}).layout
 assert.equal(JSON.stringify(a), JSON.stringify(b), 'same seed must reproduce the same layout')
 console.log('Same seed reproduces the same layout')
}
// (c) Different seeds produce different layouts.
{
 const a = generateMission({tier: 'small', seed: 1}).layout
 const b = generateMission({tier: 'small', seed: 2}).layout
 assert.notEqual(JSON.stringify(a), JSON.stringify(b), 'different seeds must differ')
 console.log('Different seeds produce different layouts')
}
// Medium: garages exist and multi-story homes link their floors
// through one stairwell (identical stair rect on every floor).
{
 let sawGarage = false, sawTwoStory = false
 for (const seed of [1, 2, 3, 7, 42, 5, 9, 13]) {
  const {layout} = generateMission({tier: 'medium', seed})
  assert(layout, `medium/${seed} failed`)
  if (layout.rooms.some(r => r.type === 'garage')) sawGarage = true
  const stairs = layout.rooms.filter(r => r.type === 'stairs')
  if (stairs.length >= 2) {
   sawTwoStory = true
   assert.equal(stairs[0].rect.join(), stairs[1].rect.join(), 'stair rect must be identical across floors')
  }
 }
 assert(sawGarage, 'medium should produce garages')
 assert(sawTwoStory, 'medium should produce two-story homes')
 console.log('Medium: garages on the ground floor, stairs stack identically')
}
// Compounds: large is three houses on one lot; largest adds a big
// block building and a street with parked vehicles.
{
 const {layout} = generateMission({tier: 'large', seed: 4})
 assert(layout, 'large/4 failed')
 const houses = new Set(layout.rooms.map(r => (r.id.match(/^b\d+-/) || [''])[0]).filter(Boolean))
 assert(houses.size >= 3, `large should compose 3 houses, saw ${houses.size}`)
 const big = generateMission({tier: 'largest', seed: 4}).layout
 assert(big, 'largest/4 failed')
 const street = big.rooms.find(r => r.type === 'street')
 assert(street, 'largest needs its street')
 const vehicles = big.furniture.filter(f => f.kind === 'vehicle' && f.room === street.id)
 assert(vehicles.length >= 3, `largest street should carry vehicles, saw ${vehicles.length}`)
 const blocks = new Set(big.rooms.map(r => (r.id.match(/^b\d+-/) || [''])[0]).filter(Boolean))
 assert(blocks.size >= 4, `largest should compose 4 structures, saw ${blocks.size}`)
 console.log('Compounds: large = 3 houses, largest = 4 structures + street with vehicles')
}
// (d) Difficulty moves hostile counts in the expected direction,
// and dressing lands as data: occupants inside their rooms, an
// objective POST accepts, and an intel record split from the truth.
{
 const counts = {}
 for (const d of ['easy', 'standard', 'hard', 'hardcore']) {
  const {layout, report} = generateMission({tier: 'medium', seed: 5, difficulty: d})
  assert(layout, `medium/5/${d} failed`)
  counts[d] = layout.occupants.filter(o => o.kind === 'hostile').length
  assert.equal(counts[d], report.hostiles)
  const byId = new Map(layout.rooms.map(r => [r.id, r]))
  for (const o of layout.occupants) {
   const r = byId.get(o.room)
   assert(r, `occupant ${o.id} in unknown room`)
   assert(o.at[0] > r.rect[0] - r.rect[2] / 2 && o.at[0] < r.rect[0] + r.rect[2] / 2 &&
    o.at[1] > r.rect[1] - r.rect[3] / 2 && o.at[1] < r.rect[1] + r.rect[3] / 2,
   `occupant ${o.id} stands outside ${o.room}`)
  }
  assert(layout.spawns.objective, 'dressed layout needs an objective')
  assert(layout.intel && 'reportedObjectiveRoom' in layout.intel, 'dressed layout needs its intel record')
  assert.equal(validateLayout(layout).pass, true, 'dressed layout must still pass POST')
 }
 assert(counts.easy < counts.standard && counts.standard < counts.hard && counts.hard < counts.hardcore,
  `hostile counts must rise with difficulty, got ${JSON.stringify(counts)}`)
 console.log(`Difficulty dial: hostiles easy ${counts.easy} < standard ${counts.standard} < hard ${counts.hard} < hardcore ${counts.hardcore}`)
 // Intel reliability: on easy the reported objective is the real one.
 const easy = generateMission({tier: 'medium', seed: 5, difficulty: 'easy'}).layout
 assert.equal(easy.intel.confidence, 100)
 assert.equal(easy.intel.reportedObjectiveRoom, easy.spawns.objective.room, 'spot-on intel reports the true objective room')
}
// Hardening sweep: a dozen seeds per tier across rotating
// difficulties; every layout must pass the full layout check and the
// whole sweep must stay fast (generation is a pre-load step).
{
 const t0 = Date.now()
 const diffs = ['easy', 'standard', 'hard', 'hardcore']
 let n = 0, worst = 0
 for (const tier of ['tiny', 'small', 'medium', 'large', 'largest'])
  for (let seed = 1; seed <= 12; seed++) {
   const {layout, report} = generateMission({tier, seed, difficulty: diffs[(seed + n) % 4]})
   assert(layout, `${tier}/${seed} exhausted retries in the sweep`)
   worst = Math.max(worst, report.attempts)
   checkLayout(layout, `sweep ${tier}/${seed}`)
   n++
  }
 const ms = Date.now() - t0
 assert(ms < 20000, `sweep too slow: ${ms} ms for ${n} missions`)
 console.log(`Sweep: ${n} missions across all tiers/difficulties pass, worst attempts ${worst}, ${ms} ms total`)
}
console.log('Generator checks passed')
