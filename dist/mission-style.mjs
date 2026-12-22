// Dressing for generated mission sites: turns a build plan
// (mission-build.mjs) into a building that wears the same finish set
// as the FOB (finishes.mjs profiles, loaded the way station.mjs loads
// them) instead of flat placeholder boxes. Everything is driven by
// the plan: room types pick floor finishes, wall segments know
// whether they are exterior, furniture blocks know their kind and
// facing. No per-mission hand work, no new asset loads beyond the
// finish sheets the FOB already uses, and every piece is added flat
// to the site group so game.mjs's batch() merges it by material
// exactly like the authored sites.
//
// Furniture is built from parts (frame, mattress, blanket, pillow;
// stand, screen; shelves with book rows) in the block's local frame:
// +f is the way the piece faces (into its room), +a is its right.
// Piece heights stay at or under the block's cover height, so the
// visual never claims more cover than the simulation grants.

import * as T from './three.module.min.js'
import {finish, variant, finishUV} from './finishes.mjs'

const loader = new T.TextureLoader(), texCache = {}
function fetchMap(n, lin = false) {
 if (texCache[n]) return texCache[n]
 const t = loader.load(n)
 if (!lin) t.colorSpace = T.SRGBColorSpace
 t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8
 return texCache[n] = t
}
const matCache = {}
function fmat(type, name, tint) {
 const key = type + '|' + name + '|' + tint
 if (matCache[key]) return matCache[key]
 const m = new T.MeshStandardMaterial({map: fetchMap('finishes/' + type + '_diff.jpg'),
  normalMap: fetchMap('finishes/' + type + '_nor_gl.jpg', true),
  roughnessMap: fetchMap('finishes/' + type + '_rough.jpg', true),
  color: tint, normalScale: new T.Vector2(.72, .72), envMapIntensity: .26})
 finish(m, type, name)
 return matCache[key] = m
}
const FLOOR_MATS = {
 wood: () => fmat('rift', '@old_wood_floor', 0xcbb8a5),
 tile: () => fmat('largetile', 'large_floor_tiles_02', 0xd8d4c8),
 bath: () => fmat('ceramic', 'ceramic_tiles', 0xdfe3e0),
 stone: () => fmat('terrazzo', 'terrazzo_tiles', 0xcfcbc1),
 concrete: () => fmat('cast', 'concrete_panels', 0xbac3ca),
 carpet: () => fmat('rubber', 'rubber_tiles', 0x565b63),
 asphalt: () => fmat('cast', 'concrete_panels', 0x8a857c)
}
const EXT_WALL = () => fmat('cast', 'concrete_panels', 0xbac3ca)
const EXT_DARK = () => fmat('cast', 'concrete_panels', 0x878e94)
const INT_WALL = () => fmat('plaster', 'plastered_wall_02', 0xd9d4c4)
const INT_SKIRT = () => fmat('plaster', 'plastered_wall_02', 0xa39a86)
const DOOR_LEAF = () => fmat('oakveneer', 'oak_veneer_01', 0xa9825e)

// Geometry cache in station.mjs's geoLib style: one box per
// (dims, finish, variant) no matter how many missions reuse it.
const geoLib = {}
function fbox(parent, m, x, y, z, w, h, d, cast = true) {
 const type = m.userData.finish, index = type ? variant(x, y, z) : 0
 const key = [w, h, d, type, index].join(',')
 if (!geoLib[key]) {
  const g = new T.BoxGeometry(w, h, d), u = g.attributes.uv
  if (type) finishUV(u, type, index, w, h, d)
  else for (let j = 0; j < u.count; j++) { const f = Math.floor(j * 6 / u.count)
   u.setXY(j, u.getX(j) * Math.max(.055, (f < 2 ? d : w) / 3.5), u.getY(j) * Math.max(.055, (f === 2 || f === 3 ? d : h) / 3.5)) }
  geoLib[key] = g
 }
 const o = new T.Mesh(geoLib[key], m)
 o.position.set(x, y, z); o.receiveShadow = true
 o.castShadow = cast && Math.min(w, h, d) >= .04
 parent.add(o); return o
}

