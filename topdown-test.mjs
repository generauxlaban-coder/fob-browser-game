// Run with node topdown-test.mjs. No renderer or saved player state required.
// Covers the top-down foundation: layout datasets (dist/layout.mjs),
// the POST gate validator (dist/postgate.mjs) and the top-down renderer
// prototype (dist/topdown.mjs) against a recording stub 2D context.
import assert from 'node:assert/strict'
import {FOB_LAYOUT, CEDAR_LAYOUT, EXTERIOR} from './dist/layout.mjs'
import {validateLayout} from './dist/postgate.mjs'
import {renderTopDown, layoutBounds} from './dist/topdown.mjs'
import {generateMission} from './dist/generator.mjs'

// Both transcribed datasets must pass POST as shipped.
for (const [name, layout] of [['FOB', FOB_LAYOUT], ['Cedar House', CEDAR_LAYOUT]]) {
 const r = validateLayout(layout)
 assert.equal(r.pass, true, `${name} failed POST: ${r.failures.join('; ')}`)
 console.log(`${name} layout passes POST (${layout.rooms.length} rooms, ${layout.doors.length} doors, ${layout.furniture.length} furniture)`)
}

// A room stripped of its door must fail POST.
{
 const broken = structuredClone(CEDAR_LAYOUT)
 broken.doors = broken.doors.filter(d => d.id !== 'cedar-east-rear-door')
 const r = validateLayout(broken)
 assert.equal(r.pass, false)
 assert(r.failures.some(f => f.includes('east-rear')), 'missing-door failure should name the room')
 console.log('POST rejects a room with no door')
}

// Furniture moved into a doorway must fail POST.
{
 const broken = structuredClone(CEDAR_LAYOUT)
 broken.furniture.find(f => f.id === 'cedar-sofa-w').at = [0, 5.4]
 const r = validateLayout(broken)
 assert.equal(r.pass, false)
 assert(r.failures.some(f => f.includes('blocks door')), 'door-blocking failure expected')
 console.log('POST rejects furniture blocking a door')
}

// Lockout-proofing: an objective behind a single locked door fails;
// adding an unlocked fallback route makes the same layout pass.
{
 const base = {
  id: 't', name: 't', meta: {source: 'test', notes: ''},
  floors: [{index: 0, rooms: ['a', 'b']}],
  rooms: [
   {id: 'a', name: 'A', type: 'room', rect: [0, 0, 4, 4]},
   {id: 'b', name: 'B', type: 'room', rect: [6, 0, 4, 4]}
  ],
  doors: [
   {id: 'in', between: ['a', EXTERIOR], at: [0, 2], wall: 'S', width: 1, locked: false},
   {id: 'vault', between: ['a', 'b'], at: [4, 0], wall: 'E', width: 1, locked: true}
  ],
  furniture: [],
  spawns: {entries: [[0, 4]], extraction: [0, 4], objective: {room: 'b', at: [6, 0]}}
 }
 // Room a spans x -2..2, room b spans x 2..7: they share the x=2 edge.
 base.rooms[1].rect = [4.5, 0, 5, 4]
 base.doors[1].at = [2, 0]
 const locked = validateLayout(base)
 assert.equal(locked.pass, false)
 assert(locked.failures.some(f => f.includes('lockout')), 'lockout failure expected')
 const fixed = structuredClone(base)
 fixed.doors.push({id: 'fallback', between: ['b', EXTERIOR], at: [4.5, 2], wall: 'S', width: 1, locked: false})
 assert.equal(validateLayout(fixed).pass, true, 'fallback route should clear the lockout')
 console.log('POST enforces lockout-proofing and accepts a fallback route')
}

// Adjacency rules: a kitchen opening into a closet fails POST.
{
 const bad = {
  id: 't', name: 't', meta: {source: 'test', notes: ''},
  floors: [{index: 0, rooms: ['k', 'c']}],
  rooms: [
   {id: 'k', name: 'K', type: 'kitchen', rect: [0, 0, 4, 4]},
   {id: 'c', name: 'C', type: 'closet', rect: [4.5, 0, 5, 4]}
  ],
  doors: [
   {id: 'in', between: ['k', EXTERIOR], at: [0, 2], wall: 'S', width: 1, locked: false},
   {id: 'kc', between: ['k', 'c'], at: [2, 0], wall: 'E', width: 1, locked: false}
  ],
  furniture: [],
  spawns: {entries: [[0, 4]], extraction: [0, 4], objective: null}
 }
 const r = validateLayout(bad)
 assert.equal(r.pass, false)
 assert(r.failures.some(f => f.includes('kitchen')), 'kitchen-closet failure expected')
 console.log('POST enforces the kitchen/closet adjacency rule')
}

