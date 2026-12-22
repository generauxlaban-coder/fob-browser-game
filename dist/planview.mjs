// Top-down planning renderer: the actual built 3D mission site seen
// from above, with the BLACKLINE three-tier visibility treatment over
// it (Dec 21 Door Kickers spec + three-levels addendum):
//   in view now      - full colour, brightest
//   previously seen  - desaturated grey, lighter than never-seen
//   never seen       - near-black monochrome, layout still readable
//
// The site renders once with an orthographic camera into a target;
// a fullscreen shader composites that image against a visibility mask
// painted on 2D canvases. The memory canvas accumulates what has been
// seen (whole rooms for dataset missions, swept polygons elsewhere);
// the live layer is per-operator vision polygons raycast against the
// mission's real wall boxes, so cones stop at walls and spill through
// door gaps exactly like sight does. People are gated by the caller's
// observed test: unobserved figures are hidden for the pass only.
//
// Pure helpers (visionPolygon, pointInPolygon, fitView) are exported
// for the node test harness; PlanView needs a real renderer.

// Nearest hit distance from (px,pz) along (dx,dz) against axis-aligned
// boxes {x,z,w,d} (centre + size), or Infinity. Slab test.
export function rayHit(px, pz, dx, dz, occluders) {
 let best = Infinity
 for (const o of occluders) {
  const minX = o.x - o.w / 2, maxX = o.x + o.w / 2
  const minZ = o.z - o.d / 2, maxZ = o.z + o.d / 2
  let t0 = 0, t1 = Infinity
  if (Math.abs(dx) < 1e-9) { if (px < minX || px > maxX) continue }
  else {
   let ta = (minX - px) / dx, tb = (maxX - px) / dx
   if (ta > tb) { const t = ta; ta = tb; tb = t }
   t0 = Math.max(t0, ta); t1 = Math.min(t1, tb)
  }
  if (Math.abs(dz) < 1e-9) { if (pz < minZ || pz > maxZ) continue }
  else {
   let ta = (minZ - pz) / dz, tb = (maxZ - pz) / dz
   if (ta > tb) { const t = ta; ta = tb; tb = t }
   t0 = Math.max(t0, ta); t1 = Math.min(t1, tb)
  }
  if (t1 >= t0 && t1 > 0) best = Math.min(best, Math.max(t0, 0))
 }
 return best
}

// Vision polygon for one operator at (px,pz) facing (dirX,dirZ):
// a cone of halfAngle radians out to radius metres, plus an all-round
// disc of `disc` metres at the operator's feet (you can always see
// your immediate surroundings). Angles follow the game yaw convention:
// direction (sin t, -cos t). Returns [[x,z],...] in world metres.
export function visionPolygon(px, pz, dirX, dirZ, radius = 11, halfAngle = 1.134, occluders = [], disc = 1.15, stepDeg = 2) {
 const facing = Math.atan2(dirX, -dirZ)
 const pts = []
 const steps = Math.max(24, Math.round(360 / stepDeg))
 for (let i = 0; i < steps; i++) {
  const t = i / steps * Math.PI * 2
  let rel = Math.atan2(Math.sin(t - facing), Math.cos(t - facing))
  const reach = Math.abs(rel) <= halfAngle ? radius : disc
  const dx = Math.sin(t), dz = -Math.cos(t)
  const hit = rayHit(px, pz, dx, dz, occluders)
  const len = Math.min(reach, hit)
  pts.push([px + dx * len, pz + dz * len])
 }
 return pts
}

export function pointInPolygon(x, z, poly) {
 let inside = false
 for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
  const [xi, zi] = poly[i], [xj, zj] = poly[j]
  if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) inside = !inside
 }
 return inside
}

// Fit world bounds into a CSS-pixel viewport with padding, returning
// the same transform shape the old 2D plan renderer produced
// ({scale, ox, oy, minX, minZ}) plus the ortho camera framing.
export function fitView(bounds, w, h, pad = {l: 18, r: 18, t: 56, b: 60}) {
 const bw = Math.max(1, bounds.maxX - bounds.minX), bh = Math.max(1, bounds.maxZ - bounds.minZ)
 const scale = Math.min((w - pad.l - pad.r) / bw, (h - pad.t - pad.b) / bh)
 const ox = pad.l + (w - pad.l - pad.r - bw * scale) / 2
 const oy = pad.t + (h - pad.t - pad.b - bh * scale) / 2
 return {
  scale, ox, oy, minX: bounds.minX, minZ: bounds.minZ,
  cx: bounds.minX + (w / 2 - ox) / scale, cz: bounds.minZ + (h / 2 - oy) / scale,
  halfW: w / 2 / scale, halfH: h / 2 / scale
 }
}

const VERT = `
varying vec2 vUv;
void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }
`

// Tier bands ride on the mask value: 0 = never seen, ~.41 = memory
// grey (105/255 as painted), 1 = live. Smoothsteps keep cone edges
// soft instead of stepped.
const FRAG = `
varying vec2 vUv;
uniform sampler2D tColor;
uniform sampler2D tMask;
void main(){
 vec3 c = texture2D(tColor, vUv).rgb;
 float m = texture2D(tMask, vUv).r;
 float lum = dot(c, vec3(.299, .587, .114));
 vec3 never = vec3(lum) * .13;
 vec3 seen = mix(vec3(lum), c, .18) * .52;
 vec3 live = c * 1.05;
 vec3 col = mix(never, seen, smoothstep(.04, .40, m));
 col = mix(col, live, smoothstep(.58, .96, m));
 gl_FragColor = vec4(col, 1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}
`

