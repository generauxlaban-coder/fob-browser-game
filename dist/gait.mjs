// Distances are in metres. Phase zero is the first heel strike.

// The five-layer gait ladder (creep, walk, fast walk, jog, sprint). Each
// stop is a complete cycle of its own: cycle length, stance fraction,
// lift, sole pitch, body drop and bounce, plus the upper-body carriage
// (lean, arm swing, elbow, swing lag) that crew.animate interpolates
// between stops by measured pace. A faster layer is never the walk cycle
// played quicker: stride, air time and carriage all change per layer.
// The walk and jog stops reproduce the original two gaits exactly.
const stops=[
 {at:.45,cycle:.55,stance:.70,lift:.030,drift:.012,pitch:.30,drop:.010,bounce:0,lean:.05,armBase:.06,armSwing:.16,elbowBase:-.22,elbowStride:-.06,lag:.10},
 {at:1.35,cycle:1.30,stance:.54,lift:.077,drift:.044,pitch:.53,drop:.018,bounce:0,lean:.066,armBase:.102,armSwing:.367,elbowBase:-.29,elbowStride:-.18,lag:.12},
 {at:2.15,cycle:1.58,stance:.50,lift:.120,drift:.062,pitch:.74,drop:.024,bounce:.008,lean:.115,armBase:.20,armSwing:.42,elbowBase:-.62,elbowStride:-.10,lag:-.05},
 {at:2.95,cycle:1.88,stance:.35,lift:.23,drift:.115,pitch:1.05,drop:.043,bounce:.057,lean:.17,armBase:.38,armSwing:.48,elbowBase:-1.23,elbowStride:0,lag:-.42},
 {at:5.40,cycle:2.50,stance:.27,lift:.36,drift:.17,pitch:1.30,drop:.05,bounce:.075,lean:.25,armBase:.46,armSwing:.55,elbowBase:-1.38,elbowStride:0,lag:-.55}
]
export const gaitLayers=stops
function footAt(phase,p){
 if(phase<=p.stance)return {forward:(p.stance/2-phase)*p.cycle,lift:0,pitch:0}
 const u=(phase-p.stance)/(1-p.stance),arc=Math.sin(Math.PI*u)
 // Match the stance velocity at both ends of the recovery arc.
 const forward=p.cycle*(p.stance/2-phase+u*u*(3-2*u))
 const pitch=arc*arc*(p.pitch*(1-u)-.18*u)
 return {forward,lift:arc*arc*(p.lift+p.drift*(1-2*u)),pitch}
}
function gaitAt(phase,p,height){
 const feet=[footAt(phase,p),footAt((phase+.5)%1,p)]
 const reach=.433*height
 let drop=p.drop+p.bounce*Math.cos(4*Math.PI*(phase-.175))
 for(const {forward,lift} of feet)
  drop=Math.max(drop,reach-Math.sqrt(Math.max(0,reach*reach-forward*forward))-lift+.004)
 return {feet,drop}
}
// Interpolate every cycle and carriage parameter between ladder stops.
// This is the crossfade: as pace changes, the pose morphs continuously
// instead of switching gaits at a threshold.
function blend(pace){
 if(pace<=stops[0].at)return stops[0]
 for(let i=1;i<stops.length;i++){
  if(pace<=stops[i].at){
   const a=stops[i-1],b=stops[i],f=(pace-a.at)/(b.at-a.at),o={}
   for(const k in a)o[k]=a[k]+(b[k]-a[k])*f
   return o
  }
 }
 return stops[stops.length-1]
}
export const cycleLength=jog=>jog?stops[3].cycle:stops[1].cycle
export const cycleLengthAt=pace=>blend(pace).cycle
export function foot(phase,jog){
 return footAt(phase,jog?stops[3]:stops[1])
}
export function gait(phase,jog,height){
 return gaitAt(phase,jog?stops[3]:stops[1],height)
}
export function gaitPace(phase,pace,height){
 const p=blend(pace),{feet,drop}=gaitAt(phase,p,height)
 return {feet,drop,pose:p}
}
export function bend(side,target,drop,scale,blend){
 const {leg,knee,boot}=side
 const a=Math.hypot(knee.position.y,knee.position.z),b=Math.hypot(boot.position.y,boot.position.z)
 const down=-knee.position.y-boot.position.y-(drop+target.lift)*blend/scale
 const z=target.forward*blend/scale
 const angle=Math.acos(Math.max(-1,Math.min(1,(down*down+z*z-a*a-b*b)/(2*a*b))))
 leg.rotation.x=Math.atan2(knee.position.z,-knee.position.y)-Math.atan2(z,down)-Math.atan2(b*Math.sin(angle),a+b*Math.cos(angle))
 knee.rotation.x=angle-Math.atan2(knee.position.z,-knee.position.y)+Math.atan2(boot.position.z,-boot.position.y)
 boot.rotation.x=target.pitch*blend-leg.rotation.x-knee.rotation.x
}
