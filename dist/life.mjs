import {face,restFacing} from './footing.mjs'
import {appearance} from './outfit.mjs'
import {practice} from './practice.mjs'
import {lockerPosition} from './training.mjs'
import {staffed} from './meals.mjs'
import {member} from './crew.mjs'
import {kit,names} from './hub.mjs'

// Half-metre grid, conservatively padded around rotated equipment and walls.
// Cache destination fields so a shift change doesn't trigger a search per person.
export function walkways(blocks){
 const W=261,H=213,N=W*H,solid=new Uint8Array(N),fields=new Map()
 const cell=(x,z)=>Math.round(x*2)+130+W*(Math.round(z*2)+106)
 const point=i=>[(i%W-130)/2,(Math.floor(i/W)-106)/2]
 for(const b of blocks){
  const reach=Math.hypot(b.w,b.d)/2+.7
  for(let i=Math.max(-130,Math.floor(2*(b.x-reach)));i<=Math.min(130,2*(b.x+reach));i++)
   for(let j=Math.max(-106,Math.floor(2*(b.z-reach)));j<=Math.min(106,2*(b.z+reach));j++){
    let dx=i/2-b.x,dz=j/2-b.z
    if(b.s)[dx,dz]=[dx*b.c-dz*b.s,dx*b.s+dz*b.c]
    if(Math.abs(dx)<b.w/2+.39&&Math.abs(dz)<b.d/2+.39)solid[cell(i/2,j/2)]=1
   }
 }
 // No pedestrians downrange.
 for(let z=-53;z< -26;z+=.5)for(let x=48;x<=62;x+=.5)solid[cell(x,z)]=1
 function nearest(x,z){
  let k=cell(x,z)
  if(!solid[k])return k
  for(let r=1;r<=6;r++)for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++)
   if(!solid[k+i+j*W])return k+i+j*W
  throw Error('No walking space at '+x+','+z)
 }
 function field(k){
  if(fields.has(k))return fields.get(k)
  const next=new Int32Array(N).fill(-1),queue=new Int32Array(N)
  queue[0]=k;next[k]=k
  for(let h=0,n=1;h<n;h++){
   const a=queue[h]
   for(const d of [1,-1,W,-W,W+1,W-1,-W+1,-W-1]){
    const b=a+d
    if(next[b]!==-1||solid[b]||Math.abs(a%W-b%W)>1)continue
    if(Math.abs(d)>W-2&&Math.abs(d)!==W&&(solid[a+Math.sign(d)*W]||solid[b-Math.sign(d)*W]))continue
    next[b]=a;queue[n++]=b
   }
  }
  fields.set(k,next);return next
 }
 return {nearest,point,field}
}
export const stops=[
 [-3,17,'Plaza'],[-11,5.5,'Operations'],[14, -2,'Briefing'],[26.5,-27,'Issue'],
 [41,-29,'Lockers'],[50.5,-25,'Range'],[58.3,-5,'Training'],[42,-3.2,'Quarters'],
 [40,20,'Mess'],[17,27.2,'Clinic'],[-39,24,'Motor pool'],[-35,2,'Flight line'],
 [-8,-25,'Hangar'],[-14,16,'Memorial'],[6,18,'Plaza'],[16,7,'Command'],
 [59,-25,'Range'],[37,-17,'Stores'],[32,14,'Galley'],[-14,-5,'Intelligence'],
 // Paired work sites reserve space near doors, never the doorway itself.
 [-8.5,8,'Dispatch'],[9,7,'Orders'],[1.5,13,'Watch'],[25.8,27.2,'Clinic runner'],
 [28,9,'Staff lot'],[36,9,'Galley delivery'],[43,-15.5,'Training loop'],[51,8,'Training loop'],
 [-26,5,'Ground crew'],[-25,-15,'Apron'],[-50,12,'Dock crew'],[-55,-8,'Dock crew'],
 [-17,7,'Dispatch'],[14,4,'Orders'],[8,28,'South watch'],[23.5,27.6,'Medical supply'],
 [28,25,'Receiving'],[44,26,'Galley delivery'],[56,6,'Training loop'],[26,-15,'Training loop'],
 [-14,-14,'Apron'],[-32,16,'Motor pool'],[-57,18,'Quay'],[-55,2,'Quay']

]
export const lockers=Array.from({length:12},(_,i)=>{
 const [x,z]=lockerPosition(i)
 return [x+(i<6?1.28:-1.28),z,names[i]]
})
export function life({base,blocks,cam,s,report}){
 const drills=practice(base,s,cam,report)
 const grid=walkways(blocks)
 const places=[...stops,...lockers].map(([x,z])=>grid.nearest(x,z))
 const people=places.slice(0,32).map((at,i)=>{
  const [x,z]=grid.point(at)
  const id=i<12?kit(s,i):i>=20?['sand','civ','raven','civ','aircrew','sand','jump','raven','aircrew','sand','raven','aircrew'][i-20]:['aircrew','pilot','sand','jump'][i%4]
  const look=i<12?appearance(s,i):undefined,o=member(base,id,x,z,i%2?1.4:-1.4,look)
  const runner=i===26||i===27
  const role=i>=20?['Dispatch','Analyst','Watch','Clinic','Logistics','Galley','Training','Training','Ground crew','Ground crew','Dock crew','Dock crew'][i-20]:null
  if(role)Object.assign(o.userData,{staff:true,role})
  return {i,o,id,look,at,goal:i,runner,role,wait:i>=20?.25+(i%4)*.55:2+(i*7)%17,speed:runner?2.77:1.13+.07*(i%5)}
 })
 function choose(a){
  const h=s.sec/3600%24,meal=staffed(s.sec)
  const roster=a.i<12,locker=stops.length+a.i
  const offDuty=h<5||h>=21
  // Stop 9 (Clinic) is not a general destination: flight kits wandering
  // into Medical were Laban's corrections item 7. Medical staff are
  // placed by the clinic itself; roamers wait outside the entrance.
  let choices=roster?[0,1,2,3,locker,5,6,7,13,14,16,17]:a.i%2?[1,2,15,19]:[10,11,12,17,18]
  if(meal)choices=choices.concat([8,18])
  if(roster&&offDuty)choices=[7,0,1,2,locker,14,19]
  if(a.i>=20){
   const circuit=[[20,21,32,33,34,22],[23,24,25,35,36,37],[26,27,38,39],[28,29,40,41],[30,31,42,43]]
   choices=circuit[a.i<23?0:a.i<26?1:a.i<28?2:a.i<30?3:4]
   if(a.runner)choices=choices.slice(choices.indexOf(a.goal)+1).concat(choices)
  }
  const free=k=>k!==a.goal&&!people.some(p=>!p.absent&&p.goal===k)
  // Check out kit, then head to a free lane or the gym. Return kit after practice.
  if(roster&&!offDuty){
   const follow=a.goal===locker?[5,16,6]:[3,5,6,16].includes(a.goal)?[locker]:[]
   if(follow.some(free)&&Math.random()<.78)choices=follow
  }
  const pool=choices.filter(free)
  if(!pool.length){a.wait=2+Math.random()*5;return}
  a.goal=pool[a.runner?0:Math.floor(Math.random()*pool.length)]
  a.path=grid.field(places[a.goal])
  if(a.path[a.at]<0){a.wait=5;a.path=null}
 }
 function activity(a){
  if(a.path)return null
  if(a.goal>=stops.length)return 'locker'
  return ({3:'chart',5:'observe',6:'training',13:'remember',16:'observe',19:'chart'})[a.goal]||null
 }
 // Collision bodies. Goal reservation keeps destinations from being
 // shared, but paths cross, so residents interpenetrated en route.
 // After movement, any pair closer than two body radii (0.62 m) is
 // pushed apart along the connecting axis, capped per tick so it reads
 // as shouldering past. A push that would land inside a solid cell is
 // dropped for that resident that tick (checked through the grid's own
 // nearest-cell map). Mutual dialogue partners keep their spacing.
 function blocked(x,z){
  try{
   const [px,pz]=grid.point(grid.nearest(x,z))
   return Math.abs(px-x)>.3||Math.abs(pz-z)>.3
  }catch{return true}
 }
 function separate(dt){
  const cap=Math.min(1.2*dt,.05)
  for(let i=0;i<people.length;i++){
   const a=people[i]
   if(a.absent||!a.o.visible)continue
   const p=a.o.position
   for(let j=i+1;j<people.length;j++){
    const b=people[j]
    if(b.absent||!b.o.visible)continue
    if(a.o.userData.partner===b.o)continue
    const q=b.o.position
    let dx=q.x-p.x,dz=q.z-p.z,d=Math.hypot(dx,dz),ux,uz
    if(d<1e-4){const h=(i*31+j*17)%6.283;ux=Math.sin(h);uz=Math.cos(h);d=0}
    else{ux=dx/d;uz=dz/d}
    const push=Math.min((.62-d)/2,cap)
    if(push<=0)continue
    if(!blocked(p.x-ux*push,p.z-uz*push)){p.x-=ux*push;p.z-=uz*push}
    if(!blocked(q.x+ux*push,q.z+uz*push)){q.x+=ux*push;q.z+=uz*push}
   }
  }
  // The player is a body too: at ground level residents step around
  // the camera instead of walking through it. High cameras (flight,
  // overview) shove nobody.
  if(cam.position.y<2.6)for(const a of people){
   if(a.absent||!a.o.visible)continue
   const p=a.o.position
   let dx=p.x-cam.position.x,dz=p.z-cam.position.z,d=Math.hypot(dx,dz)
   if(d<.66){
    const push=d<1e-4?cap:Math.min(.66-d,cap)
    if(d<1e-4){dx=1;dz=0;d=1}
    const nx=p.x+dx/d*push,nz=p.z+dz/d*push
    if(!blocked(nx,nz)){p.x=nx;p.z=nz}
   }
  }
 }
 function tick(t,dt,drill=false){
  for(const a of people){
   let {o,i}=a
   if(i<12){
    if(s.roll?.some(r=>r.name===names[i])||s.sec<s.readyAt&&s.injuries?.includes(names[i])){a.absent=true;o.visible=false;continue}
    if(a.absent&&people.some(p=>p!==a&&!p.absent&&p.goal===a.goal)){
     a.goal=stops.length+i
     a.path=grid.field(places[a.goal])
     a.wait=0
    }
    a.absent=false
    if(a.id!==kit(s,i)||a.look!==appearance(s,i)){
     const {x,z}=o.position
     o.release();base.remove(o);a.id=kit(s,i);a.look=appearance(s,i);o=a.o=member(base,a.id,x,z,o.rotation.y,a.look)
    }
   }
   if(dt>0&&!o.userData.partner&&(a.wait-=dt)<=0){
    if(!a.path)choose(a)
    if(a.path){
     const k=a.path[a.at], [x,z]=grid.point(k),dx=x-o.position.x,dz=z-o.position.z
     const d=Math.hypot(dx,dz)
     let step=0
     if(d>0){
      const heading=Math.atan2(dx,dz)
      face(o,heading,dt)
      step=Math.min(d,a.speed*dt*Math.max(.04,Math.cos(heading-o.rotation.y)))
      o.position.x+=dx*step/d;o.position.z+=dz*step/d
     }
     if(step===d)a.at=k
     if(a.at===places[a.goal]){
      a.wait=a.runner?.7:a.i>=20?3+Math.random()*7:12+Math.random()*34;a.path=null
     }
    }
   }
   o.userData.jog=!!(a.runner&&a.path)
   o.userData.pose=activity(a)
   if(!a.path){
    const peer=o.userData.partner?.position
    const yaw=peer?Math.atan2(peer.x-o.position.x,peer.z-o.position.z):
     a.goal>=stops.length?(i<6?-1:1)*Math.PI/2:
     [3,5,13,16,19].includes(a.goal)?Math.PI:null
    if(yaw!==null){
     face(o,yaw,dt)
    }else if(!o.userData.pose)restFacing(o,blocks,dt)
   }
   o.visible=true
  }
  if(dt>0)separate(dt)
  drills.tick(people,dt,drill)
  for(const {o} of people)if(o.visible)o.animate(t,dt,cam)
 }
 return {tick,people,drills}
}
