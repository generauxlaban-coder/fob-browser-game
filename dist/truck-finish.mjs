// Vehicle space in metres. Keep all five authored primitives, vertex
// colours and depth/shadow geometry. No additional draws or texture fetches.
const dust=`
 vec3 cell=floor(body*340.);
 vec3 hash3=fract(cell*.1031);
 hash3+=dot(hash3,hash3.yzx+33.33);
 float grit=fract((hash3.x+hash3.y)*hash3.z);
 float radiusTyre=length(vec2(body.y-.378,abs(body.z)-1.7));
`
const paint=dust+`
 float panelTone=body.z< -1.02?.91:body.z< -.11?1.04:body.z<1.14?.975:1.025;
 diffuseColor.rgb*=mix(1.,panelTone,smoothstep(.85,.96,abs(body.x)));
 float skirt=1.-smoothstep(.44,.91+.048*sin(17.*body.z),body.y);
 float arch=(1.-smoothstep(.43,.55,radiusTyre))*smoothstep(.86,.96,abs(body.x));
 float powder=max(skirt,arch)*(.055+.19*grit*grit);
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.33,.28,.22),powder);
 roughnessFactor+=powder+.019*(grit-.5);
 roughnessFactor+=.035*sin(body.x*640.)*sin(body.y*610.)*sin(body.z*660.);

`
const sidewall=dust+`
 if(radiusTyre>.221 && radiusTyre<.382 && abs(body.x)>.968 && body.y<.77){
  float theta=atan(body.y-.378,abs(body.z)-1.7);
  float rib=cos(142.*theta)*smoothstep(.31,.35,radiusTyre);
  float band=smoothstep(.241,.25,radiusTyre)*(1.-smoothstep(.302,.308,radiusTyre));
  diffuseColor.rgb*=1.15+.19*rib+.27*band+.14*cos(radiusTyre*450.);
  diffuseColor.rgb+=vec3(.018,.015,.012)*grit*grit;
  roughnessFactor-=.14*band;
 }
`
const optics=`
 if(body.z>2.772 && abs(abs(body.x)-.774)<.147 && abs(body.y-.917)<.088){
  vec2 lens=vec2(abs(abs(body.x)-.774)-.073,body.y-.917)/.072;
  float r2=dot(lens,lens);
  float facets=.62+.22*cos(29.*lens.x)+.16*cos(26.*lens.y);
  float reflector=(.31+.22*lens.y+.19*facets)*(1.-smoothstep(.68,1.45,r2)*.77);
  float glint=exp(-94.*pow(abs(lens.y+.31-.24*lens.x),2.));
  diffuseColor.rgb=vec3(.84,.92,1.)*(reflector+.32*glint);
  roughnessFactor=.16;
 }
`
export function truckFinish(T,panel){
 const original=panel.material
 const blue=original.name==='Marine blue'
 const m=blue?T.MeshStandardMaterial.prototype.copy.call(new T.MeshPhysicalMaterial(),original):original.clone()
 if(blue){m.clearcoat=.31;m.clearcoatRoughness=.24}
 const fragment=blue?paint:['Rubber','Polymer'].includes(m.name)?sidewall:optics
 m.customProgramCacheKey=()=>original.name
 m.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 body;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nbody=position;')
  s.fragmentShader='varying vec3 body;\n'+s.fragmentShader.replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n'+fragment)
 }
 panel.material=m
}
