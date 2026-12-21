import {footprint,helicopter} from './vehicle-bounds.mjs'
import * as T from './three.module.min.js'
import {batch} from './material.mjs'
export function aviation({base,parent,truck,cam,B,rod,put,group,wire,flare,decal,mat,cool,hot,ruby,glass,dark,steel,white,yellow,red,barrier,blocks,setParent}){
const PI=Math.PI,{sin,cos}=Math
// Satin maritime grey, fine polyurethane topcoat and salt at panel joins.
const navy=new T.MeshStandardMaterial({color:0x616d70,roughness:.65,metalness:.23,envMapIntensity:.51})
navy.onBeforeCompile=shader=>{
 shader.vertexShader='varying vec3 skinPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nskinPoint=position;')
 shader.fragmentShader='varying vec3 skinPoint;\n'+shader.fragmentShader.replace('#include <roughnessmap_fragment>',`
  #include <roughnessmap_fragment>
  vec3 p=skinPoint;
  float salt=sin(72.*p.z+sin(p.y*13.))*sin(19.*p.x+7.*p.y);
  float tide=smoothstep(.4,1.95,p.y);
  float seam=abs(fract((p.z+.22)*1.45)-.5);
  float edge=1.-smoothstep(.002,.007+fwidth(seam),seam);
  diffuseColor.rgb*=.74+.31*tide+.025*salt-.32*edge;
  roughnessFactor+=.042*salt+.08*edge;
 `)
}
const carbon=mat('@metal_plate',0x3c4448,.78,.08)
const rim=new T.MeshStandardMaterial({color:0x343e41,roughness:.53,metalness:.51})
const sphere=new T.SphereGeometry(1,12,8)
function ell(c,x,y,z,w,h,d){let m=put(sphere,c,x,y,z);m.scale.set(w,h,d);return m}
function patch(m,points){let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(points.flat(),3));let idx=[],uv=[]
for(let i=0;i<points.length;i++){if(i>=2)idx.push(0,i-1,i);uv.push(i==1||i==2?1:0,i>1?1:0)}
g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();m.side=T.DoubleSide;return put(g,m,0,0,0)}
function hull(m,sections,n=24,k=.8){
 let points=[],uv=[],idx=[];let value=t=>Math.sign(t)*Math.pow(Math.abs(t),k)
 for(let [i,[z,y,width,h]] of sections.entries())for(let j=0;j<=n;j++){
 let a=2*PI*j/n;points.push(width*value(cos(a)),y+h*value(sin(a)),z);uv.push(j/n,z*.31)
 if(i>0&&j){let id=i*(n+1)+j;idx.push(id-n-2,id-n-1,id-1,id-1,id-n-1,id)}}
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return put(g,m,0,0,0)
}
function wheel(x,y,z,r,w,spokes){
 let i=Math.sign(x)
 let tire=put(new T.TorusGeometry(.755*r,.247*r,10,40),carbon,x,y,z);tire.rotation.y=PI/2;tire.scale.z=w/(r*.5)
 rod(dark,[x-w*.42,y,z],[x+w*.42,y,z],r*.62,r*.62,32)
 let fx=x+i*w*.52;rod(steel,[x,y,z],[fx,y,z],r*.21,r*.21,16)
 let rim=put(new T.TorusGeometry(r*.561,.024,5,32),steel,fx,y,z);rim.rotation.y=PI/2
 for(let j=0;j<spokes;j++){let a=2*PI*j/spokes;rod(steel,[fx,y,z],[fx,y+r*.57*cos(a),z+r*.57*sin(a)],r*.053)}
 for(let j=0;j<36;j++){let a=2*PI*j/36;B(carbon,x,y+r*cos(a),z+r*sin(a),w*.91,.024,r*.107).rotation.x=a}
}
const heli=group(-43,.004,-3,base);heli.rotation.y=1.05;setParent(heli)
hull(navy,[[-10.09,2.31,.05,.08],[-9.84,2.31,.177,.23],[-6,2.05,.37,.412],[-3.85,1.89,.55,.6],[-2.57,1.79,1.04,1.02],[-1.76,1.704,1.16,1.205],[1.28,1.66,1.145,1.19],[2.33,1.39,1.11,.49],[3.18,1.235,1.008,.526],[3.8,1.2,.732,.45],[4.27,1.242,.338,.282],[4.32,1.23,.02,.04]],32,.71)
ell(navy,0,2.76,-.58,1.125,.62,2.64)
const windowMat=new T.MeshPhysicalMaterial({color:0x203947,roughness:.125,metalness:.36,clearcoat:.44,clearcoatRoughness:.1,envMapIntensity:1.24})
// Faceted paired windscreens. The centre pillar, eyebrow, seals and
// lower sill meet the same vertices rather than floating on a glass dome.
for(const i of [-1,1]){
 const top=[0,2.772,2.79],corner=[i*.894,2.696,2.634],foot=[i*.93,1.687,3.41],sill=[0,1.694,3.792]
 const rear=[i*1.202,2.52,2.481],low=[i*1.17,1.59,2.522]
 patch(windowMat,[top,corner,foot,sill])
 patch(windowMat,[corner,rear,low,foot])
 patch(navy,[sill,foot,[i*.68,1.37,3.99],[0,1.47,4.21]])
 patch(navy,[foot,low,[i*1.08,1.07,2.51],[i*.77,1.17,3.72],[i*.68,1.37,3.99]])
 patch(navy,[top,corner,rear,[i*1.152,2.72,1.29],[0,3.1,1.32]])
 for(const [a,b] of [[top,corner],[corner,foot],[foot,sill],[rear,corner],[foot,low],[low,rear]])rod(rim,a,b,.037)
 rod(carbon,[i*.44,1.679,3.655],[i*.608,2.038,3.324],.017)
 rod(carbon,[i*.34,1.984,3.463],[i*.819,2.064,3.22],.019)
}
rod(rim,[0,2.772,2.79],[0,1.694,3.792],.047)
ell(navy,0,1.122,3.59,.832,.407,.757);ell(carbon,0,.726,3.89,.259,.27,.25);ell(glass,0,.729,4.11,.153,.133,.081)
for(let i of [-1,1]){
 let x=i*1.179
 // segmented sliding doors, window seals, steps and handrails
 B(navy,x,1.616,-.19,.082,1.795,2.734,.038)
 for(let j of [-1,1]){
 let z=j*.684-.192
 B(carbon,x*1.035,1.963,z,.067,.815,1.117,.027)
 B(windowMat,x*1.065,1.966,z,.038,.701,1.023,.018)
 B(steel,x*1.025,1.438,z+.465,.038,.049,.163)
 B(dark,x*1.013,1.617,z-.64,.026,1.801,.027)
 for(let l=0;l<12;l++)B(steel,x*1.036,.79,z-.57+.104*l,.013,.018,.018)
 }
 B(dark,x*1.018,2.536,-.19,.116,.091,2.858)
 B(navy,x,1.21,1.96,.126,.848,1.28,.052)
 B(windowMat,x,2.05,1.938,.125,.91,1.22,.055)
 for(let z of [1.315,2.557])rod(dark,[x*1.064,1.35,z],[x*.922,2.794,z],.071)
 // Recessed door tracks, emergency release, hinges and entry step.
 B(rim,x*1.055,.88,1.958,.028,.027,1.16)
 B(rim,x*1.055,1.47,1.63,.038,.092,.25,.009)
 B(steel,x*1.073,1.476,1.63,.034,.03,.203)
 for(const y of [1.02,1.42])B(steel,x*1.058,y,2.46,.058,.092,.124)
 for(const y of [.69,2.43])B(rim,x*1.04,y,-.17,.048,.039,2.78)
 for(const z of [-1.334,.971]){
  for(const y of [.98,1.29])rod(rim,[x*1.034,y,z],[x*1.12,y,z],.018)
  rod(steel,[x*1.12,.98,z],[x*1.12,1.29,z],.016)
 }
 B(yellow,x*1.038,1.385,-1.35,.026,.052,.18)
 B(rim,x*1.097,.436,-.26,.167,.034,2.12)
 for(let j=0;j<17;j++)B(steel,x*1.1,.456,-1.205+j*.118,.15,.009,.018)
 rod(steel,[i*.91,.43,-1.29],[i*1.36,.43,-1.29],.036);rod(steel,[i*.9,.43,.76],[i*1.36,.43,.76],.036)
 rod(steel,[i*1.36,.43,-1.29],[i*1.36,.43,.76],.038)
 // Turboshaft nacelles
 ell(navy,i*.91,2.847,-.81,.54,.46,1.865)
 rod(navy,[i*.984,2.9,-2.15],[i*1.12,2.93,.574],.476,.389,24)
 rod(carbon,[i*1.119,2.93,.583],[i*1.12,2.93,.61],.323,.322,24)
 rod(steel,[i*1.119,2.93,.59],[i*1.12,2.93,.84],.134,.039)
 for(let n=0;n<15;n++)rod(dark,[i*1.12,2.93,.616],[i*1.12+.335*cos(n*.419),2.93+.333*sin(n*.419),.617],.019)
 rod(steel,[i*1.035,2.93,-2.23],[i*1.435,2.91,-3.016],.412,.291,18)
 rod(carbon,[i*1.43,2.91,-3.01],[i*1.46,2.91,-3.05],.237,.223,18)
 for(let j=0;j<8;j++)B(dark,i*1.446,2.86,-1.57+j*.121,.019,.277,.059).rotation.x=.26
 rod(steel,[x*.63,1.323,1.412],[i*1.605,.392,1.4],.1)
 rod(navy,[x,.88,2.51],[i*1.61,.388,1.4],.064)
 wheel(i*1.62,.379,1.392,.372,.236,7)
 rod(dark,[i*.98,1.22,-1.72],[i*1.75,1.425,-1.72],.08)
 ell(i===1?ruby:cool,i*1.78,1.44,-1.72,.072,.052,.073)
 B(navy,i*.9,2.53,-8.66,2.1,.073,.67).rotation.z=i*.08
 B(yellow,i*1.861,2.61,-8.66,.103,.073,.67)
}
// Swashplate control links and blade roots.
for(let k=0;k<4;k++){
 const a=k*PI/2
 rod(steel,[.41*cos(a),3.19,.41*sin(a)],[.29*cos(a+.31),3.93,.29*sin(a+.31)],.034)
}
rod(steel,[0,1.6,-6.98],[0,.24,-7.71],.088);rod(navy,[0,1.79,-8.3],[0,.24,-7.71],.069)
wheel(.122,.232,-7.7,.23,.15,5)
patch(navy,[[0,2.19,-10.04],[0,2.16,-8.88],[0,4.52,-9.79],[0,4.61,-10.39]])
rod(navy,[0,2.36,-9.71],[0,4.45,-10.06],.34,.167)
rod(steel,[-.45,4.28,-10],[.39,4.28,-10],.11)
rod(dark,[0,2.98,0],[0,4.076,0],.151)
for(let y of [3.49,3.71,3.99])rod(steel,[0,y,0],[0,y+.072,0],.374,.379,20)
let rotor=group(0,4.04,0,heli),tail=group(.45,4.28,-10,heli)
for(let i=0;i<4;i++){
 let b=group(0,0,0,rotor);b.rotation.y=i*PI/2;setParent(b)
 rod(steel,[0,0,0],[1.11,.03,0],.077)
 B(carbon,4.378,-.019,0,6.74,.052,.453).rotation.z=-.016
 B(white,7.54,-.074,0,.113,.058,.459)
 B(carbon,7.973,-.12,.12,.64,.053,.431).rotation.y=-.403
 let t=group(0,0,0,tail);t.rotation.x=i*PI/2;setParent(t)
 B(dark,0,.818,0,.047,1.594,.202);B(yellow,0,1.443,0,.05,.11,.204)
}
setParent(heli);rod(dark,[0,2.07,-5.07],[0,3.26,-5.45],.022)
decal('72',1.303,1.134,-.74,.47,.329,'#b7baa1','',PI/2,heli)
decal('72',-1.303,1.134,-.74,.47,.329,'#b7baa1','',-PI/2,heli)
footprint(blocks,heli,helicopter)
batch(heli)
setParent(parent);return t=>{rotor.rotation.y=.37+.12*t;tail.rotation.x=-.66*t}
}
