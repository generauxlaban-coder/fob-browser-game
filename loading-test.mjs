// Exercise delayed, nested and failed loads without a browser or real assets.
import assert from 'node:assert/strict'
import {DefaultLoadingManager as manager} from './dist/three.module.min.js'
import {placed,loaded} from './dist/loading.mjs'

const tick=()=>new Promise(resolve=>setImmediate(resolve))
let reveal=false,finish
manager.itemStart('vehicle')
placed(new Promise(resolve=>{finish=resolve}).then(()=>{
 manager.itemStart('paint')
 placed(tick().then(()=>manager.itemEnd('paint')))
}))
const gate=loaded().then(()=>{reveal=true})
manager.itemEnd('vehicle')
await tick()
assert.equal(reveal,false)
finish()
await Promise.resolve()
assert.equal(reveal,false)
await gate
assert.equal(reveal,true)
console.log('Reveal waited for placement and its dependent texture')

// Isolate each case as a new page would.
const retry=await import('./dist/loading.mjs?retry')
manager.itemStart('field/pickup.glb')
manager.itemError('field/pickup.glb')
manager.itemEnd('field/pickup.glb')
retry.placed(Promise.reject(new Error('pickup retries failed')))
await assert.rejects(retry.loaded(),/pickup retries failed/)
const stall=await import('./dist/loading.mjs?stall')
manager.itemStart('never-ends')
await assert.rejects(stall.loaded(60),/Load stalled; still pending: never-ends/)
manager.itemEnd('never-ends')
console.log('stalled item rejected with its name')

const failure=await import('./dist/loading.mjs?failure')
manager.itemStart('wall')
manager.itemError('wall')
manager.itemEnd('wall')
await assert.rejects(failure.loaded(),/Asset failed: wall/)
console.log('Failed placements and textures kept the gate closed')

// Boot overlay geometry (device defect, Dec 22 2026: the boot screen
// and game frame sat low on iPhone Safari, bottom cut off). The
// full-screen fixed layers were anchored with inset:0 and sized with
// height:100%/100dvh, which resolve against the LAYOUT viewport;
// iOS Safari's layout viewport is taller than and offset from the
// visible screen under browser chrome, so grid-centered boot content
// landed below the visible center. The canvas already sized from
// window.visualViewport (game.mjs resize); the DOM layers must take
// the same box: index.html publishes --vvl/--vvt/--vvw/--vvh from
// visualViewport (offsets included) and every full-screen layer
// anchors and sizes from those variables, with 100dvh as the
// no-visualViewport fallback.
const {readFileSync}=await import('node:fs')
const html=readFileSync(new URL('./dist/index.html',import.meta.url),'utf8')
const opsCss=readFileSync(new URL('./dist/ops.css',import.meta.url),'utf8')
assert.match(html,/visualViewport[\s\S]*?--vvt/,'index.html must publish visualViewport geometry as CSS variables')
const layerRule=html.match(/#view,#map,#shade,#turn\{[^}]*\}/)[0]
assert.match(layerRule,/top:var\(--vvt/,'fixed frame layers must anchor to the visual viewport top')
assert.match(layerRule,/height:var\(--vvh/,'fixed frame layers must take the visual viewport height')
assert.doesNotMatch(layerRule,/inset:0/,'fixed frame layers must not anchor to the layout viewport')
const panelRule=html.match(/#panel\{[^}]*\}/)[0]
assert.match(panelRule,/height:var\(--vvh/,'#panel must take the visual viewport height')
const bootRule=opsCss.match(/#boot\{[^}]*\}/)[0]
assert.match(bootRule,/top:var\(--vvt/,'#boot must anchor to the visual viewport top')
assert.match(bootRule,/height:var\(--vvh/,'#boot must take the visual viewport height')
assert.doesNotMatch(bootRule,/inset:0/,'#boot must not anchor to the layout viewport')
console.log('Boot and frame layers track the visual viewport')