// Deterministic per-position hash: the same layout dresses the same
// way on every visit, and neighbouring pieces do not clone each other.
const hash = (x, z, s = 0) => { const n = Math.sin(x * 127.1 + z * 311.7 + s * 74.7) * 43758.5453; return n - Math.floor(n) }
const pick = (arr, v) => arr[Math.min(arr.length - 1, Math.floor(v * arr.length))]

// Colours below are the game.mjs palette: material.mjs's build() maps
// each to a textured System B surface, the same vocabulary Cedar
// House is furnished in.
const OAK = 0x784932, DARKWOOD = 0x462f24, IVORY = 0xe2d9bc, METAL = 0x485257,
 DARK = 0x182225, DENIM = 0x394646, OLIVE = 0x4d5743, PINE = 0xac9b81,
 AMBER = 0xf8ae44, GREEN = 0x19302f, TIRE = 0x15191b, RED = 0xbe3f21
const BOOKS = [DENIM, OLIVE, GREEN, IVORY, AMBER, PINE, DARKWOOD]
const BLANKETS = [OLIVE, DENIM, GREEN]

function placer(b, api) {
 const fx = Math.sin(b.yaw), fz = Math.cos(b.yaw)
 const rx = -fz, rz = fx
 const alongZ = Math.abs(fz) > Math.abs(fx)
 const A = alongZ ? b.w : b.d, D = alongZ ? b.d : b.w
 const put = (c, a, f, y, wa, h, df, roundIt = false) => {
  const wx = b.x + rx * a + fx * f, wz = b.z + rz * a + fz * f
  return roundIt ? api.round(c, wx, y, wz, alongZ ? wa : df, h, alongZ ? df : wa)
   : api.box(c, wx, y, wz, alongZ ? wa : df, h, alongZ ? df : wa)
 }
 return {put, A, D, cap: b.h, v: hash(b.x, b.z), v2: hash(b.x, b.z, 1), v3: hash(b.x, b.z, 2)}
}

function books(p, y, n, seed) {
 for (let i = 0; i < n; i++) {
  const a = -p.A / 2 + .12 + (i + .5) * (p.A - .24) / n
  if (hash(seed, i) < .22) continue // gaps in the row read as lived-in
  p.put(pick(BOOKS, hash(seed, i, 3)), a, .01, y + .13 + hash(seed, i, 5) * .02, .055 + hash(seed, i, 7) * .035, .24 + hash(seed, i, 9) * .07, .17)
 }
}