// Renderer: with nothing observed, rooms are covered by the BLACK
// overlay (never blue) and furniture is still drawn through it.
function stubCtx() {
 const calls = []
 const ctx = {calls, globalAlpha: 1, fillStyle: '', strokeStyle: '', lineWidth: 1, font: '', textAlign: ''}
 for (const m of ['fillRect', 'strokeRect', 'beginPath', 'moveTo', 'lineTo', 'closePath', 'fill', 'stroke', 'fillText', 'save', 'restore'])
  ctx[m] = (...args) => calls.push({m, args, fillStyle: ctx.fillStyle, strokeStyle: ctx.strokeStyle, alpha: ctx.globalAlpha})
 return ctx
}
{
 const ctx = stubCtx()
 const t = renderTopDown(ctx, CEDAR_LAYOUT, {width: 932, height: 430})
 assert(t.scale > 0)
 const black = ctx.calls.filter(c => c.m === 'fillRect' && c.fillStyle === 'rgba(0,0,0,.88)')
 assert.equal(black.length, CEDAR_LAYOUT.rooms.length, 'every unseen room gets the black overlay')
 assert(!ctx.calls.some(c => /rgba\(0,\s*0,\s*255|#00f|blue/i.test(c.fillStyle || '')), 'fog must never be blue')
 const dimFurniture = ctx.calls.filter(c => c.m === 'fillRect' && c.alpha === .5)
 assert(dimFurniture.length >= CEDAR_LAYOUT.furniture.length, 'furniture stays visible through the black')
 console.log('Renderer blacks out unseen rooms and keeps furniture visible through the overlay')
}
{
 const ctx = stubCtx()
 renderTopDown(ctx, CEDAR_LAYOUT, {width: 932, height: 430, live: new Set(['living'])})
 const black = ctx.calls.filter(c => c.m === 'fillRect' && c.fillStyle === 'rgba(0,0,0,.88)')
 assert.equal(black.length, CEDAR_LAYOUT.rooms.length - 1, 'the live room is not blacked out')
 const b = layoutBounds(FOB_LAYOUT, 0)
 assert(b.w > 100 && b.h > 60, 'FOB bounds cover the campus')
 console.log('Renderer lifts the overlay for rooms in a sight cone')
}
// Generator-produced layouts: every tier renders on every floor under
// the same fog rules as the transcribed datasets.
{
 for (const tier of ['tiny', 'small', 'medium', 'large', 'largest']) {
  const {layout} = generateMission({tier, seed: 3})
  assert(layout, `${tier} mission should generate a layout`)
  for (let index = 0; index < layout.floors.length; index++) {
   const roomIds = new Set(layout.floors[index].rooms)
   const ctx = stubCtx()
   const t = renderTopDown(ctx, layout, {width: 932, height: 430, floor: index})
   assert(t.scale > 0, `${tier} floor ${index} scale should be positive`)
   const black = ctx.calls.filter(c => c.m === 'fillRect' && c.fillStyle === 'rgba(0,0,0,.88)')
   assert.equal(black.length, roomIds.size, `${tier} floor ${index}: every room gets the black overlay`)
   assert(!ctx.calls.some(c => /rgba\(0,\s*0,\s*255|#00f|blue/i.test(c.fillStyle || '')), 'fog must never be blue')
   const floorFurniture = layout.furniture.filter(f => roomIds.has(f.room))
   if (floorFurniture.length > 0) {
    const dim = ctx.calls.filter(c => c.m === 'fillRect' && c.alpha === .5)
    assert(dim.length >= floorFurniture.length, `${tier} floor ${index}: furniture stays visible through the black`)
   }
  }
 }
 console.log('Renderer covers generator-produced layouts on every floor')
}
// Objective marker: hidden while its room is unseen, drawn once the
// room has been observed.
{
 const gen = generateMission({tier: 'small', seed: 3}).layout
 assert(gen, 'small mission should generate a layout')
 assert(gen.spawns.objective, 'generated mission should have an objective')
 const hidden = stubCtx()
 renderTopDown(hidden, gen, {width: 932, height: 430, floor: 0})
 assert(!hidden.calls.some(c => c.fillStyle === '#57d977'), 'objective diamond must not draw while its room is unseen')
 const revealed = stubCtx()
 renderTopDown(revealed, gen, {width: 932, height: 430, floor: 0, seen: new Set([gen.spawns.objective.room])})
 assert(revealed.calls.some(c => c.fillStyle === '#57d977'), 'objective diamond should draw once its room is seen')
 console.log('Objective marker waits for its room to be observed')
}
// Fog neutrality on a generated medium floor: with nothing seen, every
// room is still outlined and its furniture still drawn under the wash,
// and no recorded colour reads as blue.
{
 const fog = generateMission({tier: 'medium', seed: 5}).layout
 assert(fog, 'medium mission should generate a layout')
 const ids0 = new Set(fog.floors[0].rooms)
 const ctx = stubCtx()
 renderTopDown(ctx, fog, {width: 932, height: 430, floor: 0})
 const outlines = ctx.calls.filter(c => c.m === 'strokeRect')
 assert.equal(outlines.length, ids0.size, 'every room on floor 0 is outlined under the tint')
 const floorFurniture = fog.furniture.filter(f => ids0.has(f.room))
 assert(floorFurniture.length > 0, 'floor 0 should carry furniture')
 const dim = ctx.calls.filter(c => c.m === 'fillRect' && c.alpha === .5)
 assert(dim.length >= floorFurniture.length, 'the full layout data is present under the wash')
 const blueDominant = style => {
  if (typeof style !== 'string') return false
  let r, g, b
  if (/^#[0-9a-fA-F]{6}$/.test(style)) {
   r = parseInt(style.slice(1, 3), 16)
   g = parseInt(style.slice(3, 5), 16)
   b = parseInt(style.slice(5, 7), 16)
  } else {
   const m = style.match(/^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/)
   if (!m) return false
   r = +m[1]
   g = +m[2]
   b = +m[3]
  }
  return b > r + 20 && b > g + 20
 }
 assert(!ctx.calls.some(c => blueDominant(c.fillStyle) || blueDominant(c.strokeStyle)), 'no recorded colour may read as blue')
 console.log('Fog is a neutral black wash with the full layout under it')
}
// Plan-view renderer (dist/planview.mjs): the pure geometry the GPU
// compositor is built on. Vision polygons must stop at walls, spill
// through door gaps, and respect the facing cone; the fit must keep
// the renderTopDown transform shape.
{
 const {visionPolygon, pointInPolygon, fitView, rayHit} = await import('./dist/planview.mjs')
 // One wall box centred (0,-3), 4 wide, .3 deep: a ray north from the
 // origin hits its face at z=-2.85; a ray south runs free.
 const wall = [{x: 0, z: -3, w: 4, d: .3}]
 assert(Math.abs(rayHit(0, 0, 0, -1, wall) - 2.85) < 1e-9, 'ray should stop at the wall face')
 assert.equal(rayHit(0, 0, 0, 1, wall), Infinity, 'ray away from the wall runs free')
 // Facing north (dir (0,-1) in game convention): the polygon reaches
 // the wall face ahead, only the 1.15 m disc behind.
 const poly = visionPolygon(0, 0, 0, -1, 11, 1.134, wall)
 assert(poly.some(([x, z]) => Math.abs(z + 2.85) < .05 && Math.abs(x) < .4), 'cone should terminate on the wall face')
 assert(!poly.some(([, z]) => z > 1.2), 'behind the operator only the near disc is visible')
 assert(poly.some(([, z]) => z > 1 && z <= 1.2), 'the near disc should be part of the polygon')
 assert(pointInPolygon(0, -2, poly), 'a point just ahead inside the cone is observed')
 assert(!pointInPolygon(0, -5, poly), 'a point behind the wall is not observed')
 assert(!pointInPolygon(3, 2, poly), 'a point outside the disc behind is not observed')
 // A gap in the wall (two boxes) lets the cone spill through.
 const gapped = [{x: -1.6, z: -3, w: 2.8, d: .3}, {x: 1.6, z: -3, w: 2.8, d: .3}]
 const spill = visionPolygon(0, 0, 0, -1, 11, 1.134, gapped)
 assert(spill.some(([, z]) => z < -4), 'sight should spill through the door gap')
 assert(pointInPolygon(0, -5, spill), 'the room beyond the gap is observed through it')
 // Fit: transform shape matches the plan renderer's contract and the
 // bounds land inside the padded viewport.
 const v = fitView({minX: -8, minZ: -8, maxX: 8, maxZ: 10}, 932, 430)
 assert(v.scale > 0 && v.halfW > 0 && v.halfH > 0)
 const X = x => v.ox + (x - v.minX) * v.scale, Y = z => v.oy + (z - v.minZ) * v.scale
 assert(X(-8) >= 18 && X(8) <= 932 - 18 && Y(-8) >= 56 && Y(10) <= 430 - 60, 'fitted bounds stay inside the padding')
 assert(Math.abs(v.cx - (v.minX + (932 / 2 - v.ox) / v.scale)) < 1e-9, 'camera centre matches the transform')
 console.log('Plan-view vision polygons stop at walls, spill through gaps, and the fit holds its transform')
}
console.log('Top-down foundation checks passed')
