import {placed,retryLoad} from './loading.mjs'
import * as T from './three.module.min.js'
import {GLTFLoader} from './gltf.js'
const loader=new GLTFLoader(), library=new Map()
// Every placed fixture, for the instancing pass once the base has loaded.
export const fixtures=[]

// Fit entire scenes in metres, using their lower centre as the placement anchor.
export function fixture(room,id,x,y,z,width,yaw=0){
 if(!library.has(id))library.set(id,retryLoad(loader,'naval/props/'+id+'.glb').then(({scene})=>{
  const bounds=new T.Box3().setFromObject(scene),span=bounds.getSize(new T.Vector3())
  if(!span.x)throw Error('Empty scene '+id)
  const mid=bounds.getCenter(new T.Vector3())
  scene.position.sub(new T.Vector3(mid.x,bounds.min.y,mid.z))
  scene.traverse(o=>{if(o.isMesh)o.receiveShadow=true})
  const anchor=new T.Group()
  anchor.add(scene)
  return {anchor,span}
 }))
 return placed(library.get(id).then(({anchor,span})=>{
  const model=anchor.clone()
  model.scale.setScalar(width/span.x)
  model.position.set(x,y,z)
  model.rotation.y=yaw
  room.add(model);fixtures.push(model)
 }).catch(error=>{library.delete(id);console.error('Fixture skipped:',id,error.message||error)}))
}
