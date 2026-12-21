import * as T from './three.module.min.js'
import {mergeGeometries} from './merge.js'

// Keep authored albedo, normal maps and baked occlusion. Distinguish exposed
// hardware, dust and paint in metres, independent of the source mesh units.
function coat(mesh,key,body){
 const m=mesh.material=mesh.material.clone()
 m.roughness=.64;m.metalness=.16;m.envMapIntensity=.65
 m.normalScale.set(1,1)
 m.customProgramCacheKey=()=>key
 m.onBeforeCompile=shader=>{
  shader.uniforms.fleetScale={value:mesh.scale}
  shader.vertexShader='uniform vec3 fleetScale; varying vec3 fleetP;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   fleetP=position*fleetScale;`)
  shader.fragmentShader='varying vec3 fleetP;\n'+shader.fragmentShader.replace('#include <metalnessmap_fragment>',`#include <metalnessmap_fragment>
  {
   vec3 p=fleetP;
   float grain=fract(sin(dot(floor(p*410.),vec3(12.7,7.9,3.6)))*4387.);
   float fleck=(grain-.5)*(1.-smoothstep(.002,.009,length(fwidth(p))));
   float dust=1.-smoothstep(.02,.72,p.y+.035*sin(p.z*41.)+.05*fleck);
   ${body}
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.19,.145,.095),dust*.16);
   diffuseColor.rgb*=1.+.1*fleck;
   roughnessFactor=clamp(roughnessFactor+.07*dust+.085*fleck,.1,1.);
  }`)
 }
}

// Batch the fittings as one opaque draw per vehicle, under its load gate.
function fittings(parent){
 const parts=[]
 function add(g,x,y,z,color){
  const rgb=new T.Color(color),c=new Float32Array(g.attributes.position.count*3)
  for(let i=0;i<c.length;i+=3)rgb.toArray(c,i)
  g.setAttribute('color',new T.BufferAttribute(c,3))
  parts.push(g.translate(x,y,z))
 }
 function box(x,y,z,w,h,d,color){add(new T.BoxGeometry(w,h,d),x,y,z,color)}
 function axle(x,y,z,r,d,color,n=16){
  add(new T.CylinderGeometry(r,r,d,n).rotateZ(Math.PI/2),x,y,z,color)
 }
 function hub(x,y,z,r,count){
  for(const s of [-1,1]){
   axle(s*x,y,z,r,.045,0x393834,24)
   axle(s*(x+.024),y,z,r*.55,.042,0x625d50)
   for(let i=0;i<count;i++){
    const a=i*2*Math.PI/count
    axle(s*(x+.027),y+r*.79*Math.sin(a),z+r*.79*Math.cos(a),r*.105,.024,0xa39982,6)
   }
  }
 }
 function attach(){
  const mesh=new T.Mesh(mergeGeometries(parts),new T.MeshStandardMaterial({vertexColors:true,roughness:.48,metalness:.45}))
  mesh.castShadow=mesh.receiveShadow=true
  parent.add(mesh)
 }
 return {box,axle,hub,attach}
}

export function carrier(parent,mesh){
 coat(mesh,'carrier',`
  float dielectric=1.-smoothstep(.025,.11,diffuseColor.r);
  diffuseColor.rgb*=vec3(.56,.58,.61);
  if(p.y>1.46 && p.y<1.98 && dielectric>.75){
   diffuseColor.rgb=vec3(.013,.026,.034)+diffuseColor.rgb*.36;
   roughnessFactor=.17;
   metalnessFactor=.34;
  }else if(p.y<1.04 && dielectric>.5){
   roughnessFactor=.87;
   metalnessFactor=.025;
  }`)
 const {box,hub,attach}=fittings(parent)
 for(const z of [-1.394,1.53])hub(1.077,.503,z,.166,10)
 // Radiator screen, ribs, tow eyes and tread bars on the boarding steps.
 box(0,1.144,2.433,1.02,.304,.103,0x272621)
 for(let i=-10;i<=10;i++)box(.047*i,1.144,2.491,.011,.296,.016,0x605b4c)
 for(const y of [1.004,1.144,1.284])box(0,y,2.5,1.04,.018,.027,0x837860)
 for(const s of [-1,1]){
  box(s*.395,.741,2.507,.102,.118,.088,0x393a35)
  box(s*.395,.735,2.553,.051,.058,.012,0x141716)
  for(let i=-5;i<=5;i++)box(s*1.032,.477,.077*i,.164,.014,.029,0x595345)
 }
 attach()
}
