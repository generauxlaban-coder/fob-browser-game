// Medical placement audit (redesign plan section 12). Runs the real
// medical() builder headlessly with recording placement helpers and
// checks the plan's rules against the audit entries the module
// records plus the raw box/barrier stream: door gaps actually open,
// the D11 regression (Recovery once had no door), the status board
// clear of D6, the elevator clear zones, desk heights and contents,
// bed placement, the dog-leg stair numbers, two reflectors only.
globalThis.document = {
  createElement: () => ({
    width: 0, height: 0,
    getContext: () => new Proxy({}, { get: (t, p) => {
      if (p === 'createLinearGradient' || p === 'createRadialGradient') return () => ({ addColorStop: () => {} })
      if (p === 'measureText') return () => ({ width: 0 })
      if (p === 'getImageData') return () => ({ data: new Uint8ClampedArray(4) })
      return typeof p === 'string' ? (() => {}) : undefined
    }, set: () => true }),
    style: {},
  }),
  createElementNS: () => ({ style: {} }),
}
const THREE = await import('./dist/three.module.min.js')
const { medical, medicalAudit } = await import('./dist/medical.mjs')

const boxes = [], rbs = [], barriers = [], blocks = []
const root = new THREE.Group()
const named = (name, color) => { const m = new THREE.MeshStandardMaterial({ color: color ?? 0xffffff }); m.userData.finishName = name; return m }
const helpers = {
  T: THREE, s: 1, x: 20, z: 18, w: 20, d: 14, face: 25, rear: 11, base: new THREE.Group(),
  mat: named,
  rb: (m, x, y, z, w, h, d) => { rbs.push({ n: m.userData.finishName, x, y, z, w, h, d }) },
  B: (m, x, y, z, w, h, d) => { boxes.push({ n: m.userData.finishName, x, y, z, w, h, d }); const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); root.add(o); return o },
  barrier: (x, z, w, d) => { barriers.push({ x, z, w, d }) },
  blocks,
  put: (g, m, x = 0, y = 0, z = 0, p) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); (p || root).add(o); return o },
  rod: () => {}, mark: () => {}, table: () => {}, screen: () => ({}),
  steel: named('steel'), dark: named('dark'), blue: named('blue'), white: named('white'),
  hot: named('hot'), cool: named('cool'), linen: named('linen'), green: named('green'), canvas: named('canvas'),
}
const { shell, interior } = medical(helpers)
shell()
const update = interior(root)

let failed = 0
const check = (ok, msg) => { if (!ok) { failed++; console.error('FAIL:', msg) } }
const audit = (kind) => medicalAudit.filter(a => a.kind === kind)
const overlap = (a, b) => a.x0 < b.x1 && a.x1 > b.x0 && a.z0 < b.z1 && a.z1 > b.z0
const rect = (o, shrink = 0) => ({ x0: o.x - o.w / 2 + shrink, x1: o.x + o.w / 2 - shrink, z0: o.z - o.d / 2 + shrink, z1: o.z + o.d / 2 - shrink })

// 1. The full door schedule exists; D11 is the regression case
// (Recovery's only door was a solid wall in the Shift 7/9 build).
const doorIds = audit('door').map(d => d.id)
for (const id of ['D1', 'D2', 'D3', 'D4', 'D5', 'D6', 'D7', 'D8', 'D10', 'D11'])
  check(doorIds.includes(id), `door ${id} missing from the build`)
check(doorIds.filter(id => id === 'D9').length >= 5, 'upper D9 doors missing')
check(blocks.length === 2 && blocks.every(b => b.automatic === true), 'D1 entrance boxes must be automatic')

