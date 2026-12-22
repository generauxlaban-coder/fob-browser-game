// Vehicle space in metres. Keep all five authored primitives, vertex
// colours and depth/shadow geometry. No additional draws or texture fetches.
const dust=`
 vec3 cell=floor(body*340.);
 vec3 hash3=fract(cell*.1031);
 hash3+=dot(hash3,hash3.yzx+33.33);
 float grit=fract((hash3.x+hash3.y)*hash3.z);
 float radiusTyre=length(vec2(body.y-.4365,abs(body.z)-1.82245));
`
const paint=dust+`
 float panelTone=body.z< -1.02?.91:body.z< -.11?1.04:body.z<1.14?.975:1.025;
 diffuseColor.rgb*=mix(1.,panelTone,smoothstep(.85,.96,abs(body.x)));
 // Broad polish mottle: real paint is never one flat colour across a whole
 // panel. A soft low-frequency drift keeps the blue from reading as a
 // moulded toy finish under the clearcoat.
 float mottle=.5+.5*sin(body.x*2.1+sin(body.z*1.7)*2.3)*sin(body.z*1.9+sin(body.y*2.6)*1.9);
 diffuseColor.rgb*=.962+.076*mottle;
 float skirt=1.-smoothstep(.65,1.17+.048*sin(17.*body.z),body.y);
 float arch=(1.-smoothstep(.46,.735,radiusTyre))*smoothstep(.86,.96,abs(body.x));
 float powder=max(skirt,arch)*(.024+.095*grit*grit);
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.33,.28,.22),powder);
 // Roll the light along the pressed belt line, including on planar doors.
 float belt=exp(-pow(abs(body.y-1.329)*14.,2.));
 diffuseColor.rgb*=.76+.52*belt+.21*smoothstep(.87,1.26,body.y);
 roughnessFactor+=powder+.019*(grit-.5);
 roughnessFactor+=.035*sin(body.x*640.)*sin(body.y*610.)*sin(body.z*660.);
 // Orange-peel frequency: a second, finer roughness term so highlights
 // break up the way they do on real clearcoat instead of sliding across
 // one uniform sheen.
 roughnessFactor+=.04*sin(body.x*2300.)*sin(body.y*2150.)*sin(body.z*2450.);

`
const sidewall=dust+`
 if(radiusTyre>.34 && radiusTyre<.451 && abs(body.x)>1.14 && body.y<.9){
  float theta=atan(body.y-.4365,abs(body.z)-1.82245);
  float rib=cos(142.*theta)*smoothstep(.38,.42,radiusTyre);
  float band=smoothstep(.349,.36,radiusTyre)*(1.-smoothstep(.384,.39,radiusTyre));
  diffuseColor.rgb*=1.15+.19*rib+.27*band+.14*cos(radiusTyre*450.);
  diffuseColor.rgb+=vec3(.018,.015,.012)*grit*grit;
  roughnessFactor-=.14*band;
 }
`
const optics=`
 if(body.y>1.44 && body.y<2.08){
  float band=smoothstep(1.49,1.98,body.y);
  diffuseColor.rgb*=.46+band*.59;
  roughnessFactor=.095;
 }

 if(body.z>2.875 && abs(abs(body.x)-.788)<.16 && abs(abs(body.y-1.1513)-.102)<.065){
  vec2 lens=vec2((abs(body.x)-.788)/.15,(abs(body.y-1.1513)-.102)/.066);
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
 if(blue){m.clearcoat=.52;m.clearcoatRoughness=.19}
 const fragment=blue?paint:['Rubber','Polymer'].includes(m.name)?sidewall:m.name==='Solar glass'?optics:dust+`
  // Brushed highlights on the lip and chromium bars, dark anodized spokes.
  if(body.y<.9 && radiusTyre<.342){
   roughnessFactor=.28+.08*grit;
  }else{
   roughnessFactor+=.039*grit;
  }
 `
 m.customProgramCacheKey=()=>original.name
 m.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 body;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nbody=position;')
  s.fragmentShader='varying vec3 body;\n'+s.fragmentShader.replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n'+fragment)
 }
 panel.material=m
}
