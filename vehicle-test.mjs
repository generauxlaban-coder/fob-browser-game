import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'

function model(id){
 const bin=readFileSync(new URL('./dist/field/'+id+'.glb',import.meta.url))
 const end=20+bin.readUInt32LE(12)
 const gltf=JSON.parse(bin.subarray(20,end))
 function positions(primitive){
  const acc=gltf.accessors[primitive.attributes.POSITION]
  const view=gltf.bufferViews[acc.bufferView]
  const data=new Float32Array(bin.buffer,bin.byteOffset+end+8+(view.byteOffset||0)+(acc.byteOffset||0),3*acc.count)
  return Array.from({length:acc.count},(_,i)=>data.subarray(3*i,3*i+3))
 }
 return gltf.meshes[0].primitives.map(p=>({name:gltf.materials[p.material]?.name,v:positions(p)}))
}
const near=(x,y,epsilon=.003)=>assert(Math.abs(x-y)<epsilon,x+' versus '+y)
const truck=model('pickup')
assert.equal(truck.length,5)
const all=truck.flatMap(p=>p.v)
assert(all.every(v=>v.every(Number.isFinite)))
function extent(points,axis){
 const v=points.map(p=>p[axis])
 return [Math.min(...v),Math.max(...v)]
}
const [rear,front]=extent(all,2)
near(front-rear,230*.0254)
const rubber=truck.find(p=>p.name==='Rubber').v
for(const side of [-1,1])for(const axle of [-1,1]){
 const wheel=rubber.filter(([x,,z])=>x*side>0&&z*axle>0)
 const [lo,hi]=extent(wheel,2)
 near((lo+hi)/2,axle*143.5*.0254/2)
 near(hi-lo,35*.0254,.006)
 near(extent(wheel,1)[0],0)
 const [l,r]=extent(wheel,0)
 near(r-l,13.5*.0254,.009)
}
console.log('Silverado five primitives, dimensions, wheel centres and four contact patches passed')

import {footprint,helicopter} from './dist/vehicle-bounds.mjs'
function occupied(rects,x,z){
 return rects.some(([u,v,w,d])=>Math.abs(x-u)<=w/2 && Math.abs(z-v)<=d/2)
}
const blocks=[]
footprint(blocks,{position:{x:3,z:4},rotation:{y:Math.PI/2}},helicopter)
for(const [i,[x,z]] of helicopter.entries()){
 near(blocks[i].x,3+z)
 near(blocks[i].z,4-x)
}
for(const x of [-1.48,1.48])assert(occupied(helicopter,x,1.39))
assert(occupied(helicopter,0,-7.65))
assert(!occupied(helicopter,0,-9))
assert(!occupied(helicopter,3,0))
console.log('Helicopter gear, overhead clearance and rotated centres passed')

function audit(name,size,boxes){
 const vertices=model(name)[0].v
 const scale=size.map((n,i)=>{
  let lo=Infinity,hi=-Infinity
  for(const v of vertices){lo=Math.min(lo,v[i]);hi=Math.max(hi,v[i])}
  return n/(hi-lo)
 })
 const misses=vertices.filter(([x,y,z])=>y*scale[1]<1.8&&!occupied(boxes,x*scale[0],z*scale[2]))
 if(misses.length)console.log([...new Set(misses.map(v=>[...v].map((x,i)=>(x*scale[i]).toFixed(2)).join(",")))].slice(0,18))
 assert.equal(misses.length,0,name+' outside bounds '+JSON.stringify(misses.slice(0,1)))
 console.log(name,'walk-height vertices covered')
}
import {ltvBounds} from './dist/vehicle-bounds.mjs'
audit('carrier',[2.62,2.54,5.17],ltvBounds)

import {liftBounds} from './dist/vehicle-bounds.mjs'
audit('lift',[1.64,2.73,3.94],liftBounds)
assert(!occupied(liftBounds,.7,1.5))
assert(occupied(liftBounds,-.36,1.5))