// 2. Every ground door gap is actually open: no structural wall box
// (rb stream, wall finish) crosses the gap in the door's height band.
const gaps = [
  ['D2', { x0: 17.7, x1: 18.7, z0: 15.32, z1: 15.48 }],
  ['D3', { x0: 24.1, x1: 25.1, z0: 15.32, z1: 15.48 }],
  ['D4', { x0: 28.45, x1: 29.35, z0: 15.32, z1: 15.48 }],
  ['D5', { x0: 10.85, x1: 11.75, z0: 19.52, z1: 19.68 }],
  ['D6', { x0: 15.45, x1: 16.35, z0: 19.52, z1: 19.68 }],
  ['D7', { x0: 24.52, x1: 24.68, z0: 22.6, z1: 24.2 }],
  ['D10', { x0: 27.0, x1: 27.16, z0: 20.6, z1: 21.4 }],
  ['D11', { x0: 16.67, x1: 16.83, z0: 13.9, z1: 14.9 }],
]
for (const [id, gap] of gaps) {
  const shrunk = { x0: gap.x0 + .01, x1: gap.x1 - .01, z0: gap.z0 + .01, z1: gap.z1 - .01 }
  const hit = rbs.find(b => b.n === 'painted_plaster_wall' && b.y - b.h / 2 < 2.0 && b.y + b.h / 2 > .1 && overlap(rect(b), shrunk))
  check(!hit, `${id} gap is blocked by a wall box at ${hit ? `${hit.x},${hit.z}` : ''}`)
}
// D8's doors are closed by design: a barrier must sit on the line.
check(barriers.some(b => Math.abs(b.z - 22.7) < .07 && Math.abs(b.x - 25.75) < .3), 'D8 elevator doors have no collider')

// 3. Status board at the plan coordinates, clear of D6's swing zone.
const board = audit('board')[0]
check(board && board.x === 18.3 && board.z === 19.64, 'status board not at (18.3, 19.64)')
check(Math.abs(board.x - 15.9) > 2.86 / 2 + .45 + .3, 'status board intrudes on D6')

// 4. Elevator clear zones (1.5 m in front of the doors) stay empty.
const zone = { x0: 24.75, x1: 26.75, z0: 22.76, z1: 24.2 }
check(!barriers.some(b => overlap(rect(b), zone)), 'a barrier intrudes on the D8 clear zone')
check(!boxes.some(b => b.h > .04 && b.y - b.h / 2 < .5 && overlap(rect(b), zone)), 'a floor-standing prop intrudes on the D8 clear zone')

// 5. CHECK IN reads from both sides, hung from the slab edge.
const ci = audit('sign').find(s => s.id === 'CHECK IN')
check(ci && ci.faces === 2 && ci.anchor === 'gallery slab edge', 'CHECK IN sign is not double-sided on the slab edge')

// 6. Stair data: dog-leg, 22 risers, tread and landing minimums,
// rails on both sides of both flights.
const stair = audit('stair')[0]
check(stair && stair.flights === 2 && stair.risers === 22, 'stair is not a 22-riser dog-leg')
check(stair.tread >= .28 && stair.landing >= 1.25, 'stair tread or landing under minimum')
check(stair.rails >= 4, 'stair handrails missing a side')

// 7. Desk rule: contents listed, reception and station heights.
for (const d of audit('desk')) check(d.contents >= 4, `desk ${d.id} lists only ${d.contents} contents`)
const rec = audit('desk').find(d => d.id === 'reception')
check(Math.abs(rec.top - 1.05) <= .02 && rec.lowered <= .92, 'reception desk heights off plan')
const sta = audit('desk').find(d => d.id === 'station')
check(Math.abs(sta.top - 1.02) <= .02, 'station counter height off plan')

// 8. Beds: the live and treatment beds touch the north wall
// (placement rule, gap <= 0.05 to the wall face at z 11.125).
const northBeds = audit('bed').filter(b => b.y === 0 && !b.stretcher && b.z < 13)
check(northBeds.length === 3, `expected 3 ground beds against the north wall, got ${northBeds.length}`)
for (const b of northBeds) {
  const gap = (b.z - 1.17) - 11.125
  check(gap >= -.01 && gap <= .05, `bed at x ${b.x} floats ${gap.toFixed(3)} m off the north wall`)
}
check(audit('bed').filter(b => b.stretcher).length === 2, 'triage does not have its two stretchers')
check(audit('bed').length >= 9, 'ward beds missing')

// 9. Exactly two real reflectors in Medical, one per WC.
const mirrors = audit('mirror')
check(mirrors.length === 2 && mirrors.every(m => m.reflector), 'Medical must carry exactly two planar reflectors')

// 10. Shell audit: corner piers both floors, wall runs recorded.
check(audit('pier').reduce((s, p) => s + (p.floors || 1), 0) >= 8, 'corner piers missing on a floor')
const wallLines = audit('wall')
check(wallLines.length >= 4 && wallLines.every(wl => wl.collider), 'a perimeter wall line has no collider')

