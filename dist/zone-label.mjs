import {zone} from './airfield.mjs'
import {rooms} from './campus.mjs'

// Partition the axis-aligned district rules at every possible edge. Ask
// zone() on each side so occluded edges and room precedence stay correct.
const xs=[-30,-28,-19,-8,-6.4,6.4,7,18,20,23,35,47]
const zs=[-22,-20,-15,-13,-10,-9.1,1.64,2.6,10,12,19,31]
for(const [,x,z,w,d] of rooms){
 xs.push(x-w/2-.38,x+w/2+.38)
 zs.push(z-d/2-.42,z+d/2+.42)
}
const cuts=a=>[-Infinity,...new Set(a.sort((a,b)=>a-b)),Infinity]
const edges=[]
function scan(across,along,vertical){
 const sample=(p,q)=>vertical?zone(p,q):zone(q,p)
 for(const p of across)for(let i=1;i<along.length;i++){
  const lo=along[i-1],hi=along[i]
  const q=!isFinite(lo)?hi-1:!isFinite(hi)?lo+1:(lo+hi)/2
  const a=sample(p-.0001,q),b=sample(p+.0001,q)
  if(a!==b)edges.push({a,b,vertical,p,lo,hi})
 }
}
scan(xs,cuts(zs),true)
scan(zs,cuts(xs),false)
export const boundaries=edges

export function locationLabel(){
 let active,pending,since
 return (x,z,now=performance.now())=>{
  const next=zone(x,z)
  if(!active)active=next
  if(active===next){pending=null;return active}
  if(next!==pending){pending=next;since=now}
  // Measure perpendicular penetration, never accumulated path length.
  let shared=Infinity,nearest=Infinity
  for(const {a,b,vertical,p,lo,hi} of edges){
   if(a!==next&&b!==next)continue
   const q=vertical?z:x
   const d=((vertical?x:z)-p)**2+Math.max(0,lo-q,q-hi)**2
   nearest=Math.min(nearest,d)
   if(a===active||b===active)shared=Math.min(shared,d)
  }
  if(now-since>=1500||(isFinite(shared)?shared:nearest)>=9){
   active=next;pending=null
  }
  return active
 }
}
