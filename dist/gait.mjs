// Distances are in metres. Phase zero is the first heel strike.
export const cycleLength=jog=>jog?1.88:1.30
export function foot(phase,jog){
 const stance=jog?.35:.54,cycle=cycleLength(jog)
 if(phase<=stance)return {forward:(stance/2-phase)*cycle,lift:0,pitch:0}
 const u=(phase-stance)/(1-stance),arc=Math.sin(Math.PI*u)
 // Match the stance velocity at both ends of the recovery arc.
 const forward=cycle*(stance/2-phase+u*u*(3-2*u))
 const pitch=arc*arc*((jog?1.05:.53)*(1-u)-.18*u)
 return {forward,lift:arc*arc*((jog?.23:.077)+(jog?.115:.044)*(1-2*u)),pitch}
}
export function gait(phase,jog,height){
 const feet=[foot(phase,jog),foot((phase+.5)%1,jog)]
 const reach=.433*height
 let drop=jog?.043+.057*Math.cos(4*Math.PI*(phase-.175)):.018
 for(const {forward,lift} of feet)
  drop=Math.max(drop,reach-Math.sqrt(Math.max(0,reach*reach-forward*forward))-lift+.004)
 return {feet,drop}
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