// 11. D1 entrance lane (walk defect, Dec 22 2026: floating slats
// blocked the entry on device). Static: nothing but the two
// automatic door blocks may cross the lane through the face plane,
// and no barrier or structural wall box may cross it at body height.
const lane = { x0: 19.1, x1: 20.9, z0: 24.3, z1: 25.7 }
check(!barriers.some(b => overlap(rect(b), lane)), 'a barrier crosses the D1 entrance lane')
const laneBlocks = blocks.filter(b => overlap(rect(b), lane))
check(laneBlocks.length === 2 && laneBlocks.every(b => b.automatic), 'a non-automatic block crosses the D1 entrance lane')
const laneWall = [...boxes, ...rbs].find(b => b.n === 'painted_plaster_wall' && b.y - b.h / 2 < 2.0 && b.y + b.h / 2 > .1 && overlap(rect(b), lane))
check(!laneWall, `a wall box crosses the D1 entrance lane at ${laneWall ? `${laneWall.x},${laneWall.z}` : ''}`)
// Dynamic: drive the real interior update closure with a camera
// approaching at sprint speed on a coarse 0.5 s tick cadence (the
// GPU-fence stall case from game.mjs canDraw). The player is
// clamped at the leaf plane while the lane is shut, exactly as the
// colliders clamp him in game. He must be inside within 1.6 s of
// wall-clock; the old fixed-step tick needed ~2.5 s at this cadence.
{
  const cam = { position: new THREE.Vector3(20, 1.7, 29.5) }
  const laneClear = () => blocks.every(b => !overlap(rect(b), { x0: 19.72, x1: 20.28, z0: 24.6, z1: 25.4 }))
  let t = 0, insideAt = null
  update(0, cam)
  for (let step = 1; step <= 12 && insideAt === null; step++) {
    t = step * 500
    update(t, cam)
    cam.position.z -= Math.min(5.4 * .5, cam.position.z - (laneClear() ? 24.2 : 25.42))
    if (cam.position.z < 24.4) insideAt = t / 1000
  }
  check(insideAt !== null && insideAt <= 1.6, `D1 did not admit a sprinting player on a stalled tick cadence (inside at ${insideAt} s)`)
  check(laneClear(), 'D1 leaves did not clear the lane once open')
}

// 12. Wall continuity (walk defect, Dec 22 2026: interior walls did
// not connect). Interior wall segments systematically stopped
// ~0.175 short of the shell faces and left slits at partition
// T-joins. Probe each wall line at 5 cm steps: every probe outside
// a designed door opening must land inside a wall box whose height
// band contains the probe height.
{
  const wallRects = [...boxes, ...rbs].filter(b => b.n === 'painted_plaster_wall')
  const covered = (x, z, y) => wallRects.some(b => b.y - b.h / 2 < y && b.y + b.h / 2 > y &&
    x > b.x - b.w / 2 - .01 && x < b.x + b.w / 2 + .01 && z > b.z - b.d / 2 - .01 && z < b.z + b.d / 2 + .01)
  const inOpen = (v, opens) => opens.some(([a, b]) => v > a && v < b)
  const lineX = (z, y, from, to, opens, label) => {
    for (let x = from; x <= to; x += .05) {
      if (inOpen(x, opens)) continue
      check(covered(x, z, y), `${label}: gap at x ${x.toFixed(2)}`)
    }
  }
  const lineZ = (x, y, from, to, opens, label) => {
    for (let z = from; z <= to; z += .05) {
      if (inOpen(z, opens)) continue
      check(covered(x, z, y), `${label}: gap at z ${z.toFixed(2)}`)
    }
  }
  // Ground lines (probe height 1.77, mid wall).
  lineX(15.4, 1.77, 10.2, 29.8, [[17.7, 18.7], [24.1, 25.1], [26.17, 28.47], [28.45, 29.35]], 'ground z=15.4 wall')
  lineX(15.5, 1.77, 10.2, 16.85, [], 'ground z=15.5 wall')
  lineX(19.6, 1.77, 10.2, 16.85, [[10.85, 11.75], [15.45, 16.35]], 'ground z=19.6 wall')
  lineZ(16.75, 1.77, 11.2, 15.35, [[13.9, 14.9]], 'ground x=16.75 partition (D11)')
  lineZ(21.45, 1.77, 11.2, 15.35, [], 'ground x=21.45 partition')
  lineZ(26.05, 1.77, 11.2, 15.35, [], 'ground x=26.05 partition')
  // Upper lines (probe height FY+1.77 = 5.57).
  lineX(15.4, 5.57, 10.2, 29.8, [[17.3, 18.3], [19.5, 20.48], [23.93, 24.93], [27.48, 28.5]], 'upper z=15.4 wall')
  lineZ(18.75, 5.57, 11.2, 15.35, [], 'upper x=18.75 partition')
  lineZ(22.55, 5.57, 11.2, 15.35, [], 'upper x=22.55 partition')
  lineZ(26.15, 5.57, 11.2, 15.35, [], 'upper x=26.15 partition')
  lineX(15.5, 5.57, 10.2, 13.25, [], 'upper z=15.5 wall')
  lineX(18.3, 5.57, 10.2, 13.25, [[11.3, 12.2]], 'upper z=18.3 wall')
}

