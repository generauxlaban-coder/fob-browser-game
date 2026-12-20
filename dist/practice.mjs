import * as T from './three.module.min.js'
import {names} from './roster.mjs'

export function lockerStep(door,active,dt){
 if(active&&door.open===1||!active&&door.open===0)return
 const q=door.open=Math.max(0,Math.min(1,door.open+(active?1:-1)*1.65*dt))
 const angle=q*q*(3-2*q)*1.5
 for(const {leaf,sign,place} of door.leaves){leaf.rotation.y=sign*angle;place?.()}
 door.gear.visible=q>.01
}

export function practice(base,s,cam,report){
 const doors=base.userData.lockers,lanes=[]
 for(const x of [50.5,59]){
  const trainer=base.userData.trainer.clone()
  trainer.rotation.y=Math.PI/2
  const flash=new T.Mesh(new T.OctahedronGeometry(.043),new T.MeshBasicMaterial({color:0xffd898}))
  flash.scale.x=2.4;flash.position.set(.56,.008,0)
  trainer.add(flash)
  base.add(trainer)
  lanes.push({x,trainer,flash,delay:2.2,kick:0,rounds:0})
 }
 function tick(people,dt,drill){
  for(let i=0;i<doors.length;i++){
   const actor=people[i],door=doors[i]
   const atDoor=!actor.absent&&actor.o.userData.pose==='locker'&&actor.wait>.8
   const nearby=cam.position.y<2.4&&Math.abs(cam.position.x-door.x)<1.12&&Math.abs(cam.position.z-door.z)<.59
   lockerStep(door,atDoor||nearby,dt)
   if(door.gear.visible)door.cloth.color.copy(door.swatches[s.uniforms?.[i]??i%3].color)
   if(s.roll?.some(a=>a.name===names[i]))door.gear.visible=false
  }
  for(const lane of lanes){
   const {trainer,flash,x}=lane
   const actor=people.find(a=>a.o.visible&&a.o.userData.pose==='observe'&&Math.abs(a.o.position.x-x)<.7)
   const danger=cam.position.z< -25.9&&cam.position.x>48&&cam.position.x<62&&cam.position.y<5
   const ready=actor&&!drill&&!danger&&actor.wait>1&&Math.cos(actor.o.rotation.y)<-.98
   if(!drill&&lane.shooter!==actor){
    lane.shooter=actor
    const plate=base.userData.plates?.targets[x<55?0:4]
    if(plate){plate.down=null;plate.angle=0}
   }
   trainer.visible=!!ready
   if(!ready){lane.delay=1.6;lane.kick=0;continue}
   const o=actor.o
   o.userData.pose='practice'
   lane.delay-=dt
   lane.kick=Math.max(0,lane.kick-dt*6)
   flash.visible=false
   if(lane.delay<=0){
    lane.rounds++
    lane.delay=lane.rounds%3===0?3.6+Math.random()*2:.75+Math.random()*.67
    lane.kick=1
    flash.visible=true
    report(o.position)
    const plate=base.userData.plates?.targets[x<55?0:4]
    if(plate){
     const yaw=Math.atan2(plate.x-o.position.x,o.position.z-plate.z)
     base.userData.plates.shoot({x:o.position.x,y:1.436,z:o.position.z},yaw,.0019)
    }
   }
   o.userData.recoil=lane.kick
   trainer.position.copy(o.position)
   trainer.position.x-=.115
   trainer.position.y+=1.436+lane.kick*.013
   trainer.position.z-=.41-lane.kick*.058
   const target=base.userData.plates?.targets[x<55?0:4]
   const aim=target?Math.atan2(target.x-o.position.x,o.position.z-target.z):0
   trainer.rotation.set(0,Math.PI/2-aim,0,'YXZ')
   // Apply elevation around the local model's transverse axis.
   trainer.rotation.z=.055+lane.kick*.081
  }
 }
 return {tick,lanes}
}
