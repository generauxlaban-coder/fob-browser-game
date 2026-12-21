// Soft contact shadows for rebuilt rooms (Medical plan, F2). Collect every
// footprint and wall base in a room, then bake them into one multiply-blended
// mesh: one draw per room, no lights, no textures and no shadow-map cost.
// Falloff is measured in metres, so a stool and a counter ground alike.
const margin=.06
export function grounding(T,parent){
 const xyz=[],patch=[],strength=[],index=[]
 function quad(x,y,z,w,d,yaw,wall,opacity){
  const base=xyz.length/3,c=Math.cos(yaw),s=Math.sin(yaw)
  for(const [i,j] of [[-1,1],[1,1],[1,-1],[-1,-1]]){
   const a=i*w/2,b=j*d/2
   xyz.push(x+a*c+b*s,y,z-a*s+b*c)
   patch.push(a,b,w/2,d/2)
   strength.push(wall?-opacity:opacity)
  }
  index.push(base,base+1,base+2,base,base+2,base+3)
 }
 return {
  // A freestanding piece: its footprint plus 60 mm on every side.
  under(x,z,w,d,{y=.04,yaw=0,opacity=.28}={}){quad(x,y,z,w+margin*2,d+margin*2,yaw,false,opacity)},
  // A wall base. x,z is the middle of the wall face at floor level and yaw
  // turns the strip so that its local +z runs out into the room.
  along(x,z,length,{y=.04,yaw=0,depth=.32,opacity=.28}={}){
   quad(x+Math.sin(yaw)*depth/2,y,z+Math.cos(yaw)*depth/2,length,depth,yaw,true,opacity)
  },
  finish(){
   if(!index.length)return
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
   g.setAttribute('footprint',new T.Float32BufferAttribute(patch,4))
   g.setAttribute('strength',new T.Float32BufferAttribute(strength,1))
   g.setIndex(index)
   // White leaves the floor alone, so neither fog nor exposure may tint it.
   const m=new T.MeshBasicMaterial({blending:T.MultiplyBlending,transparent:true,depthWrite:false,fog:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})
   m.customProgramCacheKey=()=>'grounding'
   m.onBeforeCompile=sh=>{
    sh.vertexShader='attribute float strength;attribute vec4 footprint;varying float vStrength;varying vec4 vPatch;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvStrength=strength;vPatch=footprint;')
    // Written after the output transform: the blend happens in display space.
    sh.fragmentShader='varying float vStrength;varying vec4 vPatch;\n'+sh.fragmentShader.replace('#include <dithering_fragment>',`
     vec2 rim=vPatch.zw-abs(vPatch.xy);
     float shade=smoothstep(0.,${(margin*2).toFixed(2)},min(rim.x,rim.y));
     if(vStrength<0.){
      float away=(vPatch.y+vPatch.w)/(2.*vPatch.w);
      shade=(1.-away)*(1.-away)*smoothstep(0.,.08,rim.x);
     }
     gl_FragColor=vec4(vec3(1.-abs(vStrength)*shade),1.);`)
   }
   const o=new T.Mesh(g,m);o.castShadow=o.receiveShadow=false;o.name='grounding'
   parent.add(o);return o
  }
 }
}
