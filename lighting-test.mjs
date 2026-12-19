// Run with node lighting-test.mjs. No renderer or saved player state required.
import assert from 'node:assert/strict'
import {PointLight,Color,Vector3} from './dist/three.module.min.js'
import {lightLimits} from './dist/light-limits.mjs'

const limits=lightLimits(),lamp=new PointLight(0xfff1dd,51,16,1.15)
lamp.position.set(-42,3.45,19)
const targets=[
 [182,-8.7,6.11,-30.12,21,1.56,new Color(0xfff1dd)],
 [15,55,2.91,-25.68,6,1.15,new Color(0xe4f1ff)],
 [51,-42,3.45,19,16,1.15,new Color(0xfff1dd)]
]
let now=0
limits.begin(now)
for(const [power,x,y,z,range,decay,color] of targets){
 const destination=new Vector3(x,y,z)
 for(let i=0;i<400;i++){
  const ms=[0,8,16,33,50,2500][i%6],dt=Math.min(ms,50)/1000
  const prev=lamp.clone()
  limits.begin(now+=ms)
  limits.point(lamp,power,60,x,y,z,range,decay,color)
  const check=(delta,rate)=>assert(Math.abs(delta)<=rate*dt+1e-10)
  check(lamp.intensity-prev.intensity,60)
  check(lamp.distance-prev.distance,60)
  check(lamp.decay-prev.decay,4)
  check(lamp.position.distanceTo(prev.position),300)
  check(Math.hypot(...lamp.color.toArray().map((v,j)=>v-prev.color.toArray()[j])),4)
  if(!lamp.position.equals(prev.position)||!lamp.color.equals(prev.color)||
     lamp.distance!==prev.distance||lamp.decay!==prev.decay){
   assert.equal(prev.intensity,0)
   assert.equal(lamp.intensity,0)
  }
  if(!limits.pending)break
 }
 assert(!limits.pending)
 assert(lamp.position.equals(destination)&&lamp.color.equals(color))
 assert.equal(lamp.intensity,power)
}
console.log('Shared light handoffs stayed dark and within rate limits across repeated timestamps, stalls and teleports')

const flare={visible:false,material:{opacity:0}}
for(const active of [true,false,true,false]){
 for(let i=0;i<40;i++){
  const {visible,material:{opacity}}=flare
  const ms=i%2?2500:16
  limits.begin(now+=ms)
  limits.sprite(flare,active,.71)
  if(visible!==flare.visible){
   assert.equal(opacity,0)
   assert.equal(flare.material.opacity,0)
  }
  assert(Math.abs(flare.material.opacity-opacity)<=5*Math.min(ms/1000,.05)+1e-10)
  if(!limits.pending)break
 }
 assert.equal(flare.visible,active)
 assert.equal(flare.material.opacity,active?.71:0)
}
console.log('Flare visibility changed only at zero opacity')
