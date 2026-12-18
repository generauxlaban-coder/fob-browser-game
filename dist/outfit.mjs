import * as T from './three.module.min.js'
import {RoundedBoxGeometry} from './round.js'
import {mergeGeometries} from './merge.js'

// Batch the small fittings by joint, sharing geometry across people.
export function parts(){
 const shapes=[]
 function add(g,c,x,y,z,rx=0,ry=0,rz=0){
  if(g.index)g=g.toNonIndexed()
  g.rotateX(rx).rotateY(ry).rotateZ(rz).translate(x,y,z)
  const color=new T.Color(c),a=new Float32Array(g.attributes.position.count*3)
  for(let i=0;i<a.length;i+=3)color.toArray(a,i)
  g.setAttribute('color',new T.BufferAttribute(a,3))
  shapes.push(g)
 }
 const box=(c,x,y,z,w,h,d,r=0,...rot)=>add(r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d),c,x,y,z,...rot)
 const tube=(c,pts,r)=>add(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),pts.length*3,r,6,false),c,0,0,0)
 const cyl=(c,x,y,z,r,h,rx=0,rz=0,n=12)=>add(new T.CylinderGeometry(r,r,h,n),c,x,y,z,rx,0,rz)
 function mesh(roughness=.77,metalness=.08){
  const o=new T.Mesh(mergeGeometries(shapes),new T.MeshStandardMaterial({vertexColors:true,roughness,metalness}))
  o.receiveShadow=true
  return o
 }
 return {add,box,tube,cyl,mesh}
}
let fabric
function pattern(){
 if(fabric)return fabric
 const cv=document.createElement('canvas');cv.width=cv.height=512
 const ctx=cv.getContext('2d')
 let seed=2311
 function rnd(){seed=seed*16807%2147483647;return seed/2147483647}
 ctx.fillStyle='#b7ae96';ctx.fillRect(0,0,512,512)
 for(let n=0;n<800;n++){
  const x=rnd()*512,y=rnd()*512,size=2+rnd()**3*30
  ctx.fillStyle=['#534e44','#777b57','#c8bba0','#a89678','#98976d','#4b5340'][Math.floor(rnd()*6)]
  for(let k=0;k<15;k++){
   const a=x+(rnd()-.5)*size*2,b=y+(rnd()-.5)*size
   const w=(rnd()+.24)*size,h=w*(.21+rnd()*.45)
   for(const dx of [-512,0,512])for(const dy of [-512,0,512]){
    if(a+dx+w<0||a+dx-w>512||b+dy+w<0||b+dy-w>512)continue
    ctx.beginPath();ctx.ellipse(a+dx,b+dy,w,h,.3,0,Math.PI*2);ctx.fill()
   }
  }
 }
 const data=ctx.getImageData(0,0,512,512)
 for(let i=0;i<data.data.length;i+=4){
  const v=(rnd()-.5)*48+((i/4+Math.floor(i/2048))%2?11:-11)
  for(let k=0;k<3;k++)data.data[i+k]+=v
 }
 ctx.putImageData(data,0,0)
 fabric=new T.CanvasTexture(cv);fabric.wrapS=fabric.wrapT=T.RepeatWrapping;fabric.anisotropy=4
 return fabric
}
export function uniform(m,id){
 if(!['raven','jump','sand'].includes(id))return
 m.metalness=.055;m.roughness=.86
 m.customProgramCacheKey=()=> 'fieldkit-'+id
 m.onBeforeCompile=shader=>{
  shader.uniforms.cloth={value:pattern()}
  shader.vertexShader='varying vec3 rest;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nrest=position;')
  shader.fragmentShader='varying vec3 rest;uniform sampler2D cloth;\n'+shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
   vec3 dye=texture2D(cloth,vec2(rest.x+rest.z*.61,rest.y+rest.z*.32)*1.67).rgb;
   float sleeve=smoothstep(.19,.26,abs(rest.x));
   float clothMask=max(1.-smoothstep(.94,1.085,rest.y),sleeve*smoothstep(.93,1.04,rest.y));
   clothMask*=smoothstep(.19,.26,rest.y)*(1.-smoothstep(1.46,1.53,rest.y));
   clothMask*=1.-sleeve*(1.-smoothstep(.91,.99,rest.y));
   vec3 printColor=${id==='raven'?'vec3(dot(dye,vec3(.333)))*1.88':'dye*1.84'};
   diffuseColor.rgb*=mix(vec3(1.),printColor,clothMask*${id==='raven'?'.69':'.95'});
   ${id==='sand'?'if(rest.y<.955&&abs(rest.x)>.284)diffuseColor.rgb*=vec3(.13,.16,.18);':''}
  `)
 }
}
const cache=new Map()
function build(id,style){
 const helmet=parts(),vest=parts(),sand=id==='sand',jump=id==='jump'
 const dark=0x191c1c,rim=0x383a35,metal=0x848578,cloth=[0x3a3c3e,0x9b835d,0x565b38][style]
 const edge=[0x626665,0xc5ac81,0x868863][style]
 const {box:b,tube,cyl}=helmet,offset=jump?.066:sand?-.016:0
 for(const j of [-1,1]){
  b(dark,j*.132,1.721,offset,.049,.119,.102,.023)
  b(cloth,j*.156,1.726,offset,.029,.089,.079,.014)
  b(rim,j*.169,1.726,offset,.009,.065,.049,.004)
  b(rim,j*.138,1.796,offset,.02,.034,.183,.007,.04)
  for(let i=-3;i<=3;i++)b(dark,j*.149,1.797,offset+i*.021,.006,.017,.011)
  for(const k of [-1,1])cyl(metal,j*.154,1.795,offset+k*.072,.006,.01,0,Math.PI/2)
  tube(dark,[[j*.161,1.702,offset],[j*.172,1.76,offset-.02],[j*.145,1.806,offset-.05]],.005)
  b(cloth,j*.077,1.867,offset-.056,.065,.019,.111,.006,.39,0,-j*.42)
 }
 tube(dark,[[.16,1.71,offset],[.15,1.65,offset+.077],[.09,1.632,offset+.128],[.037,1.637,offset+.143]],.005)
 b(rim,.033,1.637,offset+.143,.046,.023,.023,.009)
 if(id!=='raven'){
  b(dark,0,1.829,offset+.149,.082,.075,.018,.006,.19)
  b(cloth,0,1.83,offset+.159,.048,.045,.013,.003,.19)
  b(rim,0,1.831,offset+.167,.03,.027,.006)
 }
 if(jump){
  for(const j of [-1,1]){
   b(dark,j*.05,1.713,.181,.103,.053,.028,.014,0,j*.35,j*.08)
   b(0x282b28,j*.05,1.713,.192,.094,.044,.022,.011,0,j*.35,j*.08)
   b(0xb28c50,j*.05,1.726,.203,.078,.003,.003,0,0,j*.35,j*.08)
  }
 }
 const {box,cyl:button,tube:cord}=vest
 const z=jump?.292:sand?.222:.216,y=jump?1.207:1.225
 for(const j of [-1,1]){
  const a=j*.158
  cord(cloth,[[a,1.35,z-.054],[a,1.48,.126],[a,1.547,.024],[a,1.485,-.136]],.024)
  box(dark,a,1.463,.149,.06,.057,.018,.005)
  box(edge,a,1.465,.161,.044,.029,.009)
  box(dark,a,1.465,.168,.028,.009,.005)
  box(cloth,j*.137,1.018,.113,.091,.119,.134,.012)
  box(edge,j*.137,1.046,.182,.087,.025,.009)
  button(dark,j*.137,1.027,.19,.009,.008,Math.PI/2)
 }
 box(cloth,0,y,z-.065,.319,.177,.112,.019)
 for(let k=-1;k<=1;k++){
  const x=k*.105,v=z-Math.abs(k)*.009
  box(dark,x,y+.039,v-.022,.084,.198,.055,.006)
  box(cloth,x,y,v,.101,.171,.059,.01)
  for(let l=-1;l<=1;l++)box(edge,x,y+l*.043,v+.032,.095,.016,.008)
  box(rim,x,y+.025,v+.039,.026,.125,.008)
  box(dark,x,y-.018,v+.046,.038,.037,.013,.004)
  box(edge,x,y-.017,v+.054,.019,.012,.005)
  cord(dark,[[x-.032,y+.086,v+.023],[x,y+.147,v+.004],[x+.032,y+.086,v+.023]],.004)
 }
 const badge=jump?.205:sand?.176:.153
 box(dark,0,1.44,badge,.178,.066,.018,.004)
 for(let i=-1;i<=1;i++)box(0xddd6b8,i*.03,1.44,badge+.011,.016,.04,.003,0,0,0,-.35)
 cord(dark,[[.15,1.5,.13],[.186,1.41,.17],[.183,1.301,z-.02],[.148,1.268,z+.013]],.006)
 const back=jump?-.292:-.214
 box(cloth,0,1.31,back+.032,.31,.337,.12,.022)
 for(let k=-2;k<=2;k++){
  box(edge,0,1.31+k*.048,back-.028,.286,.026,.009)
  for(let i=-2;i<=2;i++)box(rim,i*.053,1.31+k*.048,back-.034,.006,.025,.005)
 }
 for(let k of [-1,1]){
  box(rim,k*.116,1.31,back-.039,.03,.317,.009)
  box(dark,k*.116,1.36,back-.044,.044,.055,.018,.004)
 }
 const head=helmet.mesh(.55,.24),body=vest.mesh()
 weathering(head.material,true);weathering(body.material,false)
 return {head,body}
}
export function appearance(s,i){
 return (s.vests?.[i]??s.uniforms?.[i]??i%3)+(s.headsets?.[i]===false?3:0)
}
export function dress(rig,id,look){
 if(!['raven','jump','sand'].includes(id))return
 const style=look===undefined?['raven','sand','jump'].indexOf(id):look%3
 const key=id+style
 if(!cache.has(key))cache.set(key,build(id,style))
 const kit=cache.get(key),head=look>=3?new T.Group():kit.head.clone(),body=kit.body.clone()
 for(const [mesh,bone] of [[head,rig.neck],[body,rig.spine]]){
  mesh.position.copy(bone.origin).negate()
  bone.add(mesh)
 }
 return {head,body}
}

// Object-space grain keeps the finish stable as a piece moves.
export function weathering(material,metal){
 material.customProgramCacheKey=()=>metal?'oxide':'webbing'
 material.onBeforeCompile=shader=>{
  shader.uniforms.weave={value:pattern()}
  shader.vertexShader='varying vec3 surfacePoint;varying vec3 localN;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nsurfacePoint=position;localN=normal;')
  shader.fragmentShader='uniform sampler2D weave;varying vec3 surfacePoint;varying vec3 localN;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec2 st=surfacePoint.xy+surfacePoint.z*vec2(.78,-.58);
   vec3 fabric=texture2D(weave,st*3.13).rgb;
   float fleck=texture2D(weave,st*13.5).r;
   float bevel=1.-max(max(abs(localN.x),abs(localN.y)),abs(localN.z));
   diffuseColor.rgb*=${metal?'vec3(.8+.34*fabric.r)':'(.36+fabric*1.12)'};
   diffuseColor.rgb+=max(0.,bevel)*fleck*${metal?'.65':'.18'};
  `)
 }
}