const DRESS = {
 bed(p) {
  p.put(OAK, 0, 0, .16, p.A, .32, p.D)
  p.put(IVORY, 0, 0, .4, p.A - .12, .18, p.D - .1)
  p.put(pick(BLANKETS, p.v), 0, p.D * .18, .525, p.A - .16, .05, p.D * .58)
  p.put(IVORY, 0, -p.D / 2 + .32, .51, p.A * .55, .07, .36)
 },
 sofa(p) {
  const c = pick([DENIM, OLIVE, GREEN], p.v)
  p.put(c, 0, .04, .22, p.A, .3, p.D - .08)
  p.put(c, 0, -p.D / 2 + .11, .4, p.A, .26, .22)
  p.put(c, -(p.A / 2 - .09), .02, .4, .18, .26, p.D - .1)
  p.put(c, p.A / 2 - .09, .02, .4, .18, .26, p.D - .1)
  p.put(pick([OLIVE, DENIM, IVORY], p.v2), -p.A / 4, .05, .39, p.A / 2 - .14, .07, p.D - .34)
  p.put(pick([GREEN, IVORY, DENIM], p.v3), p.A / 4, .05, .39, p.A / 2 - .14, .07, p.D - .34)
 },
 armchair(p) {
  const c = pick([OLIVE, DENIM, GREEN], p.v)
  p.put(c, 0, .04, .22, p.A, .3, p.D - .08)
  p.put(c, 0, -p.D / 2 + .11, .4, p.A, .26, .22)
  p.put(c, -(p.A / 2 - .09), .02, .4, .18, .26, p.D - .1)
  p.put(c, p.A / 2 - .09, .02, .4, .18, .26, p.D - .1)
 },
 'tv stand'(p, api) {
  p.put(OAK, 0, 0, .25, p.A, .5, p.D)
  p.put(DARK, 0, -.04, .77, p.A * .84, .54, .05)
  p.put(api.glass, 0, 0, .77, p.A * .8, .47, .02)
 },
 table(p) {
  p.put(OAK, 0, 0, .5, p.A, .06, p.D)
  for (const sx of [-1, 1]) for (const sz of [-1, 1])
   p.put(DARKWOOD, sx * (p.A / 2 - .09), sz * (p.D / 2 - .09), .25, .07, .5, .07)
  if (p.v > .3) p.put(pick(BOOKS, p.v2), -p.A * .22, .05, .555, .3, .05, .22)
  if (p.v2 > .45) p.put(AMBER, p.A * .26, -.08, .58, .09, .1, .09, true)
 },
 bookshelf(p) { shelfUnit(p) },
 shelf(p) { shelfUnit(p) },
 shelves(p) { shelfUnit(p) },
 counter(p) {
  p.put(PINE, 0, 0, .44, p.A, .88, p.D)
  p.put(IVORY, 0, 0, .905, p.A + .03, .05, p.D + .03)
  if (p.v > .35) p.put(METAL, p.A * .24, 0, .99, .17, .12, .2)
  if (p.v2 > .5) p.put(pick(BOOKS, p.v3), -p.A * .26, .02, .96, .24, .05, .18)
 },
 stove(p) {
  p.put(DARK, 0, 0, .44, p.A, .88, p.D)
  p.put(METAL, 0, p.D / 2 + .005, .34, p.A * .8, .5, .02)
  for (const sx of [-1, 1]) for (const sz of [-1, 1])
   p.put(TIRE, sx * p.A * .24, sz * p.D * .22, .895, .17, .025, .17, true)
 },
 fridge(p) {
  p.put(IVORY, 0, 0, .9, p.A, 1.8, p.D)
  p.put(METAL, p.A * .34, p.D / 2 + .01, 1.12, .035, .55, .03)
  p.put(METAL, p.A * .34, p.D / 2 + .01, .48, .035, .3, .03)
 },
 sink(p, api, roomType) {
  if (roomType === 'bathroom') {
   p.put(IVORY, 0, 0, .42, p.A, .84, p.D * .82)
   p.put(IVORY, 0, 0, .87, p.A * .82, .06, p.D * .66)
   p.put(METAL, 0, -p.D * .22, .97, .05, .14, .05, true)
   p.put(api.glass, 0, -p.D / 2 + .05, 1.52, p.A * .68, .68, .03)
  } else {
   p.put(PINE, 0, 0, .44, p.A, .88, p.D)
   p.put(IVORY, 0, 0, .905, p.A + .03, .05, p.D + .03)
   p.put(METAL, 0, 0, .92, p.A * .58, .04, p.D * .52)
   p.put(METAL, 0, -p.D * .24, .99, .05, .16, .05, true)
   p.put(METAL, 0, -p.D * .24 + .07, 1.06, .16, .04, .04)
  }
 },
 tub(p, api) {
  p.put(IVORY, 0, 0, .27, p.A, .54, p.D)
  p.put(api.glass, 0, 0, .47, p.A - .26, .03, p.D - .26)
  p.put(METAL, 0, -p.D / 2 + .14, .62, .05, .16, .05, true)
 },
 toilet(p) {
  p.put(IVORY, 0, -p.D / 2 + .1, .64, p.A * .82, .52, .17)
  p.put(IVORY, 0, .08, .24, p.A * .6, .4, p.D * .58, true)
  p.put(IVORY, 0, .08, .46, p.A * .68, .05, p.D * .66)
 },
 shower(p, api) {
  p.put(IVORY, 0, 0, .05, p.A, .1, p.D)
  p.put(api.glass, 0, p.D / 2 - .04, 1.02, p.A - .06, 1.94, .03)
  p.put(METAL, 0, -p.D / 2 + .08, 1.95, .05, .3, .05, true)
  p.put(METAL, 0, -p.D / 2 + .08, 1.78, .2, .04, .2, true)
 },
 wardrobe(p) {
  p.put(OAK, 0, 0, 1.05, p.A, 2.1, p.D)
  p.put(DARKWOOD, -p.A / 4, p.D / 2 + .012, 1.05, p.A / 2 - .05, 1.94, .025)
  p.put(DARKWOOD, p.A / 4, p.D / 2 + .012, 1.05, p.A / 2 - .05, 1.94, .025)
  p.put(METAL, -.06, p.D / 2 + .03, 1.05, .03, .34, .03)
  p.put(METAL, .06, p.D / 2 + .03, 1.05, .03, .34, .03)
 },
 nightstand(p) {
  p.put(OAK, 0, 0, .24, p.A, .48, p.D)
  p.put(pick(BOOKS, p.v), .02, .02, .5, .22, .045, .16)
 },
 desk(p) {
  p.put(OAK, 0, 0, .735, p.A, .05, p.D)
  p.put(OAK, -(p.A / 2 - .05), 0, .36, .05, .72, p.D - .08)
  p.put(OAK, p.A / 2 - .05, 0, .36, .05, .72, p.D - .08)
  p.put(DARK, -p.A * .08, -p.D / 2 + .13, .92, .54, .24, .03)
  p.put(METAL, -p.A * .08, -p.D / 2 + .13, .78, .06, .04, .06)
  p.put(DARK, p.A * .12, .04, .775, .42, .02, .15)
  if (p.v > .4) p.put(AMBER, p.A * .36, -.05, .81, .08, .1, .08, true)
 },
 bench(p) {
  p.put(OAK, 0, 0, .42, p.A, .07, p.D)
  p.put(DARKWOOD, -(p.A / 2 - .12), 0, .19, .08, .38, p.D - .06)
  p.put(DARKWOOD, p.A / 2 - .12, 0, .19, .08, .38, p.D - .06)
 },
 sideboard(p) {
  p.put(OAK, 0, 0, .45, p.A, .9, p.D)
  p.put(pick(BOOKS, p.v), -p.A * .24, 0, .95, .3, .05, .2)
  if (p.v2 > .4) p.put(IVORY, p.A * .22, .02, .94, .26, .07, .26)
 },
 washer(p) { applianceUnit(p) },
 appliance(p) { applianceUnit(p) },
 'water heater'(p) {
  p.put(PINE, 0, 0, .88, p.A * .82, 1.76, p.D * .82, true)
  p.put(METAL, 0, 0, 1.82, .07, .12, .07, true)
 },
 cabinet(p) {
  p.put(METAL, 0, 0, 1.05, p.A, 2.1, p.D)
  p.put(DARK, -p.A / 4, p.D / 2 + .012, 1.05, p.A / 2 - .05, 1.9, .025)
  p.put(DARK, p.A / 4, p.D / 2 + .012, 1.05, p.A / 2 - .05, 1.9, .025)
 },
 'crate stack'(p) {
  p.put(OLIVE, 0, 0, .275, p.A * .92, .55, p.D * .92)
  p.put(OLIVE, .04, .02, .75, p.A * .8, .4, p.D * .8)
  if (p.v > .45) p.put(OAK, -p.A * .14, -.04, .995, .34, .09, .3)
 },
 workbench(p) {
  p.put(OAK, 0, 0, .88, p.A, .07, p.D)
  p.put(DARKWOOD, -(p.A / 2 - .07), 0, .42, .08, .84, p.D - .06)
  p.put(DARKWOOD, p.A / 2 - .07, 0, .42, .08, .84, p.D - .06)
  p.put(RED, -p.A * .26, -.02, .98, .42, .13, .24)
  p.put(METAL, p.A * .22, .04, .97, .3, .1, .2)
 },
 'tyre stack'(p) {
  for (let i = 0; i < 3; i++) p.put(TIRE, 0, 0, .1 + i * .19, p.A * .86, .18, p.D * .86, true)
 }
}
function applianceUnit(p) {
 p.put(IVORY, 0, 0, .44, p.A, .88, p.D)
 p.put(DARK, 0, p.D / 2 + .012, .46, .42, .42, .025)
 p.put(METAL, 0, p.D / 2 + .012, .8, p.A * .7, .05, .025)
}
function shelfUnit(p) {
 p.put(DARKWOOD, 0, -p.D / 2 + .03, 1.1, p.A, 2.2, .05)
 p.put(OAK, -(p.A / 2 - .03), 0, 1.1, .05, 2.2, p.D)
 p.put(OAK, p.A / 2 - .03, 0, 1.1, .05, 2.2, p.D)
 for (const y of [.32, .92, 1.52, 2.06]) p.put(OAK, 0, 0, y, p.A - .06, .04, p.D - .05)
 books(p, .34, 7, p.v * 91 + p.A)
 if (p.v2 > .3) books(p, .94, 6, p.v2 * 57 + p.D)
 if (p.v3 > .5) p.put(IVORY, -p.A * .2, .02, 1.66, .3, .22, .2)
}

