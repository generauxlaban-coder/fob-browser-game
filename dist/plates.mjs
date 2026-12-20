// One source of truth for the carriage, visible face and scoring plane.
export const ranges=[50,75,100,75,50],radius=.596
export function plates(){
 const targets=ranges.map((distance,i)=>({x:0,z:-25.6-distance,y:1.533,down:null,i}))
 let time=0
 function update(t){
  time=t
  for(const a of targets){
   const {i}=a
   a.x=49.8+i*2.6+.79*Math.sin(.001*t*(.76+.1*i)+i*1.76)
   if(a.down!==null&&t-a.down>=1900)a.down=null
   const u=a.down===null?0:Math.min(1,(t-a.down)/190,(1900-t+a.down)/330)
   a.angle=-1.61*u*u*(3-2*u)
  }
 }
 function reset(){for(const a of targets){a.down=null;a.angle=0}}
 function shoot(origin,yaw,pitch){
  if(Math.cos(yaw)<=0)return null
  let hit=null
  for(const a of targets){
   const d=origin.z-a.z
   if(d<=0||a.down!==null||hit&&a.z<=hit.z)continue
   const dx=origin.x+d*Math.tan(yaw)-a.x
   const dy=origin.y+d*Math.tan(pitch)/Math.cos(yaw)-a.y
   if(dx*dx+dy*dy<=radius*radius)hit=a
  }
  if(hit)hit.down=time
  return hit
 }
 update(0)
 return {targets,reset,update,shoot}
}