export class PlanView {
 constructor(T, renderer, scene) {
  this.T = T
  this.r = renderer
  this.scene = scene
  this.cam = new T.OrthographicCamera(-1, 1, 1, -1, 1, 90)
  this.cam.up.set(0, 0, -1)
  this.rt = null
  this.maskCanvas = document.createElement('canvas')
  this.memoryCanvas = document.createElement('canvas')
  this.maskTex = new T.CanvasTexture(this.maskCanvas)
  this.quadScene = new T.Scene()
  this.quadCam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  const mat = new T.ShaderMaterial({
   uniforms: {tColor: {value: null}, tMask: {value: this.maskTex}},
   vertexShader: VERT, fragmentShader: FRAG, depthTest: false, depthWrite: false
  })
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2), mat)
  quad.frustumCulled = false
  this.quadScene.add(quad)
  this.bg = new T.Color(0x040506)
  this.cssW = 0; this.cssH = 0
 }

 // cssW/cssH: layout size of the plan surface; bufW/bufH: drawing
 // buffer pixels for the colour target. Mask canvases run at half
 // CSS resolution: the mask is soft by design.
 ensureSize(cssW, cssH, bufW, bufH) {
  if (cssW === this.cssW && cssH === this.cssH && this.rt &&
   this.rt.width === bufW && this.rt.height === bufH) return
  this.cssW = cssW; this.cssH = cssH
  if (!this.rt) {
   this.rt = new this.T.WebGLRenderTarget(bufW, bufH, {type: this.T.HalfFloatType, samples: 4})
  } else this.rt.setSize(bufW, bufH)
  this.quadScene.children[0].material.uniforms.tColor.value = this.rt.texture
  const mw = Math.max(2, Math.round(cssW / 2)), mh = Math.max(2, Math.round(cssH / 2))
  for (const c of [this.maskCanvas, this.memoryCanvas]) { c.width = mw; c.height = mh }
  this.reset()
 }

 reset() {
  const c = this.memoryCanvas.getContext('2d')
  c.fillStyle = '#000'
  c.fillRect(0, 0, this.memoryCanvas.width, this.memoryCanvas.height)
 }

 // view: fitView result. polys: live vision polygons (world [x,z]
 // points). memoryRects: world rects {minX,minZ,maxX,maxZ} to commit
 // to memory this frame (rooms just seen). hidden: objects to hide
 // for the pass (unobserved figures, sky dome handled internally).
 render(view, {polys = [], memoryRects = [], hidden = []} = {}) {
  const T = this.T, r = this.r, scene = this.scene
  const mw = this.maskCanvas.width, mh = this.maskCanvas.height
  const MX = x => (view.ox + (x - view.minX) * view.scale) / this.cssW * mw
  const MY = z => (view.oy + (z - view.minZ) * view.scale) / this.cssH * mh
  const path = (ctx, poly) => {
   ctx.beginPath()
   poly.forEach(([x, z], i) => i ? ctx.lineTo(MX(x), MY(z)) : ctx.moveTo(MX(x), MY(z)))
   ctx.closePath()
  }
  // Commit memory: rooms seen whole, plus the swept live polygons.
  const mem = this.memoryCanvas.getContext('2d')
  mem.fillStyle = 'rgb(105,105,105)'
  for (const b of memoryRects)
   mem.fillRect(MX(b.minX), MY(b.minZ), (b.maxX - b.minX) * view.scale / this.cssW * mw, (b.maxZ - b.minZ) * view.scale / this.cssH * mh)
  for (const p of polys) { path(mem, p); mem.fill() }
  // Frame mask: memory first, then the live polygons in white with a
  // wide soft stroke so cone edges feather instead of stepping.
  const ctx = this.maskCanvas.getContext('2d')
  ctx.fillStyle = '#000'
  ctx.fillRect(0, 0, mw, mh)
  ctx.drawImage(this.memoryCanvas, 0, 0)
  ctx.fillStyle = '#fff'
  ctx.strokeStyle = 'rgba(255,255,255,.45)'
  ctx.lineWidth = Math.max(2, view.scale * .35 / this.cssW * mw)
  ctx.lineJoin = 'round'
  for (const p of polys) { path(ctx, p); ctx.fill(); ctx.stroke() }
  this.maskTex.needsUpdate = true
  // Mask out anything that is not the mission site or a light: the
  // sky dome is a direct scene child and would fill the background.
  const saved = []
  for (const o of scene.children) {
   if (o.isMesh && !o.isLight) { saved.push([o, o.visible]); o.visible = false }
  }
  for (const o of hidden) { saved.push([o, o.visible]); o.visible = false }
  const bg = scene.background, fog = scene.fog
  scene.background = this.bg
  scene.fog = null
  const cam = this.cam
  cam.left = -view.halfW; cam.right = view.halfW
  cam.top = view.halfH; cam.bottom = -view.halfH
  cam.position.set(view.cx, 40, view.cz)
  cam.lookAt(view.cx, 0, view.cz)
  cam.updateProjectionMatrix()
  try {
   r.setRenderTarget(this.rt)
   r.render(scene, cam)
   r.setRenderTarget(null)
   r.render(this.quadScene, this.quadCam)
  } finally {
   scene.background = bg
   scene.fog = fog
   for (const [o, v] of saved) o.visible = v
  }
 }
}
