// One time budget per submitted frame, never a backlog of missed time.
export function lightLimits(){
 let previous,dt=0,pending=false
 function begin(t){
  dt=previous===undefined?.05:Math.min(.05,Math.max(0,(t-previous)/1000))
  previous=t
  pending=false
 }
 function step(from,to,rate){
  const delta=to-from
  if(Math.abs(delta)<=rate*dt)return to
  pending=true
  return from+Math.sign(delta)*rate*dt
 }
 function move(p,x,y,z,rate){
  const dx=x-p.x,dy=y-p.y,dz=z-p.z,d=Math.hypot(dx,dy,dz)
  if(d<=rate*dt){p.set(x,y,z);return}
  pending=true
  const f=rate*dt/d
  p.set(p.x+dx*f,p.y+dy*f,p.z+dz*f)
 }
 // A shared light must be dark for a complete frame on both sides of a
 // relocation. Never sweep a live source through intervening rooms.
 function point(light,power,rate,x,y,z,range,decay,color){
  const p=light.position,c=light.color
  if(p.x!==x||p.y!==y||p.z!==z||range!==light.distance||decay!==light.decay||!c.equals(color)){
   pending=true
   if(light.intensity>0){
    light.intensity=step(light.intensity,0,rate)
    return
   }
   move(p,x,y,z,300)
   light.distance=step(light.distance,range,60)
   light.decay=step(light.decay,decay,4)
   const d=Math.hypot(color.r-c.r,color.g-c.g,color.b-c.b)
   if(d<=4*dt)c.copy(color)
   else c.lerp(color,4*dt/d)
   return
  }
  light.intensity=step(light.intensity,power,rate)
 }
 function sprite(o,visible,value){
  const m=o.material
  // Both visibility transitions happen on fully transparent frames.
  if(visible!==o.visible&&m.opacity===0){
   o.visible=visible
   if(visible)pending=true
   return
  }
  m.opacity=step(m.opacity,visible?value:0,5)
  if(!visible&&o.visible)pending=true
 }
 return {begin,step,move,point,sprite,get pending(){return pending}}
}
