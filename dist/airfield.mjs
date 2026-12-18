import {staffed} from './meals.mjs'
import * as T from './three.module.min.js'
import {asset,contact,member} from './crew.mjs'
const pi=Math.PI,{sin,cos,abs,max}=Math
// metres. x, z, width, height, length, heading, collision width and length
import {rooms} from './campus.mjs'
export const lots=[
 ['carrier',-42,28.41,2.62,2.54,5.17,0,2.18,4.91],
 ['light',-35,4,1.41,4.56,2.37,.79,1,1.59],
 ['gate',0,48.05,11.1,5.35,10.5,0,10.8,7.8],
 ['fort',6.48,44.1,2.72,1.27,.69,.18],['fort',-6.48,44.1,2.72,1.27,.69,-.21],
 ['cargo',-39,-35.52,34.1,11.74,30.65,.33,4.9,27.66],
 ['atc',14,-42,7.39,22.94,7.26,-.18,5.4,5.4],
 ['light',-20,-27,1.38,4.51,2.33,.36,1,1.53],
 ['light',-46,-20,1.38,4.51,2.33,-.36,1,1.53],
 ['lift',-12,-36,1.64,2.73,3.94,-.35],
 ['genny',-33,1.5,1.28,1.43,2.03,-.12],
 ['water',-23.36,43,5.38,16.53,5.34,0]
]
export const districts=[
 ['HQ PLAZA',-5.1,20.4,.211,.079],
 ['CAPTAIN’S OFFICE',.16,-3.72,-.063,-.056],
 ['OPERATIONS',-12.2,-1.35,0,-.08],
 ['BRIEFING ROOM',12.2,-.13,0,-.058],
 ['MEMORIAL',-13,16,0,-.049],
 ['MESS HALL',40,20.5,0,-.077],
 ['BARRACKS',43,-1.4,0,-.12],
 ['GYM',57,-1,0,-.12],
 ['MEDICAL',20,19.65,0,-.062],
 ['LOCKERS',40,-26.39,0,-.11],
 ['ARMORY',27,-26.87,0,-.12],
 ['RANGE',55,-25.6,0,-.01],
 ['HELICOPTER',-37,5.6,-.55,.045],
 ['MOTOR POOL',-38.1,34.3,-.634,-.067],
 ['CARGO PLANE',-28.7,-14.48,-.34,.087],
 ['HANGAR 05',-3.83,-19,-.19,.151],
 ['STAFF LOT',28.45,2.03,-.565,-.094],
 ['SOUTH GATE',4.11,32.12,-2.86,.06]
]
export function zone(x,z){
 for(let [name,a,b,w,d] of rooms)if(Math.abs(x-a)<w*.5+.38&&Math.abs(z-b)<d*.5+.42)return name.toUpperCase()
 if(x>47&&z< -20)return 'RANGE'
 if(x>18&&z< -13)return 'TRAINING'
 if(x>20&&x<35&&z> -10&&z<2.6)return 'STAFF LOT'
 if(x< -30&&z>12)return 'MOTOR POOL'
 if(z< -22&&x> -19&&x<7)return 'HANGAR 05'
 if(z< -15)return 'NORTH APRON'
 if(x< -28)return 'FLIGHT LINE'
 if(x>23)return 'EAST CAMPUS'
 if(z>31)return 'SOUTH GATE'
 if(z>10&&z<19&&x< -8)return 'MEMORIAL'
 return Math.abs(x)<6.4&&z<1.64&&z> -9.1?'COMMAND':'HQ PLAZA'
}
export function airfield({base,blocks,cam,captain,r,truck,spot,brief,records,waitMenu,drone,group,s}){
 let scenery=[],crew=[],time=0
 function obstacle(o,x,z,w,d,yaw=0){blocks.push({x,z,w,d,o,c:cos(yaw),s:sin(yaw)})}
 function place(id,x,z,w,h,d,yaw=0,cw=w,cd=d,holder=null){
  const obj=holder||group(x,0,z,base);obj.rotation.y=yaw
  obstacle(obj,x,z,cw,cd,yaw)
  let flat=id==='cargo'
  const reach=max(w,h,d)
  if(flat){contact(obj,0,0,cw*2.13,cd*1.34,.52);contact(obj,0,-d*.06,w*1.28,d*.42,.32)}
  else contact(obj,0,0,w*1.6,d*1.58,.78)
  const spec={obj,holder,range:reach>8?154:reach>3?63:38,loaded:false,load(){
   if(this.loaded)return
   this.loaded=true
   const placement=asset(id).then(src=>{
    const thing=src.clone(),bbox=src.geometry.boundingBox.getSize(new T.Vector3())
    thing.scale.set(w/bbox.x,h/bbox.y,d/bbox.z);thing.castShadow=thing.receiveShadow=true
    if(id==='cargo'||id==='atc'){thing.material=thing.material.clone();thing.material.color.set(0xbbc2ca)}
    if(id==='pickup'){thing.material=thing.material.clone();thing.material.onBeforeCompile=src.material.onBeforeCompile;thing.material.color.setRGB(1,1,1);thing.material.envMapIntensity=.83}
    if(id==="pickup"||id==="carrier"||id==="cargo")thing.layers.enable(21);obj.add(thing);r.shadowMap.needsUpdate=true
    if(id==='pickup'){
     truck.userData.pickupPending=false
     truck.visible=captain.visible
    }
   })
   if(id==='pickup')placement.catch(error=>console.error('Pickup unavailable after retries',error))
  }}
  scenery.push(spec)
  if(reach>8||Math.hypot(x+6,z-16)<37)spec.load()
 }
 // Body, fittings, contact shadows and collision share one visibility gate.
 truck.userData.pickupPending=true
 truck.visible=false
 place('pickup',25,-4,2.53,2.14,5.91,0,2.48,5.76,truck)
 // Machined wheel lips, recessed barrels and split spokes in three instanced draws.
 const chrome=new T.MeshStandardMaterial({color:0xc8ced4,metalness:.86,roughness:.215,envMapIntensity:1.37})
 const graphite=new T.MeshStandardMaterial({color:0x181d21,metalness:.61,roughness:.42})
 function fittings(shape,material,transforms){
  const part=new T.InstancedMesh(shape,material,transforms.length),dummy=new T.Object3D()
  transforms.forEach(([x,y,z,a,b,c,w,h,d],i)=>{
   dummy.position.set(x,y,z);dummy.rotation.set(a,b,c);dummy.scale.set(w,h,d);dummy.updateMatrix()
   part.setMatrixAt(i,dummy.matrix)
  })
  truck.add(part)
 }
 const rings=[],metal=[],centres=[]
 for(let i of [-1,1]){
  for(let z of [-1.864,1.922]){
   rings.push([i*1.27,.446,z,0,pi/2,0,1,1,1])
   centres.push([i*1.25,.446,z,0,0,pi/2,1,.026,1])
   for(let j=0;j<8;j++)for(let q of [-1,1]){
    let a=pi*j/4+.096*q
    metal.push([i*1.268,.446+.185*cos(a),z+.185*sin(a),a+.108*q,0,0,.031,.279,.022])
   }
   rings.push([i*1.287,.446,z,0,pi/2,0,.22,.22,1.54])
   contact(truck,i*1.08,z,.81,.83,.93)
  }
  for(let y of [1.186,1.336])metal.push([i*.691,y,2.735,0,i*.303,0,.412,.045,.079])
  metal.push([i*.893,1.26,2.665,0,i*.304,0,.035,.17,.076])
 }
 fittings(new T.TorusGeometry(.315,.016,6,40),chrome,rings)
 fittings(new T.CylinderGeometry(.314,.314,1,36),graphite,centres)
 fittings(new T.BoxGeometry(),chrome,metal)
 for(const row of lots)place(...row)
 function staff(id,x,z,yaw,target=null,speed=1.16){
  const o=member(base,id,x,z,yaw)
  if(!target)obstacle(o,x,z,.385,.385)
  crew.push({o,x,z,yaw,target,speed,len:target?Math.hypot(target[0]-x,target[1]-z):1})
 }
 staff('raven',-1.92,16.27,-1.02)
 staff('sand',-7.26,15.35,1.1)
 staff('pilot',-39.4,1.34,-.55)
 staff('aircrew',-41.32,.34,2.9)
 staff('pilot',-34,-16,-2.6)
 staff('jump',-8.91,4.07,1.74)
 staff('sand',4.11,8,0,[4.11,23.5],1.29)
 staff('raven',-5.88,-20.22,0,[-19.64,-20.22],1.14)
 staff('aircrew',-44.46,29.31,1.89)
 staff('raven',-35,35,0,[-14,35])
 staff('raven',3.1,42.94,-2.53)
 staff('sand',20.09,-18.4,0,[46.4,-18.4],1.21)
 staff('sand',52.95,-24.81,3.14)
 staff('aircrew',40.5,12.69,.01)
 staff('sand',36.96,16.776,pi)
 staff('raven',54.49,-5.04,.27)
 staff('raven',-9.18,-32.97,-2.4)
 staff('pilot',14.18,-7.37,-.31)
 staff('raven',34.96,15.024,.14)
 staff('sand',-40.74,-4.5,-1.04)
 staff('aircrew',17.52,18.79,.12)
 crew.at(-1).o.userData.role='Reception'
 const dining=[crew[13].o,crew[14].o,crew[18].o]
 for(const [id,x,z,yaw] of [['aircrew',36.51,12.63,0],['pilot',43.53,12.63,0],['sand',43.04,18.384,0],['raven',44.04,20.136,pi],['jump',45.04,18.384,0],['aircrew',35.96,21.744,0],['sand',33.96,23.496,pi]]){
  staff(id,x,z,yaw)
  const diner=crew.at(-1).o
  if(z>14)diner.userData.pose='bench'
  else diner.userData.role='Galley'
  dining.push(diner)
 }
 crew[14].o.userData.pose=crew[18].o.userData.pose='bench'
 crew[15].o.userData.pose='training'
 // Day shift at the plotting table, a linguist and a signals specialist.
 function analyst(model,x,z,yaw,role,pose){
  staff(model,x,z,yaw)
  const worker=crew.at(-1).o
  Object.assign(worker.userData,{staff:true,role,pose})
 }
 analyst('civ',-14.55,-5.69,.29,'Analyst','chart')
 analyst('aircrew',-15.86,-4.04,1.76,'Intelligence','chart')
 analyst('civ',-16.57,-7.1,pi,'Linguist','bench')
 analyst('civ',24.16,14.02,pi,'Clinician','bench')
 analyst('aircrew',23.67,17.88,1.58,'Triage','chart')
 analyst('pilot',-9.02,-1.88,pi,'Signals','bench')
 crew[19].o.userData.pose='mechanic'
 analyst('civ',53.69,.61,pi,'Training','treadmill')
 crew.at(-1).o.position.y=.26
 staff('aircrew',25.48,-31.69,0,[28.41,-31.69],.97)
 const tech=crew.at(-1).o
 Object.assign(tech.userData,{staff:true,role:'Armorer'})
 staff('aircrew',-43.78,28.68,pi/2)
 Object.assign(crew.at(-1).o.userData,{pose:'mechanic',role:'Mechanic'})
 staff('aircrew',-4.59,-42.84,pi,[-4.59,-50.86],1.04)
 crew.at(-1).o.userData.role='Receiving'
 staff('aircrew',3.59,-1.65,-.28)
 crew.at(-1).o.userData.role='Duty officer'
 animate.staff=crew
 return animate
 function animate(t,dt,mission,focus){
  if(mission)return
  time+=dt
  for(let a of scenery){
   let distance=cam.position.distanceToSquared(a.obj.position)
   if(!a.holder)a.obj.visible=distance<a.range**2
   if(!a.loaded&&distance<(a.range+8)**2)a.load()
  }
  if(captain.visible)captain.animate(t,dt,cam,focus)
  for(const {o,x,z,target,speed,len} of crew){
   if(o===tech){
    const phase=time%22
    const u=Math.min(1,Math.max(0,(phase-6)/3),Math.max(0,(20-phase)/3))
    o.position.x=x+(target[0]-x)*u
    o.rotation.y=phase<6?0:phase<9?pi/2:phase<17?0:phase<20?-pi/2:0
    o.userData.pose=(phase<6||phase>=9&&phase<17)?'chart':null
   }else if(target){
    const progress=(time*speed)%(len*2+2),u=Math.min(1,progress/len,Math.max(0,(len*2+1-progress)/len))
    const dx=target[0]-x,dz=target[1]-z
    o.position.set(x+u*dx,0,z+u*dz)
    o.rotation.y=Math.atan2(dx,dz)+pi*(Math.min(1,Math.max(0,progress-len))+Math.max(0,progress-len*2-1))
   }
   const h=(s.sec/3600)%24
   o.visible=cam.position.distanceToSquared(o.position)<27**2&&(!o.userData.staff||h>=6&&h<22)&&(!dining.includes(o)||staffed(s.sec))
   if(o.visible)o.animate(t,dt,cam)
  }
 }
}
