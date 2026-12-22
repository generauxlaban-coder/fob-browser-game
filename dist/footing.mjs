// Keep a planted boot in world space through a turn, including hip sway.
// The swing foot follows its own recovery arc, not the old contact point.
// Plant under the hip line, not at the sculpt's ankle width: the bind pose
// stands with ankles at ±0.17 while the hip joints sit at ±0.118, so a foot
// anchored at boot.origin.x lands outside the body's centre and the legs
// read as splayed. The gait stance line is ±0.132.
export const stanceHalfWidth=.132
export function plant(side,foot,o,hip,scale,phase){
 const yaw=o.rotation.y,c=Math.cos(yaw),s=Math.sin(yaw)
 const x=(Math.sign(side.boot.origin.x)*stanceHalfWidth+hip.position.x)*scale,z=foot.forward
 if(foot.lift>0){side.anchor=null;return}
 const p=o.position
 if(!side.anchor||side.phase>phase){
  side.anchor={x:p.x+c*x+s*z,z:p.z-s*x+c*z}
 }
 side.phase=phase
 const dx=side.anchor.x-p.x,dz=side.anchor.z-p.z
 foot.forward=Math.max(-.38,Math.min(.38,dx*s+dz*c))
 side.leg.position.x=side.leg.origin.x+Math.max(-.105,Math.min(.105,dx*c-dz*s-x))/scale
}

export function face(o,angle,dt){
 const delta=angle-o.rotation.y,limit=dt*3.9
 o.rotation.y+=Math.max(-limit,Math.min(limit,Math.atan2(Math.sin(delta),Math.cos(delta))))
}

// Choose an unobstructed sightline once per idle stop. Preserve work poses.
export function restFacing(o,blocks,dt){
 const p=o.position,peer=o.userData.partner?.position
 if(peer)return face(o,Math.atan2(peer.x-p.x,peer.z-p.z),dt)
 const u=o.userData
 if(u.stopX!==p.x||u.stopZ!==p.z){
  u.stopX=p.x;u.stopZ=p.z
  let best=-1
  for(const offset of [0,.785,-.785,1.571,-1.571,2.356,-2.356,Math.PI]){
   const angle=o.rotation.y+offset
   let clear=0
   for(const d of [.42,.78,1.1,1.6,2.2]){
    const x=p.x+d*Math.sin(angle),z=p.z+d*Math.cos(angle)
    if(blocks.some(b=>{
     if(b.o===o||b.o?.userData?.human||b.o?.visible===false)return false
     let a=x-b.x,c=z-b.z
     if(b.s)[a,c]=[a*b.c-c*b.s,a*b.s+c*b.c]
     return Math.abs(a)<b.w/2+.13&&Math.abs(c)<b.d/2+.13
    }))break
    clear=d
   }
   if(clear>best){best=clear;u.restYaw=angle}
   if(best>=1.6)break
  }
 }
 face(o,u.restYaw,dt)
}
