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
