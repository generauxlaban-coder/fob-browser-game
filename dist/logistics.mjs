import {serviceFloor} from './wear.mjs'
import {fixture} from './fixtures.mjs'
import {nudge} from './placement.mjs'

// Shared operational status. Simulated time advances through the existing hub.
export function freightStatus(s){
 const day=Math.floor(s.sec/86400)+1
 return {day,received:s.freightDay===day,serviced:s.service===day}
}
export function motorPool({T,s,B,rb,rod,mark,mat,steel,dark,blue,hot,cool,deck,clad,roof,yellow,white,put,barrier,prop}){
 const glass=new T.MeshStandardMaterial({transparent:true,opacity:.28,depthWrite:false,color:0x81b3c4,metalness:.5,roughness:.12})
 const pale=mat('smooth_concrete_floor',0xe8e8df)
 pale.color.multiplyScalar(1.61)
 // Exterior plinth course (FOB exteriors pass): darker cast band
 // under the side walls and the face piers; the vehicle throat
 // between the piers stays at grade. The rear already carries its
 // blue base band.
 const plinth=mat('smooth_concrete_floor',0x8e8a7d,.85)
 const zinc=mat('@painted_metal_shutter',0x8e9ca1,.54,.36)
 function shell(){
  rb(clad,-42,2.73,13,19,5.46,.29)
  B(blue,-42,.65,12.8,19,1.29,.19)
  for(const j of [-1,1]){
   const x=-42+j*9.5
   B(plinth,x,.21,19,.36,.42,12.1)
   B(plinth,-42+j*6.95,.21,25,5.1,.42,.36)
   rb(pale,x,1.53,19,.28,3.06,12)
   B(glass,x,3.74,19,.018,1.36,12).castShadow=false
   B(clad,x,4.94,19,.28,1.06,12)
   for(let i=0;i<=6;i++)B(steel,x,3.72,13+i*2,.14,1.42,.069)
   for(const h of [3.06,4.42])B(dark,x,h,19,.37,.085,12)
   const a=-42+j*6.95
   rb(pale,a,2.72,25,5.1,5.44,.29)
   B(blue,a,.49,25.17,5.1,.98,.091)
   B(dark,a,2.01,25.19,3.68,1.56,.14)
   for(let k=0;k<13;k++)B(steel,a,1.34+k*.113,25.29,3.52,.057,.14).rotation.x=.34
   B(dark,-42+j*4.4,2.34,25,.28,4.68,.48)
   rb(yellow,-42+j*4.71,.51,25.78,.18,1.02,.18)
   for(const y of [.45,.76])B(dark,-42+j*4.71,y,25.78,.191,.107,.191)
   B(steel,a,2.38,12.71,2.74,1.26,.31)
   for(let k=0;k<9;k++)B(dark,a,1.89+k*.123,12.54,2.56,.046,.062)
   B(steel,x-j*.22,2.64,12.69,.14,5.28,.14)
   B(zinc,-42+j*4.62,5.95,17,2.87,.94,2.26)
   for(let k=0;k<8;k++)B(dark,-42+j*4.62,5.56+k*.105,18.16,2.62,.053,.046)
  }
  B(roof,-42,5.54,19,19.88,.21,13.16)
  // Parapet cap (FOB exteriors pass): the dark cap strip every other
  // flat-roofed building carries, run around the roof slab edge.
  B(dark,-42,5.68,25.45,19.95,.07,.3)
  B(dark,-42,5.68,12.55,19.95,.07,.3)
  for(const j of [-1,1])B(dark,-42+j*9.85,5.68,19,.3,.07,13.2)
  B(pale,-42,4.95,25,9.04,1.01,.32)
  B(blue,-42,4.99,25.24,19.65,.9,.28)
  B(blue,-42,4.87,26.67,8.4,.83,.17)
  mark('12    /    MOTOR POOL',-42,4.88,26.77,6.49,.45)
  B(steel,-42,4.41,25.8,9.62,.13,1.94)
  B(hot,-42,4.328,26.53,7.82,.027,.08)
  // Overhead shutter stored on tracks above the open vehicle throat.
  for(let i=0;i<13;i++)B(zinc,-42,4.29,24.75-i*.334,8.61,.078,.321)
  for(const x of [-46.31,-37.69])B(steel,x,4.27,22.64,.095,.14,4.74)
 }
 function interior(room){
  B(serviceFloor(T,deck),-42,.019,19,19,.038,12)
  for(let i=0;i<4;i++){
   const z=13.46+i*3.7
   B(dark,-42,5.23,z,18.94,.36,.19)
   for(const j of [-1,1]){
    rod(steel,[-42+j*9.28,3.51,z],[-42+j*7.45,5.2,z],.076)
    B(dark,-42+j*2.81,4.93,z,4.71,.24,.28)
    B(cool,-42+j*2.81,4.797,z,4.55,.034,.23)
   }
  }
  for(const j of [-1,1]){
   // Two-post lift, floor anchors and recessed service rails.
   const x=-42+j*2.52
   B(yellow,x,.046,19,.083,.012,11.64)
   B(steel,x-j*1.52,.049,19.32,.48,.018,7.95)
   for(let n=0;n<23;n++)B(dark,x-j*1.52,.063,15.62+n*.34,.43,.018,.045)
   rb(blue,x,1.97,18.68,.48,3.84,.69)
   B(steel,x-j*.27,2.03,18.68,.084,3.58,.42)
   B(yellow,x,.86,18.68,.56,.62,.76)
   for(const k of [-1,1])B(yellow,x-j*.16,.17,18.68+k*.9,.26,.17,1.42)
   barrier(x,18.68,.68,3.19)
   const a=-42+j*7
   rb(blue,a,.529,13.91,3.97,.97,1.26)
   B(steel,a,1.06,13.91,4.09,.107,1.3)
   B(dark,a,2,13.25,3.98,1.62,.11)
   for(let k=0;k<11;k++){
    const u=a-1.54+k*.303
    B(steel,u,2.24,13.34,.054,.23+.048*(k%6),.074)
    B(yellow,u,2.5,13.34,.092,.137,.089)
   }
   B(hot,a,2.86,13.56,3.75,.057,.51)
   prop(room,'metal_tool_chest',a, .04,17.13,1.53,nudge(j<0?2000:2001).yaw)
   barrier(a,17.13,1.67,.89)
   fixture(room,'steel_frame_shelves_01',a+j*1.64,.039,21.61,1.16,-j*Math.PI/2)
   barrier(a+j*1.64,21.61,.55,1.18)
   for(let k=0;k<3;k++){
    const stack=new T.Group();room.add(stack)
    stack.position.set(a,.1595+k*.239,23.12);stack.rotation.set(Math.PI/2,k*.52,0,'YXZ')
    prop(stack,'old_tyre',0,-.427,0,.87)
   }
   barrier(a,23.12,.94,.94)
  }
  B(steel,-42,3.91,18.68,5.53,.21,.46)
  B(blue,-42,2.5,13.24,6.38,2.19,.17)
  const cv=document.createElement('canvas');cv.width=960;cv.height=300
  const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace
  put(new T.PlaneGeometry(6.19,1.99),new T.MeshBasicMaterial({map:tex}),-42,2.5,13.338)
  const ctx=cv.getContext('2d')
  let last=''
  return ()=>{
   const {day,received,serviced}=freightStatus(s),key=[day,received,serviced].join()
   if(key===last)return
   last=key
   ctx.fillStyle='#13222c';ctx.fillRect(0,0,960,300)
   ctx.font='bold 38px monospace';ctx.fillStyle='#ffcd80';ctx.fillText('LOGISTICS  /  WATCH '+String(day).padStart(2,'0'),38,62)
   for(const [i,title,status] of [[0,'LTV 01',serviced],[1,'FREIGHT 05',received]]){
    const y=153+i*92
    ctx.fillStyle='#ebf1f4';ctx.font='bold 54px Arial';ctx.fillText(title,38,y)
    ctx.fillStyle=status?'#89e6bb':'#ffcd80';ctx.font='bold 42px monospace'
    ctx.fillText(status?(i?'RECEIVED':'SERVICED'):(i?'AWAITING CHECK':'INSPECTION DUE'),508,y)
   }
   tex.needsUpdate=true
  }
 }
 return {shell,interior}
}
