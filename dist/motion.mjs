// All input paths share the same horizontal response and eye height.
// Measure stride from distance covered so pressing into walls stops the bob.
export function locomotion(){
 let owner,vx=0,vz=0,step=0,eye=1.66,sway=0,slide=0,burst=0,energy=4,last=-Infinity
 const clear=()=>{vx=vz=slide=burst=sway=0;eye=1.66;last=-Infinity}
 function sprint(t,run){
  if(t-last<330&&energy>.6){
   burst=energy;last=-Infinity;slide=0
   return true
  }
  last=t;burst=0
  return !run
 }
 function duck(running,tactical){
  if(slide){slide=0;return}
  burst=0
  if(running&&Math.hypot(vx,vz)>4)slide=tactical?.55:.43
 }
 function cancel(){slide=0}
 function travel(a,x,z,dt,{run,crouch,airborne,tactical,flight,aim,move}){
  if(owner!==a){clear();owner=a}
  const length=Math.max(1,Math.hypot(x,z)),u=Math.cos(a.yaw),v=Math.sin(a.yaw)
  if(!run||crouch||aim)burst=0
  if(burst>0&&x*x+z*z>.02){
   energy=Math.max(0,energy-dt);burst=Math.max(0,burst-dt)
  }else if(!run)energy=Math.min(4,energy+dt*.56)
  const speed=(flight?(run?19:10):crouch?1.78:aim?2.2:run?6.4+(burst>0?.58:0):3.55)*(tactical?.83:1)*(a.i%6===1?1.08:1)/length
  const response=flight?1:1-Math.exp(-dt*(airborne?5:tactical?10:20))
  if(slide>0){
   const friction=Math.exp(-dt*1.92)
   vx*=friction;vz*=friction;slide=Math.max(0,slide-dt)
  }else{
   vx+=((u*x+v*z)*speed-vx)*response
   vz+=((v*x-u*z)*speed-vz)*response
  }
  const ox=a.x,oz=a.z
  if(Math.abs(vx)+Math.abs(vz)>.015)move(a,vx*dt,vz*dt)
  const distance=Math.hypot(a.x-ox,a.z-oz)
  step+=distance*(run?3.35:4.3)
  sway+=((airborne||flight||slide?0:Math.min(1,distance/Math.max(.001,dt*3)))-sway)*(1-Math.exp(-dt*14))
  eye+=((slide?.86:crouch?1.07:1.66)-eye)*(1-Math.exp(-dt*(tactical?11:17)))
  return {eye,bob:Math.sin(step)*sway*(run?.025:.014),roll:Math.sin(step*.5)*sway*.006,burst:burst>0}
 }
 return {travel,sprint,duck,cancel,clear}
}
