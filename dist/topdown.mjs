// Top-down tactical renderer prototype for layout datasets (layout.mjs).
//
// PROTOTYPE: not wired into the game entry point. It draws one floor of
// a layout dataset as a Door Kickers-style overhead plan on any
// CanvasRenderingContext2D-shaped object, so a test harness page or a
// node test with a stub context can exercise it. Rendering only: no
// input handling. Controls priority per the research doc s.7 is
// touchscreen-native in this view, controller secondary; that work
// belongs to the planning UI, not this module.
//
// The BLACKLINE fog rule (research s.1): unseen areas are BLACK, never
// blue, and furniture/obstacles stay VISIBLE through the black, dimmed.
// Three tiers per room:
//   live  (in a sight cone now)  - full detail
//   seen  (observed before)      - memory dim; people are never drawn
//                                  from memory (people are not part of
//                                  the layout dataset at all)
//   unseen                       - black overlay, furniture dimmed on top
//
// view = {floor, width, height, scale, seen:Set<string>, live:Set<string>}
// scale is pixels per metre; omit it to auto-fit the floor.
// Returns the world->screen transform used.

export function layoutBounds(layout, floor = 0) {
 const ids = new Set(layout.floors[floor]?.rooms || [])
 let minX = 1e9, minZ = 1e9, maxX = -1e9, maxZ = -1e9
 for (const r of layout.rooms) {
  if (!ids.has(r.id)) continue
  minX = Math.min(minX, r.rect[0] - r.rect[2] / 2)
  maxX = Math.max(maxX, r.rect[0] + r.rect[2] / 2)
  minZ = Math.min(minZ, r.rect[1] - r.rect[3] / 2)
  maxZ = Math.max(maxZ, r.rect[1] + r.rect[3] / 2)
 }
 return {minX, minZ, maxX, maxZ, w: maxX - minX, h: maxZ - minZ}
}

export function renderTopDown(ctx, layout, view = {}) {
 const floor = view.floor || 0
 const ids = new Set(layout.floors[floor]?.rooms || [])
 const rooms = layout.rooms.filter(r => ids.has(r.id))
 const seen = view.seen || new Set(), live = view.live || new Set()
 const b = layoutBounds(layout, floor)
 const W = view.width || 932, H = view.height || 430
 const scale = view.scale || Math.min((W - 32) / b.w, (H - 32) / b.h)
 const ox = (W - b.w * scale) / 2, oy = (H - b.h * scale) / 2
 const X = x => ox + (x - b.minX) * scale
 const Y = z => oy + (z - b.minZ) * scale
 const tier = r => live.has(r.id) ? 2 : seen.has(r.id) ? 1 : 0
 const byId = new Map(layout.rooms.map(r => [r.id, r]))

 // Background: the black of unobserved space.
 ctx.fillStyle = '#000'
 ctx.fillRect(0, 0, W, H)

 const drawFurniture = (room, style, alpha) => {
  ctx.save()
  ctx.globalAlpha = alpha
  ctx.fillStyle = style
  for (const f of layout.furniture) {
   if (f.room !== room.id) continue
   ctx.fillRect(X(f.at[0] - f.size[0] / 2), Y(f.at[1] - f.size[1] / 2),
    Math.max(1, f.size[0] * scale), Math.max(1, f.size[1] * scale))
  }
  ctx.restore()
 }

 for (const r of rooms) {
  const x = X(r.rect[0] - r.rect[2] / 2), y = Y(r.rect[1] - r.rect[3] / 2)
  const w = r.rect[2] * scale, h = r.rect[3] * scale, t = tier(r)
  // Plan surface and wall outline (research s.2: flat silhouettes, no
  // dynamic shadows; the top-down view carries information, not finish).
  ctx.fillStyle = t === 2 ? '#2c3436' : '#232a2c'
  ctx.fillRect(x, y, w, h)
  ctx.strokeStyle = '#aebdb9'
  ctx.lineWidth = Math.max(1, .18 * scale)
  ctx.strokeRect(x, y, w, h)
  if (t === 2) drawFurniture(r, '#8d9b96', 1)
  else if (t === 1) {
   ctx.fillStyle = 'rgba(0,0,0,.45)'
   ctx.fillRect(x, y, w, h)
   drawFurniture(r, '#77837f', .8)
  } else {
   // BLACKLINE: the unseen overlay is black, and the furniture and
   // obstacles underneath it stay visible, dimmed.
   ctx.fillStyle = 'rgba(0,0,0,.88)'
   ctx.fillRect(x, y, w, h)
   drawFurniture(r, '#5c6863', .5)
  }
  if (scale >= 4) {
   ctx.fillStyle = t === 0 ? '#4c5853' : '#c9d4cf'
   ctx.font = `${Math.max(9, Math.min(15, scale * 1.4))}px sans-serif`
   ctx.textAlign = 'center'
   ctx.fillText(r.name, X(r.rect[0]), Y(r.rect[1]) + 4)
  }
 }

 // Doors: a light tick across the wall line; locked doors read amber.
 for (const d of layout.doors) {
  const a = byId.get(d.between[0])
  if (!a || !ids.has(a.id)) continue
  const t = tier(a)
  ctx.fillStyle = d.locked ? '#e8a33d' : t === 0 ? '#3d4742' : '#d8e2dc'
  const horiz = d.wall === 'N' || d.wall === 'S'
  const wpx = Math.max(2, d.width * scale), tpx = Math.max(2, .3 * scale)
  ctx.fillRect(X(d.at[0]) - (horiz ? wpx / 2 : tpx / 2),
   Y(d.at[1]) - (horiz ? tpx / 2 : wpx / 2),
   horiz ? wpx : tpx, horiz ? tpx : wpx)
 }

 // Objective and extraction markers, shown once their room is at
 // least remembered (the intel layer is a separate, later concern).
 const {objective, extraction} = layout.spawns
 if (objective && byId.get(objective.room) && tier(byId.get(objective.room)) > 0) {
  const [x, z] = objective.at, s = Math.max(4, scale * .8)
  ctx.fillStyle = '#57d977'
  ctx.beginPath()
  ctx.moveTo(X(x), Y(z) - s)
  ctx.lineTo(X(x) + s, Y(z))
  ctx.lineTo(X(x), Y(z) + s)
  ctx.lineTo(X(x) - s, Y(z))
  ctx.closePath()
  ctx.fill()
 }
 if (extraction) {
  const host = layout.rooms.find(r => ids.has(r.id) &&
   extraction[0] >= r.rect[0] - r.rect[2] / 2 && extraction[0] <= r.rect[0] + r.rect[2] / 2 &&
   extraction[1] >= r.rect[1] - r.rect[3] / 2 && extraction[1] <= r.rect[1] + r.rect[3] / 2)
  if (host && tier(host) > 0) {
   ctx.strokeStyle = '#e8c33d'
   ctx.lineWidth = 2
   ctx.strokeRect(X(extraction[0]) - 6, Y(extraction[1]) - 6, 12, 12)
  }
 }

 return {scale, ox, oy, minX: b.minX, minZ: b.minZ}
}
