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

export function forklift(parent,mesh){
 coat(mesh,'forklift',`
  float paint=smoothstep(.04,.24,diffuseColor.r-diffuseColor.b);
  diffuseColor.rgb*=mix(vec3(.53,.54,.56),vec3(.39,.245,.131),paint);
  roughnessFactor=mix(.72,.46,paint);
  if(p.y>1.36 || (p.y<.72 && p.z<-.22 && p.z> -1.18)){
   diffuseColor.rgb=vec3(.014,.019,.023)+diffuseColor.rgb*.065;
  }
  if((p.z>.26 && p.y>.68) || p.z>.63){
   diffuseColor.rgb=mix(vec3(.012,.017,.021),vec3(.085,.09,.091),diffuseColor.r);
   roughnessFactor=.48;
   metalnessFactor=.62;
   if(p.z>1. && p.y<.19){
    diffuseColor.rgb+=.048*fleck+.016*sin(710.*p.x);
   }
  }
  if(p.y<.7 && abs(p.x)>.48 && paint<.2)roughnessFactor=.89;`)
 const {box,hub,axle,attach}=fittings(parent)
 hub(.766,.315,-1.549,.104,6)
 hub(.822,.354,.115,.125,8)
 // Twin rams, chrome pistons, chain guides, carriage and warning bands.
 for(const s of [-1,1]){
  // Cushioned industrial tires, steel step and counterweight cooling slots.
  for(const [x,y,z,r] of [[.623,.315,-1.551,.314],[.678,.354,.115,.352]]){
   axle(s*x,y,z,r,.272,0x242626,40)
   axle(s*(x+.136),y,z,r*.84,.015,0x303233,36)
   axle(s*(x+.148),y,z,r*.57,.021,0x835330,32)
   axle(s*(x+.159),y,z,r*.43,.016,0x363533,24)
  }
  box(s*.752,.948,-1.316,.027,.227,.389,0x222729)
  for(let i=0;i<6;i++)box(s*.77,.858+i*.036,-1.316,.017,.015,.377,0x57574c)
  box(s*.75,.735,-1.108,.025,.048,.81,0x332e2b)
  box(s*.654,.383,-.673,.222,.035,.531,0x363738)
  for(let i=0;i<9;i++)box(s*.666,.406,-.9+.056*i,.185,.015,.018,0x666158)
  box(s*.36,1.58,.473,.078,2.22,.112,0x232a30)
  box(s*.36,1.71,.532,.035,1.96,.009,0x737271)
  box(s*.254,1.03,.43,.082,1.26,.091,0x252729)
  box(s*.254,2.12,.43,.041,.98,.042,0xaaa9a1)
  box(s*.254,1.65,.43,.091,.064,.096,0x575759)
  box(s*.204,1.86,.484,.026,1.54,.026,0x292627)
  for(let i=0;i<28;i++)box(s*.204,1.17+i*.052,.486,.037,.021,.031,0x555452)
  for(let i=0;i<4;i++)box(s*.36,1.42+i*.047,.54,.062,.033,.009,i%2?0xd3a43d:0x1b2022)
 }
 box(0,2.603,.439,.784,.1,.143,0x323438)
 box(0,1.15,.551,1.06,.084,.061,0x323438)
 attach()
}

export function generator(parent,mesh){
 coat(mesh,'generator',`
  float enamel=smoothstep(.08,.34,diffuseColor.r-diffuseColor.b);
  diffuseColor.rgb*=mix(vec3(.42,.46,.52),vec3(.68,.47,.29),enamel);
  roughnessFactor=mix(.78,.51,enamel);
  if(p.y<.34 && abs(p.x)<.41){
   metalnessFactor=.54;
   roughnessFactor=.45;
  }`)
 const {box,hub,attach}=fittings(parent)
 hub(.592,.262,-.68,.095,5)
 for(const s of [-1,1]){
  // Rain hood slats stand proud of a recessed intake with a bolted frame.
  box(s*.452,.814,-.686,.024,.357,.493,0x302e25)
  for(let i=0;i<7;i++)box(s*.47,.671+i*.048,-.686,.033,.023,.438,0x99702d)
  for(const z of [-.296,-.086]){
   box(s*.454,.938,z,.026,.094,.049,0x343639)
   box(s*.47,.937,z,.014,.061,.024,0x949088)
  }
  for(const z of [-.899,-.47]){
   for(const y of [.656,.974])box(s*.469,y,z,.015,.02,.02,0xaea286)
  }
  box(s*.46,.555,-.188,.015,.046,.192,0x292b2a)
  box(s*.47,.555,-.188,.009,.029,.129,0xc8c5ae)
 }
 // Coupler support, clamp and dropped jack on the stationary drawbar.
 box(0,.295,.76,.169,.094,.136,0x464543)
 box(.091,.206,.76,.055,.384,.055,0x787673)
 box(.091,.017,.76,.14,.028,.111,0x383637)
 box(.124,.402,.76,.131,.022,.021,0x595656)
 attach()
}