import {cargoBounds} from './dist/vehicle-bounds.mjs'
audit('cargo',[34.1,11.74,30.65],cargoBounds)
for(let z=-15;z< -3.8;z+=.05)assert(!occupied(cargoBounds,0,z))
for(const x of [-3.12,3.12])assert(occupied(cargoBounds,x,1.7))
assert(occupied(cargoBounds,0,12.25))
assert(!occupied(cargoBounds,5,1))
console.log('Tail and outboard wing clear, main and nose gear solid')

import {generatorBounds,towerBounds} from './dist/vehicle-bounds.mjs'
audit('genny',[1.28,1.43,2.03],generatorBounds)
for(const [w,h,d] of [[1.41,4.56,2.37],[1.38,4.51,2.33]]){
 audit('light',[w,h,d],towerBounds(w,d))
 assert(!occupied(towerBounds(w,d),.44,1))
}
assert(!occupied(generatorBounds,.46,.78))
assert(occupied(generatorBounds,0,.93))

import {pickupBounds} from './dist/vehicle-bounds.mjs'
for(const [x,y,z] of all)if(y<1.8)assert(occupied(pickupBounds,x,z),[x,y,z].join(','))
assert(!occupied(pickupBounds,1.21,-2.6))
console.log('Silverado projection and corner clearance passed')

// Exercise the actual placement callback with an exhausted pickup load.
// Network retries are upstream. Its terminal rejection must reach placed().
const source=readFileSync(new URL('./dist/airfield.mjs',import.meta.url),'utf8')
const placement=source.slice(source.indexOf(' function place('),source.indexOf(' // Body, fittings'))
const vehicle={position:{x:25,z:-4},rotation:{},userData:{pickupPending:true}}
let task
const failure=new Error('test exhausted retries')
const place=Function('asset','placed','contact','footprint','blocks','pickupBounds','truck',
 placement+';return place')(()=>Promise.reject(failure),p=>{task=p},()=>{},footprint,[],pickupBounds,vehicle)
place('pickup',25,-4,2.03,2.134,5.842,0,2.39,5.842,vehicle)
await assert.rejects(task,failure)
assert.equal(vehicle.visible,false)
assert.equal(vehicle.userData.pickupPending,false)
console.log('Exhausted pickup placement reaches the gate with the whole vehicle hidden')

import {aviation} from './dist/vehicles.mjs'
import {RoundedBoxGeometry} from './dist/round.js'
import * as T from './dist/three.module.min.js'

// Build the real airframe without a DOM, skipping non-solid markings.
const station=readFileSync(new URL('./dist/station.mjs',import.meta.url),'utf8')
const geometry=station.slice(station.indexOf('function put('),station.indexOf('function decal('))
const tools=Function('T','RoundedBoxGeometry','let parent,block,brick;'+geometry+
 ';return {put,B,rod,wire,setParent:p=>{parent=p}}')(T,RoundedBoxGeometry)
const base=new T.Group(),mat=()=>new T.MeshStandardMaterial()
const group=(x,y,z,p)=>{const o=new T.Group();p.add(o);o.position.set(x,y,z);return o}
aviation({...tools,base,group,mat,blocks:[],decal:()=>{},
 ...Object.fromEntries('cool hot ruby glass dark steel white yellow red'.split(' ').map(k=>[k,mat()]))})
const aircraft=base.children[0]
base.updateMatrixWorld(true)
const inverse=aircraft.matrixWorld.clone().invert(),v=new T.Vector3()
const miss={}
aircraft.traverse(mesh=>{
 if(!mesh.isMesh)return
 const a=mesh.geometry.attributes.position
 for(let i=0;i<a.count;i++){
  v.fromBufferAttribute(a,i).applyMatrix4(mesh.matrixWorld).applyMatrix4(inverse)
  if(v.y>=1.796||occupied(helicopter,v.x,v.z))continue
  const z=Math.floor(v.z*10)/10
  miss[z]=Math.max(miss[z]||0,Math.ceil(Math.abs(v.x)*1000)/1000)
 }
})
assert.deepEqual(miss,{})
console.log('Assembled helicopter projections covered')
