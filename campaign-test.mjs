import assert from 'node:assert/strict'
import {plates,ranges} from './dist/plates.mjs'
import {manifest,voiceId,take} from './dist/recordings.mjs'
import {plant,restFacing} from './dist/footing.mjs'
const rack=plates(),eye={x:55,y:1.66,z:-25.6}
for(const [i,a] of rack.targets.entries()){
 const x=a.x
 rack.update(1750+i*700)
 assert.notEqual(a.x,x)
 const yaw=Math.atan2(a.x-eye.x,ranges[i]),pitch=Math.atan2(a.y-eye.y,ranges[i]/Math.cos(yaw))
 assert.equal(rack.shoot(eye,yaw,pitch),a)
 assert.notEqual(rack.shoot(eye,yaw,pitch),a)
 rack.update(2040+i*700)
 assert(a.angle< -1.5)
 rack.update(3900+i*700)
 assert.equal(a.angle===0,true)
 assert.equal(a.down,null)
}
assert.equal(rack.shoot(eye,Math.PI,0),null)
rack.targets[3].down=1;rack.reset()
assert(rack.targets.every(a=>a.down===null))
console.log('All five moving plates, per-shot lockout, flip, recovery, miss and reset passed')
const o={position:{x:0,z:0},rotation:{y:0},userData:{}}
restFacing(o,[{x:0,z:.57,w:3,d:.1}],1)
assert(Math.abs(o.rotation.y)>1)
o.rotation.y=0
const side={boot:{origin:{x:.16}},leg:{origin:{x:.12},position:{}}}
for(let i=0;i<6;i++){
 o.position.z=.05*i
 const f={forward:.22,lift:0}
 plant(side,f,o,{position:{x:0}},1,i*.05)
 assert(Math.abs(o.position.z+f.forward-.22)<1e-6)
}
console.log('Idle wall rejection and stance contact across six frames passed')
assert.equal(Object.keys(manifest.lines).length,20)
assert.equal(new Set(Object.values(manifest.roster)).size,12)
assert.equal(voiceId('resident',0,'Kestrel'),'kestrel')
manifest.recorded.push('kestrel/0-0')
assert.equal(take('kestrel','0-0'),'voices/kestrel/0-0.mp3')
assert.equal(take('pike','0-0'),null)
console.log('20 lines, 12 named voices, local file routing and missing-take silence passed')
