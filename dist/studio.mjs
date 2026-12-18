import * as T from './three.module.min.js'
import {member} from './crew.mjs'
import {appearance} from './outfit.mjs'

export function studio(r,s){
 const stage=new T.Scene(),cam=new T.PerspectiveCamera(32,1,.05,10)
 stage.background=new T.Color(0x1b2930)
 stage.add(new T.HemisphereLight(0xcbe4ff,0xb99879,1.65))
 function light(x,y,z,intensity,color){
  const l=new T.DirectionalLight(color,intensity)
  l.position.set(x,y,z)
  stage.add(l)
 }
 light(3,5,4,3.3,0xffe1b9)
 light(-3,3,-2,4.8,0xb1dfff)
 light(-3,0,2,1.2,0xe2edfc)
 let subject,angle=-.28,slot=-1,drag,last=0
 function open(id,i,area){
  if(subject){subject.release();stage.remove(subject)}
  if(i!==slot)angle=-.28
  subject=member(stage,id,0,0,angle,appearance(s,i));slot=i
  area.onpointerdown=e=>{area.setPointerCapture(e.pointerId);drag=e.clientX}
  area.onpointermove=e=>{if(drag==null)return;angle+=(e.clientX-drag)*.015;drag=e.clientX}
  area.onlostpointercapture=()=>drag=null
 }
 function draw(t,dt,area,axis){
  if(!subject||!area)return
  angle+=axis*dt*2.6
  if(t-last<33)return
  last=t
  const box=area.getBoundingClientRect()
  cam.position.set(0,1.41,2.54);cam.lookAt(0,1.25,0)
  cam.setViewOffset(innerWidth,innerHeight,innerWidth*.5-box.x-box.width*.5,0,innerWidth,innerHeight)
  subject.rotation.y=angle
  subject.animate(t,dt,cam)
  r.render(stage,cam)
 }
 return {open,draw}
}