// 13. Live-patient board (boot defect, Dec 22 2026: the game failed
// to boot at ~95% on a save with active injuries). The save's injury
// list is an array of operator NAME STRINGS: hub.mjs writes it with
// .map(a => names[a.i]), hub's medical sheet joins it, life.mjs
// .includes() it, and roster.recovery() hands it back as `patients`.
// The status board and bed screens must render those strings. The
// first build above runs with s:1 (no injuries, patients always []),
// which is why the gates never saw this; here the real builder runs
// against a save mid-recovery and the interior update is driven the
// way startWorld's first frame drives it.
{
  const drawn = []
  globalThis.document = {
    createElement: () => ({
      width: 0, height: 0, style: {},
      getContext: () => new Proxy({}, { get: (t, p) => {
        if (p === 'fillText') return (txt) => drawn.push(String(txt))
        if (p === 'createLinearGradient' || p === 'createRadialGradient') return () => ({ addColorStop: () => {} })
        if (p === 'measureText') return () => ({ width: 0 })
        if (p === 'getImageData') return () => ({ data: new Uint8ClampedArray(4) })
        return typeof p === 'string' ? (() => {}) : undefined
      }, set: () => true }),
    }),
    createElementNS: () => ({ style: {} }),
  }
  const boxes2 = [], rbs2 = [], barriers2 = [], blocks2 = []
  const root2 = new THREE.Group()
  const helpers2 = {
    ...helpers,
    s: { sec: 7200, readyAt: 7200 + 1800, injuries: ['Kestrel', 'Doc'] },
    base: root2, blocks: blocks2,
    rb: (m, x, y, z, w, h, d) => { rbs2.push({ n: m.userData.finishName, x, y, z, w, h, d }) },
    B: (m, x, y, z, w, h, d) => { boxes2.push({ n: m.userData.finishName, x, y, z, w, h, d }); const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); root2.add(o); return o },
    barrier: (x, z, w, d) => { barriers2.push({ x, z, w, d }) },
    put: (g, m, x = 0, y = 0, z = 0, p) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); (p || root2).add(o); return o },
  }
  const built = medical(helpers2)
  built.shell()
  const update2 = built.interior(root2)
  const cam2 = { position: new THREE.Vector3(20, 1.7, 22) }
  let bootError = null
  try { update2(0, cam2); update2(500, cam2) } catch (e) { bootError = e }
  check(!bootError, `interior update threw on a save with active injuries: ${bootError && bootError.message}`)
  check(drawn.some(t => t.includes('KESTREL')), 'status board did not list patient KESTREL')
  check(drawn.some(t => t === 'KESTREL'), 'bed screen did not show patient KESTREL')
  check(drawn.some(t => t === 'DOC'), 'bed screen did not show patient DOC')
}

if (failed) { console.error(`medical-test: ${failed} check(s) failed`); process.exit(1) }
console.log('Medical placement audit passed: doors D1-D11 open, board clear of D6, stair and desk rules held, two reflectors, D1 lane proven passable on a stalled tick, wall lines continuous')