export function dressGenerated(site, P, api) {
 let meshes = 0, tris = 0
 const count = o => { if (o) { meshes++; tris += 12 } return o }
 const apiC = {...api, box: (...a) => count(api.box(...a)), round: (...a) => count(api.round(...a))}
 const roomType = new Map(P.rooms.map(r => [r.id, r.type]))

 // Apron: a cast slab under the whole building, standing proud of
 // the terrain so the site reads as a placed structure, not a box
 // dropped on dirt.
 let minX = 1e9, minZ = 1e9, maxX = -1e9, maxZ = -1e9
 for (const r of P.rooms) {
  minX = Math.min(minX, r.rect[0] - r.rect[2] / 2); maxX = Math.max(maxX, r.rect[0] + r.rect[2] / 2)
  minZ = Math.min(minZ, r.rect[1] - r.rect[3] / 2); maxZ = Math.max(maxZ, r.rect[1] + r.rect[3] / 2)
 }
 if (P.rooms.length) count(fbox(site, FLOOR_MATS.concrete(), (minX + maxX) / 2, .008, (minZ + maxZ) / 2,
  maxX - minX + 2.4, .036, maxZ - minZ + 2.4, false))

 // Entry path from the entry point to the entry door.
 const entryDoor = P.doors.filter(d => d.ext)
  .sort((a, b) => Math.hypot(a.x - P.entry.x, a.z - P.entry.z) - Math.hypot(b.x - P.entry.x, b.z - P.entry.z))[0]
 if (entryDoor) {
  const len = Math.hypot(P.entry.x - entryDoor.x, P.entry.z - entryDoor.z) + .9
  const alongX = Math.abs(P.entryDir.x) > Math.abs(P.entryDir.z)
  const cx = entryDoor.x + P.entryDir.x * (len / 2 - .45), cz = entryDoor.z + P.entryDir.z * (len / 2 - .45)
  count(fbox(site, FLOOR_MATS.concrete(), cx, .02, cz, alongX ? len : 1.7, .028, alongX ? 1.7 : len, false))
 }

 // Room floors: the finish each room type wears at the FOB.
 for (const r of P.rooms) {
  const m = (FLOOR_MATS[r.floor] || FLOOR_MATS.concrete)()
  count(fbox(site, m, r.rect[0], .026, r.rect[1], Math.max(.2, r.rect[2] - .1), .04, Math.max(.2, r.rect[3] - .1), false))
  // Rugs in the soft rooms, hash-varied so layouts do not clone.
  if ((r.type === 'living' || r.type === 'bedroom') && r.rect[2] > 2.6 && r.rect[3] > 2.6 && hash(r.rect[0], r.rect[1]) > .25)
   apiC.box(pick([DENIM, GREEN, OLIVE], hash(r.rect[0], r.rect[1], 4)), r.rect[0], .052, r.rect[1],
    Math.min(r.rect[2] * .52, 2.8), .012, Math.min(r.rect[3] * .52, 2.1))
 }

 // Walls: cast outside with plinth, cap and window panels; plaster
 // inside with a skirting line. Collision is registered by the
 // caller from the same plan segments; this is render only.
 for (const w of P.walls) {
  if (w.ext) {
   count(fbox(site, EXT_WALL(), w.x, w.h / 2, w.z, w.w, w.h, w.d))
   count(fbox(site, EXT_DARK(), w.x, .16, w.z, w.w + .07, .32, w.d + .07))
   count(fbox(site, EXT_DARK(), w.x, w.h + .07, w.z, w.w + .12, .14, w.d + .12))
   const horiz = w.w >= w.d, len = Math.max(w.w, w.d), usable = len - 1.15
   const n = Math.floor(usable / 2.6)
   for (let i = 0; i < n; i++) {
    const t = n === 1 ? 0 : (i / (n - 1) - .5) * Math.min(usable - 1.35, (n - 1) * 2.6)
    const px = w.x + (horiz ? t : w.nx * .135), pz = w.z + (horiz ? w.nz * .135 : t)
    count(fbox(site, EXT_DARK(), px, 1.72, pz, horiz ? 1.46 : .05, 1.3, horiz ? .05 : 1.46))
    apiC.box(api.glass, w.x + (horiz ? t : w.nx * .165), 1.72, w.z + (horiz ? w.nz * .165 : t),
     horiz ? 1.3 : .03, 1.14, horiz ? .03 : 1.3)
   }
  } else {
   count(fbox(site, INT_WALL(), w.x, w.h / 2, w.z, w.w, w.h, w.d))
   count(fbox(site, INT_SKIRT(), w.x, .07, w.z, w.w + .05, .14, w.d + .05))
  }
 }

 // Door leaves: interior doors stand open flat against the wall
 // beside their gap; the entry door opens outward and gets the
 // porch light. A leaf never sits in its own gap, so no route or
 // sight line is falsified.
 let lights = 0
 const centroid = P.rooms.length ? {x: P.rooms.reduce((s, r) => s + r.rect[0], 0) / P.rooms.length,
  z: P.rooms.reduce((s, r) => s + r.rect[1], 0) / P.rooms.length} : {x: 0, z: 0}
 for (const dr of P.doors) {
  const horiz = dr.wall === 'N' || dr.wall === 'S'
  const out = horiz ? Math.sign(dr.z - centroid.z) || 1 : Math.sign(dr.x - centroid.x) || 1
  const s = hash(dr.x, dr.z) > .5 ? 1 : -1
  const f = dr.ext ? out : (hash(dr.x, dr.z, 2) > .5 ? 1 : -1)
  const lx = horiz ? dr.x + s * (dr.w + .03) : dr.x + f * .145
  const lz = horiz ? dr.z + f * .145 : dr.z + s * (dr.w + .03)
  count(fbox(site, DOOR_LEAF(), lx, 1.04, lz, horiz ? dr.w - .03 : .045, 2.08, horiz ? .045 : dr.w - .03))
  // Frame: dark-wood jambs and a lintel in the wall line, the trim
  // vocabulary Cedar House uses. Jambs sit at the gap edges, so the
  // opening itself stays exactly as wide as the plan cut it.
  for (const e of [-1, 1])
   apiC.box(DARKWOOD, horiz ? dr.x + e * (dr.w / 2 + .03) : dr.x, 1.05,
    horiz ? dr.z : dr.z + e * (dr.w / 2 + .03), horiz ? .07 : .27, 2.1, horiz ? .27 : .07)
  apiC.box(DARKWOOD, dr.x, 2.14, dr.z, horiz ? dr.w + .2 : .27, .09, horiz ? .27 : dr.w + .2)
  apiC.box(METAL, horiz ? lx + s * (dr.w / 2 - .13) : lx + f * .035, 1.02,
   horiz ? lz + f * .035 : lz + s * (dr.w / 2 - .13), .04, .13, .05)
  if (dr.ext && entryDoor && dr.x === entryDoor.x && dr.z === entryDoor.z && lights < 3) {
   const px = dr.x + (horiz ? 0 : out * .3), pz = dr.z + (horiz ? out * .3 : 0)
   apiC.box(api.glow, px, 2.34, pz, horiz ? .52 : .16, .07, horiz ? .16 : .52)
   const light = new T.PointLight(0xffd398, 10, 8.5)
   light.position.set(dr.x + (horiz ? 0 : out * .75), 2.25, dr.z + (horiz ? out * .75 : 0))
   site.add(light); lights++
  }
 }

 // Furniture, dressed per kind in its own facing frame.
 for (const b of P.blocks) {
  const p = placer(b, apiC)
  const fn = DRESS[b.kind]
  if (fn) fn(p, apiC, roomType.get(b.room))
  else apiC.box(b.h > 2 ? 0x6b5a44 : OAK, b.x, b.h / 2, b.z, b.w, b.h, b.d)
 }

 // Interior light fixtures in the two largest rooms (Cedar House
 // carries two point lights; a generated site gets its porch plus
 // at most two of these, no shadows on any of them).
 const lit = [...P.rooms].filter(r => r.type !== 'street' && r.type !== 'closet')
  .sort((a, b) => b.rect[2] * b.rect[3] - a.rect[2] * a.rect[3]).slice(0, 2)
 for (const r of lit) {
  if (lights >= 3) break
  const [cx, cz] = r.rect
  apiC.round(DARK, cx, 2.83, cz, .035, .34, .035)
  apiC.round(DARK, cx, 2.6, cz, .36, .13, .36)
  apiC.box(api.glow, cx, 2.51, cz, .3, .045, .3)
  const light = new T.PointLight(0xffd398, 9, 9.5)
  light.position.set(cx, 2.42, cz); site.add(light); lights++
 }

 // Exterior clutter: a crate or barrel near a building corner,
 // hash-placed, kept clear of the entry and extraction points.
 const corners = [[minX, minZ], [maxX, minZ], [minX, maxZ], [maxX, maxZ]]
 corners.forEach(([cx, cz], i) => {
  if (hash(cx, cz, 9) < .45) return
  const x = cx + (cx === minX ? -.75 : .75), z = cz + (cz === minZ ? -.75 : .75)
  if (Math.hypot(x - P.entry.x, z - P.entry.z) < 2.4 || Math.hypot(x - P.extraction.x, z - P.extraction.z) < 2.4) return
  if (i % 2) apiC.round(OLIVE, x, .45, z, .6, .9, .6)
  else { apiC.box(OLIVE, x, .31, z, .64, .62, .64); apiC.box(OAK, x + .1, .72, z - .05, .36, .2, .34) }
 })

 return {meshes, tris, lights}
}
