import {archive,watchLog} from './reference.mjs'
import {finishType,finish,variant,finishUV} from './finishes.mjs'
import {officeDetails} from './service.mjs'
import {coast} from './coast.mjs'
import {command} from './command.mjs'
import * as T from './three.module.min.js'
import {texture} from './weather.mjs'
import {batch,unite,sharedCaster} from './material.mjs'
import {RoundedBoxGeometry} from './round.js'
import {aviation} from './vehicles.mjs'
import {buildCampus} from './campus.mjs'
import {nudge} from './placement.mjs'
const p=Math.PI,sin=Math.sin,cos=Math.cos,abs=Math.abs
let seed=7614;function rnd(){seed=seed*16807%2147483647;return seed/2147483647}
const maps={},fetchMap=(n,lin=false)=>maps[n]??=texture(n,lin)
export function station({s,base,scene,r,blocks,prop,group,skyTime,truck,cam,captain,coins}){
const yard=group(0,0,0,base),set=group(0,0,0,yard)
let parent=set
function mat(n,c,roughness=.78,metalness=.04){
 const type=finishType(n,c)
 let url=type?'finishes/'+type:n[0]==='@'?'materials/'+n.slice(1):'ridge/'+n
 let m=new T.MeshStandardMaterial({map:fetchMap(url+'_diff.jpg'),normalMap:fetchMap(url+'_nor_gl.jpg',true),color:c,normalScale:new T.Vector2(.72,.72),roughness,metalness,envMapIntensity:.26})
 if(type){m.roughnessMap=fetchMap(url+'_rough.jpg',true);finish(m,type,n)}
 return m}
const brick=mat("brick_wall_02",0xb1a697),block=mat("concrete_wall_004",0xe7e7da),plaster=mat("plastered_wall_02",0xaeaf9e),deck=mat("concrete_floor_02",0xadaea9)
let concrete=mat('concrete_panels',0xbac3ca),soot=mat('chipped_concrete',0x535b60),cement=mat('chipped_concrete',0xd0ccc1),dark=mat('@grey_plaster',0x303537,.51,.45),steel=mat('rolled',0x889092),yellow=mat('chipped_concrete',0xff9522),red=mat('@grey_plaster',0xbe3f21),clad=mat('@corrugated_iron_02',0x959684,.65,.21),roof=mat('@corrugated_iron_02',0x555f67),wood=mat('@wood_table_worn',0xbaa186),oak=mat('@old_wood_floor',0xcbb8a5),blue=mat('@grey_plaster',0x374751),white=mat('@grey_plaster',0xeeeeeb),rock=mat('rock_face_03',0x747474),rust=mat('@green_metal_rust',0x98988b),canvas=mat('@fabric_leather_01',0x706a47,.9,0),crate=mat('@green_metal_rust',0x7d8069,.6,.32)
const luminous=c=>new T.MeshBasicMaterial({color:c}),hot=luminous(0xffe0a1),cool=luminous(0xe5fbff),ruby=luminous(0xff2707)
// Break up long repeated walls with vertical dirt streaks, roof runoff
// and splash around the plinth. Share a single low-frequency texture.
const patina=fetchMap("ridge/cracked_concrete_02_diff.jpg")
for(const m of [brick,block,plaster]){
 m.onBeforeCompile=sh=>{
  sh.uniforms.patina={value:patina}
  sh.vertexShader='varying vec3 masonry;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nmasonry=position;')
  sh.fragmentShader='varying vec3 masonry;uniform sampler2D patina;\n'+sh.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
  vec2 grain=vec2(masonry.x+masonry.z*.91,masonry.y*.38+masonry.z*.022);
  float dirt=texture2D(patina,grain*.134).g;
  float low=1.-smoothstep(.08,.78+dirt,masonry.y);
  float vertical=1.-abs((vec4(normalize(vNormal),0.)*viewMatrix).y);
  float runoff=smoothstep(3.03,3.61,masonry.y)*(1.-smoothstep(3.62,4.18,masonry.y));
  diffuseColor.rgb*=mix(vec3(1.),vec3(.88+.65*dirt)*(1.-runoff*.21)*mix(vec3(1.),vec3(.676,.64,.574),low),vertical);
  `).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
  // The patina was diffuse-only: the wall's sheen stayed constant, so long
  // walls still answered light uniformly. Let the same dirt field drive
  // roughness, rougher where grime and runoff sit, cleaner between.
  roughnessFactor*=.86+.28*dirt;
  `)
 }
}
const glass=new T.MeshStandardMaterial({map:fetchMap('materials/grey_plaster_diff.jpg'),normalMap:fetchMap('materials/grey_plaster_nor_gl.jpg',true),normalScale:new T.Vector2(.15,.15),color:0x395260,metalness:.83,roughness:.12,envMapIntensity:1.7})
function put(geo,m,x,y,z,par=parent){
 let o=new T.Mesh(geo,m);o.position.set(x,y,z);o.receiveShadow=true;o.castShadow=!!m.isMeshStandardMaterial;par.add(o);return o}
const geoLib={}
function B(m,x,y,z,w,h,d,b=0){
 const type=m.userData.finish,index=type?variant(x,y,z):0
 let key=[w,h,d,b,type,index,m===block?1:m===brick?2:0].join(',')
 if(!geoLib[key]){
 let g=b?new RoundedBoxGeometry(w,h,d,2,b):new T.BoxGeometry(w,h,d),u=g.attributes.uv
 if(type)finishUV(u,type,index,w,h,d)
 else for(let j=0;j<u.count;j++){let f=Math.floor(j*6/u.count);u.setXY(j,u.getX(j)*Math.max(.055,(f<2?d:w)/(m===block?1.72:m===brick?2.04:3.5)),u.getY(j)*Math.max(.055,(f===2||f===3?d:h)/(m===block?1.72:m===brick?2.04:3.5)))}
 geoLib[key]=g}
 let o=put(geoLib[key],m,x,y,z);if(Math.min(w,h,d)<.04)o.castShadow=false;return o}
function rod(m,a,b,r,t=r,k=8){
 const u=new T.Vector3(...a),v=new T.Vector3(...b),o=put(new T.CylinderGeometry(t,r,u.distanceTo(v),k),m,...u.clone().lerp(v,.5).toArray())
 if(m.userData.finish==='rolled'){
  const uv=o.geometry.attributes.uv
  for(let j=0;j<uv.count;j++)uv.setXY(j,uv.getX(j)*p*(r+t)/.72,uv.getY(j)*u.distanceTo(v)/.72)
 }
 o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.sub(u).normalize());o.castShadow=r>.045;return o}
function wire(pts,w=.023,m=dark){let path=new T.CatmullRomCurve3(pts.map(a=>new T.Vector3(...a)));let obj=put(new T.TubeGeometry(path,24,w,5,false),m,0,0,0);obj.castShadow=false;return obj}
function decal(text,x,y,z,w,h,fg='#eee9d3',bg='',ry=0,par=parent){
 let c=document.createElement('canvas');c.width=w>3?768:512;c.height=Math.min(640,Math.max(44,Math.round(c.width*h/w)))
 let ctx=c.getContext('2d');ctx.scale(c.width/1024,1);if(bg){ctx.fillStyle=bg;ctx.fillRect(0,0,1024,c.height)}
 // Preserve the lettering's aspect ratio within a small mounting margin.
 ctx.fillStyle=fg;ctx.font='bold 200px Arial';ctx.textAlign='center'
 const width=ctx.measureText(text).width
 const sy=c.height*.00568,sx=Math.min(960/width,sy*1024/c.width*1.22)
 ctx.translate(512,c.height*.9);ctx.scale(sx,sy);ctx.fillText(text,0,0)
 ctx.setTransform(c.width/1024,0,0,1,0,0)
 // Consume the original random sequence so later prop placement stays identical.
 // Printed boards have opaque backing even in worn areas. Only loose letters need alpha.
 if(bg)ctx.fillStyle=bg
 else ctx.globalCompositeOperation='destination-out'
 for(let i=0;i<1200;i++){
  ctx.globalAlpha=.035+.18*rnd();ctx.fillRect(rnd()*1024,rnd()*c.height,rnd()*3,rnd()*c.height*.005)
 }
 let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=bg?1:8
 let m=new T.MeshBasicMaterial({map:t,transparent:!bg,depthWrite:!!bg,opacity:bg?1:.98})
 let o=put(new T.PlaneGeometry(w,h),m,x,y,z,par);o.rotation.y=ry;return o}
function halo(){
 let a=document.createElement('canvas');a.width=a.height=128;let c=a.getContext('2d'),g=c.createRadialGradient(64,64,0,64,64,64);for(let [k,v] of [[0,1],[.053,.74],[.18,.32],[.43,.097],[1,0]])g.addColorStop(k,'rgba(255,255,255,'+v+')');c.fillStyle=g;c.fillRect(0,0,128,128);return new T.CanvasTexture(a)}
let glow=halo(),flares=[]
function flare(x,y,z,w,h,color,power=.72,par=parent){
 let m=new T.SpriteMaterial({map:glow,color,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,fog:false})
 let o=new T.Sprite(m);o.scale.set(w,h,1);o.position.set(x,y,z);par.add(o);flares.push([o,power]);return o}
function barrier(x,z,w,d){blocks.push({x,z,w,d,o:base})}
function fence(x,y,z,len,ang=0){
 let end=[x+len*cos(ang),z+len*sin(ang)]
 for(let i=0;i<=Math.ceil(len/1.55);i++){let j=len*i/Math.ceil(len/1.55);rod(dark,[x+j*cos(ang),y,z+j*sin(ang)],[x+j*cos(ang),y+1,z+j*sin(ang)],.028)}
 for(let l of [.45,.97])rod(l>.5?steel:dark,[x,y+l,z],[end[0],y+l,end[1]],.029)
}
function tower(x,z,ht,siz){
 let idx=0
 for(let a of [-1,1])for(let b of [-1,1]){
 let corner=(u,v,h)=>[x+u*siz*(1-.75*h/ht),h,z+v*siz*(1-.75*h/ht)]
 barrier(x+a*siz,z+b*siz,.26,.26);rod(steel,corner(a,b,0),corner(a,b,ht),.134,.057)
 for(let j=0;j<10;j++){let y=j*ht/10,up=y+ht/10,m=j>=7&&j%2?red:dark
 let [c,d]=a===b?[-a,b]:[a,-b]
 rod(m,corner(a,b,y),corner(c,d,up),.047)
 rod(m,corner(c,d,y),corner(a,b,up),.043)
 rod(m,corner(a,b,up),corner(c,d,up),.055)}
 B(dark,x,ht*.71,z,2.32,.19,2.32)
 if(idx++%2)rod(steel,[x+a*.82,ht*.8,z],[x+a*.82,ht*.98,z],.16)}
 rod(dark,[x,ht,z],[x,ht+2.17,z],.06,.026);B(ruby,x,ht+2.21,z,.18,.24,.18)
 return flare(x,ht+2.22,z,2.4,2.4,0xff240d,.94)
}
function dish(x,y,z,size,ang){
 let mast=group(x,y,z,parent);mast.rotation.set(-.54,ang,0,'YXZ')
 let keep=parent;parent=mast
 let g=new T.SphereGeometry(size,32,10,0,2*p,0,.98);g.rotateX(-p/2);g.translate(0,0,size)
 let m=white;m.side=T.DoubleSide;put(g,m,0,0,0).scale.z=.49
 let ring=put(new T.TorusGeometry(size*.835,.032,5,40),steel,0,0,size*.217)
 for(let i=0;i<4;i++)rod(steel,[cos(i*p/2)*size*.8,sin(i*p/2)*size*.8,size*.22],[0,0,size*.68],.024)
 rod(steel,[0,0,size*.67],[0,0,size*.79],size*.081)
 batch(mast);parent=keep;rod(steel,[x,y-1.7*size,z],[x,y,z],size*.103)
}
// fractured rock ridgelines
function fract(x){return x-Math.floor(x)}
function hash(x,y){return fract(sin(x*127.1+y*311.7)*43758.5453)}
function noise(x,y){let a=Math.floor(x),b=Math.floor(y),u=fract(x),v=fract(y);return (hash(a,b)*(1-u)+hash(a+1,b)*u)*(1-v)+(hash(a,b+1)*(1-u)+hash(a+1,b+1)*u)*v}
let terrain=new T.PlaneGeometry(396,396,162,162);terrain.rotateX(-p/2)
let at=terrain.attributes.position
function height(x,z){
 // Excavate only the extended rifle lane through the hillside.
 if(z< -49&&z> -132&&x>=46&&x<=64)return -5
 let dist=Math.hypot(x,z),baseY=0
 for(let k=1;k<=32;k*=2)baseY+=(.7-abs(noise(x*k/34,z*k/34)-.5)*1.7)/k
 return -5+T.MathUtils.smoothstep(x,-70,-45)*T.MathUtils.smoothstep(dist,83,142)*(13+39*baseY+11*cos(Math.atan2(x,z)*7))
}
let colors=[]
for(let i=0;i<at.count;i++){
 let x=at.getX(i),z=at.getZ(i),y=height(x,z)
 at.setY(i,y);let v=.46+T.MathUtils.smoothstep(y,10,27)*2.0
 colors.push(.92*v,v,1.04*v)}
terrain.computeVertexNormals();terrain.setAttribute('color',new T.Float32BufferAttribute(colors,3));rock.vertexColors=true;rock.map.repeat.set(11,11);rock.normalMap.repeat.set(11,11)
let mountains=put(terrain,rock,0,0,0);mountains.castShadow=false
let a=[],uvs=[],indices=[],tree=fetchMap('ridge/firs.webp')
for(let i=0;i<1390;i++){
 let u=rnd()*2*p,l=55+rnd()*70,x=l*sin(u),z=l*cos(u);if(abs(x)<69&&abs(z)<57)continue
 let y=Math.max(-1.4,height(x,z)-1.2),h=8+rnd()*14,k= Math.floor(rnd()*3)/3
 if(x< -67||z< -49&&x>42&&x<68)continue
 for(let ang of [u,u+p/2]){
 let w=h*.25,dx=cos(ang)*w,dz=-sin(ang)*w,j=a.length/3
 a.push(x-dx,y,z-dz,x+dx,y,z+dz,x+dx,y+h,z+dz,x-dx,y+h,z-dz)
 uvs.push(k,0,k+.332,0,k+.332,1,k,1);indices.push(j,j+1,j+2,j,j+2,j+3)}}
let forest=new T.BufferGeometry();forest.setAttribute('position',new T.Float32BufferAttribute(a,3));forest.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));forest.setIndex(indices)
let evergreen=new T.MeshBasicMaterial({map:tree,alphaTest:.46,side:T.DoubleSide,color:0x596565});put(forest,evergreen,0,0,0).castShadow=false
coast({T,base,B,rod,steel,dark,concrete,soot,white,red,hot,skyTime})
// concrete perimeter and cable runs
for(let side of [-1,1]){
 for(let alongX of [true,false]){
  if(!alongX&&side<0)continue
  let half=alongX?66:54,off=side*(alongX?54:66)
  for(let j=-half+3;j<half;j+=6){
   let x=alongX?j:off,z=alongX?off:j
   if(alongX&&side===-1&&x>48){
    if(x===63){
     B(concrete,64,1.39,z,4,2.8,.39)
     B(soot,64,2.8,z,4,.14,.48)
    }
    continue
   }
   B(concrete,x,1.39,z,alongX?5.94:.39,2.8,alongX?.39:5.94)
   B(soot,x,2.8,z,alongX?6:.48,.14,alongX?.48:6)
   B(soot,x+(alongX?2.97:0),1.44,z+(alongX?0:2.97),.47,2.93,.47)
   B(dark,x,3.22,z,.06,.9,.06)
  }
  for(let y of [3.01,3.33,3.61])rod(dark,alongX?[-half,y,off]:[off,y,-half],alongX?[half,y,off]:[off,y,half],.022)
 }
}
let beacons=[tower(-62,-22,22,1.32),tower(16,-20,21,1.6),tower(61,13,20,1.74)]
for(let i of [-1,1]){
 let x=i<0?-27:62
 for(let j of [-15,3,21,39]){
 barrier(x,j,.34,.34);rod(wood,[x,0,j],[x,8.4,j],.175,.12);B(dark,x,7.9,j,2.75,.17,.14)
 for(let n of [-1,0,1]){B(steel,x+n,8.03,j,.09,.29,.09)
 if(j<38)wire([[x+n,8.17,j],[x+n,6.81+n*.19,j+8.7],[x+n,8.17,j+18]])}}
}
const hq=command({T,B,put,rod,sky:skyTime.uniforms,mat,dark,steel,hot,cool,decal,base,
 barrier(x,z,w,d,yaw=0){blocks.push({x,z,w,d,o:base,c:cos(yaw),s:sin(yaw)})}})
dish(-4.63,5.59,-1,1.46,-.38);dish(4.47,7.98,-3.1,1.25,.72)
for(let j=0;j<6;j++){
 let x=-1.3+.436*j;rod(steel,[x,6.86,-3],[x,7.28,-3],.11)
 rod(dark,[x,7.24,-3],[x,8.23+3*rnd(),-3],.043,.027)
 B(hq.alloy,x,7.319,-3,.142,.16,.142)}

// Flight line and operations yard
for(let i=0;i<14;i++){
 let a=2*p*i/14,x=-43+7.99*cos(a),z=-3+7.99*sin(a)
 B(dark,x,.047,z,.24,.094,.25);B(i%2?ruby:hot,x,.136,z,.146,.083,.147)
 flare(x,.16,z,1.3,.92,i%2?0xff2804:0xffac4b,1)}
for(let j=0;j<16;j++){let x=-53+rnd()*106,z=rnd()<.5?-52.4:52.4
 prop(base,'shrub_03',abs(x+6)<4?x+12:x,-.25,z,rnd()*1.44+1.06,j*.45)}
for(let x of [-5.81,5.8,-8.73,8.7])prop(base,'grass_medium_01',x,0,x>0?2.27:1.7,.76)
// gusts across the overflight pennant
rod(steel,[-5.29,3.9,.64],[-5.29,9.38,.64],.052,.034)
const flagCanvas=document.createElement('canvas');flagCanvas.width=760;flagCanvas.height=400
const f=flagCanvas.getContext('2d')
for(let i=0;i<13;i++){f.fillStyle=i%2?'#e7e4d8':'#a3241e';f.fillRect(0,i*400/13,760,32)}
f.fillStyle='#122449';f.fillRect(0,0,305,216);f.fillStyle='#fffbf2'
for(let i=0;i<9;i++)for(let j=0;j<(i%2?5:6);j++){f.beginPath();for(let k=0;k<10;k++){let a=k*p/5-p/2,r=k%2?4.5:10;f.lineTo(25.3+j*50.7+(i%2)*25.35+r*cos(a),12+i*24+r*sin(a))}f.closePath();f.fill()}
f.fillStyle='#dedbcb';f.fillRect(0,0,8,400)
f.strokeStyle='rgba(42,35,29,.38)';f.strokeRect(4,3,750,394)
let cloth=new T.CanvasTexture(flagCanvas);cloth.colorSpace=T.SRGBColorSpace
const flag=put(new T.PlaneGeometry(3.47,1.83,40,12),new T.MeshStandardMaterial({side:T.DoubleSide,map:cloth,roughness:.97}),-7.018,8.32,.64)
// U=0 is the hoist, at positive X. One piece of double-sided cloth.
const flagUV=flag.geometry.attributes.uv
for(let i=0;i<flagUV.count;i++)flagUV.setX(i,1-flagUV.getX(i))
let pos=flag.geometry.attributes.position,anchor=pos.array.slice()
const officeSet=group(0,0,0,base);parent=officeSet
// Office 
B(oak,0,.009,-3.885,11.91,.018,9.97);B(blue,0,.026,-3.51,4.88,.012,5.37)
for(let i of [-1,1])B(hq.stone,i*5.79,1.76,-4,.08,3.65,10.33)
B(blue,0,1.84,-8.78,11.94,3.73,.14)
for(let k=0;k<21;k++)B(hq.wood,k*.55-5.5,1.8,-8.67,.053,3.65,.09)
B(soot,0,1.78,-8.59,5.36,2.94,.12)
decal('BLACKLINE',0,2.79,-8.47,3.24,.37)
decal('N A V A L    /    S P E C I A L    O P E R A T I O N S',0,2.39,-8.47,3.43,.115,'#f2b868')
for(let x of [-4.07,4.07]){prop(base,'wooden_bookshelf_worn',x,.023,-8.04,2.74);barrier(x,-8,2.2,.82)}
const volume=archive(T,put)
// Naval reference volumes, binders, document boxes and brass spine stamps.
for(let x of [-4.07,4.07]){
 for(let [level,y] of [.174,.54,.928,1.315,1.734,2.24].entries()){
  let j=0
  for(let u=-.787;u<.727;){
   let n=(level*17+(x>0?3:0)+j*11),w=.044+.038*(n%5)/4,h=.218+.074*(n%7)/6
   if((level===0||level===3)&&u<-.11){
    B(n%2?canvas:blue,x+u+.184,y+.133,-7.989,.363,.263,.5)
    B(dark,x+u+.184,y+.136,-7.733,.143,.055,.016)
    B(wood,x+u+.184,y+.136,-7.721,.128,.043,.01);u+=.373;j++;continue
   }
   if((level+j)%13===2){u+=.12;j++;continue}
   const z=-7.927+.021*sin(j*11+level)
   volume(x+u+w*.5,y+h*.5,z,w,h)
   u+=w+.002;j++
  }
 }
}
B(hq.trim,0,.89,-5,3.76,.14,1.49,.046);B(hq.wood,0,.462,-4.55,3.54,.83,.16)
for(let x of [-1.51,1.51])B(dark,x,.46,-5,.61,.85,1.32)
barrier(0,-5,3.75,1.47)
B(steel,-.32,1.017,-4.43,.61,.113,.073);decal('CAPT   GENERAUX',-.32,1.019,-4.387,.552,.062,'#151816','#e0b96b')
prop(base,'desk_lamp_arm_01',1.44,.97,-5.09,.835,-.7)
prop(base,'office_notepads',.58,.969,-5.14,.345)
prop(base,'vintage_radio_transceiver',-1.19,.97,-5.32,.776)
barrier(-.47,-7.43,.956,1.13)
prop(base,'modern_arm_chair_01',-.47,.018,-7.43,1.13)

watchLog(T,put,B,steel,dark,white,blue)
B(dark,-.844,.987,-4.74,.233,.052,.314,.009)
B(yellow,-.844,1.015,-4.74,.011,.004,.114)
B(yellow,-.844,1.015,-4.766,.067,.004,.011)
B(canvas,-.844,.986,-4.582,.204,.034,.006)
prop(base,'sofa_03',-4.91,.025,-1.15,2.96,p*.5)
barrier(-4.91,-1.15,1.4,3)
B(hq.wood,4.83,1.025,-4.4,1.15,.198,3.1,.04);barrier(4.83,-4.4,1.12,3)
for(let z of [-3.14,-5.66])B(dark,4.84,.52,z,1,.93,.16)
decal('SERVICE   ARCHIVE',5.718,1.58,-4.33,2.28,.224,'#f4c481','',-p/2)
// Colors and honors wall where the piano stood: framed guidon on a
// timber backboard, award plaques either side, chart table below.
B(hq.trim,-5.71,1.95,-4.6,.07,1.6,2.9)
B(blue,-5.665,2.02,-4.6,.04,.94,1.52)
B(hq.wood,-5.66,2.51,-4.6,.05,.07,1.6);B(hq.wood,-5.66,1.53,-4.6,.05,.07,1.6)
for(let i of [-1,1]){B(hq.wood,-5.66,2.02,-4.6+i*.83,.05,1.05,.07);B(dark,-5.665,1.98,-4.6+i*1.24,.04,.52,.6);B(steel,-5.64,1.86,-4.6+i*1.24,.02,.09,.4)}
decal('BLACKLINE',-5.638,2.14,-4.6,.94,.17,'#f4c481','',p/2)
decal('NAVAL   SPECIAL   WARFARE',-5.638,1.9,-4.6,1.3,.085,'#e8e4d2','',p/2)
B(hq.wood,-5.02,.78,-4.6,.84,.07,2.2);barrier(-5.02,-4.6,.9,2.26)
for(let i of [-1,1])for(let j of [-1,1])B(dark,-5.02+i*.36,.39,-4.6+j*1.02,.07,.78,.07)
B(canvas,-5.06,1.02,-5.28,.5,.4,.62);B(blue,-5.02,1.0,-3.95,.44,.36,.55)
rod(steel,[-5.2,.86,-4.05],[-4.86,.86,-3.62],.035)
B(white,-4.94,.845,-4.83,.4,.012,.56)
// Wall-mounted topo plot, dispatch folders and strip light
let plot=document.createElement('canvas');plot.width=1024;plot.height=600
let ctx=plot.getContext('2d');ctx.fillStyle='#19262e';ctx.fillRect(0,0,1024,600)
for(let j=0;j<120;j++){
 ctx.strokeStyle=j%6?'#476463':'#7b9390';ctx.beginPath()
 for(let x=0;x<1024;x+=4)ctx.lineTo(x,j*7-95+sin(x*.023+j*.13)*10+noise(x*.007,j*.027)*88+sin(j*.2+x*.005)*26)
 ctx.stroke()
}
for(let i=0;i<1024;i+=64){ctx.fillStyle='#95acab66';ctx.fillRect(i,0,1,600);ctx.fillRect(0,i,1024,1)}
ctx.lineWidth=4;ctx.strokeStyle='#ffc265';ctx.beginPath();for(let [x,y] of [[78,455],[228,398],[352,248],[537,226],[704,114]])ctx.lineTo(x,y);ctx.stroke()
ctx.font='bold 30px monospace';ctx.fillStyle='#fff5e2';ctx.fillText('CEDAR HOUSE',723,119);ctx.fillText('BLK     //     SECTOR  01',34,56)
let topomap=new T.CanvasTexture(plot);topomap.colorSpace=T.SRGBColorSpace
let chart=put(new T.PlaneGeometry(2.83,1.66),new T.MeshBasicMaterial({map:topomap}),5.706,1.83,-1.22);chart.rotation.y=-p/2
prop(base,'industrial_wall_lamp',5.52,2.8,-1.21,.54,-p/2)
B(dark,4.82,1.12,-4.385,.74,.025,2.72)
for(let j=0;j<6;j++){B(j%2?canvas:wood,1.03,.98+j*.022,-4.58,.46,.021,.32).rotation.y=.16*rnd()}
const updateOffice=officeDetails({T,s,put,B,barrier,decal,wood:hq.trim,dark,blue,steel,white,hot})
batch(officeSet);parent=set
// Open-span aircraft maintenance bay. Structural ribs sit inside the zinc cladding.
const fx=-6,fz=-37
for(let i of [-1,1]){
 const x=fx+i*12
 B(clad,x,2.15,fz,.32,4.46,22);B(soot,x,.56,fz,.48,1.12,22)
 barrier(x,fz,.4,22)
 for(let z=-47.7;z< -25.6;z+=3.6){
  B(steel,x-i*.23,2.27,z,.28,4.5,.22)
  rod(steel,[x-i*.23,3.3,z],[x-i*2.24,5.25,z],.093)
  B(yellow,x-i*.41,.52,z,.12,1.04,.23)
 }
 for(let j=0;j<5;j++){
  let z=-46.21+j*4.36
  B(glass,x-i*.187,2.6,z,.12,1.37,3.85);B(steel,x-i*.28,2.72,z,.11,.053,3.85)
 }
 B(dark,x,2.11,-25.87,.69,4.38,.48);B(yellow,x,1.34,-25.62,.31,2.53,.056)
 B(hot,x,4.27,-25.56,.44,.21,.16);flare(x,4.24,-25.49,3.6,2.29,0xffab58)
}
// Stepped end panels follow the roof radius, including the service side.
for(let k=-12;k<=12;k++){
 let h=4.22+5.24*Math.sqrt(Math.max(0,1-(k/12.4)**2))
 const cut=Math.abs(k)<=2?3.83:0
 B(clad,fx+k,(h+cut)/2,-48.03,1.002,h-cut,.35)
 B(steel,fx+k-.5,(h+cut)/2,-47.808,.061,h-cut,.109)
}
// Five-metre receiving passage between the two pallet stacks.
for(const j of [-1,1]){
 const a=fx+j*7.25
 B(soot,a,.63,-47.81,9.5,1.26,.115)
 B(yellow,a,1.31,-47.81,9.5,.076,.117)
 barrier(a,-48.03,9.5,.42)
 B(dark,fx+j*2.53,1.96,-48,.19,3.92,.57)
 B(yellow,fx+j*2.53,.66,-48,.207,1.32,.592)
 B(steel,a,2.43,-48.39,4.5,1.7,.29)
 for(let i=0;i<12;i++)B(dark,a,1.77+i*.12,-48.56,4.26,.06,.114).rotation.x=-.17
 B(yellow,fx+j*1.99,.041,-45.08,.079,.015,12.8)
 for(let v of [-49.65,-46.87]){
  rod(yellow,[fx+j*2.49,0,v],[fx+j*2.49,.94,v],.11)
  barrier(fx+j*2.49,v,.22,.22)
  rod(dark,[fx+j*2.49,.59,v],[fx+j*2.49,.72,v],.115)
 }
}
B(dark,fx,3.94,-48.01,5.26,.24,.57)
B(steel,fx,4.16,-48.94,6.38,.158,1.92)
B(cool,fx,4.065,-49.66,4.96,.043,.091)
for(let i=0;i<12;i++)B(steel,fx,4.08,-47.55+i*.28,4.96,.084,.271)
B(deck,fx,.012,-50.1,6.28,.027,4.2)
for(let i=0;i<29;i++)B(dark,fx-2.52+i*.18,.031,-50.21,.119,.013,.29)
for(let j=0;j<20;j++){
 let u=p*(j+.5)/20
 let x=fx+12.4*cos(u),y=4.22+5.26*sin(u),angle=Math.atan2(5.26*cos(u),-12.4*sin(u))
 B(roof,x,y,fz,Math.hypot(12.4*sin(u),5.26*cos(u))*p/20+.12,.21,22.79).rotation.z=angle
 for(let k=0;k<=6;k++){
  let z=-25.8-3.69*k
  B(steel,fx+12.13*cos(u),4.16+5.13*sin(u),z,Math.hypot(12.13*sin(u),5.13*cos(u))*p/20+.055,.26,.17).rotation.z=angle
 }
}
for(let i=-2;i<=2;i++){
 let x=fx+i*4.05
 for(let j=0;j<3;j++){
  let z=-44.23+j*7.01,y=8.34-i*i*.299
  B(dark,x,y,z,.36,.139,4.5);B(cool,x,y-.088,z,.265,.065,4.36)
  flare(x,y-.144,z,2.32,1.57,0x94c8ff,.42)
 }
}
B(soot,fx,7.8,-25.69,12,1.44,.31)
decal('05     /     AIR LOGISTICS',fx,7.84,-25.52,10,.73)

B(deck,fx,.016,fz,23.9,.032,22)
for(let i of [-1,1]){
 B(yellow,fx+i*5.69,7.8,-25.52,.18,1.43,.04)
 B(yellow,fx+i*8,.035,fz,.11,.009,21.75)
 for(let j=0;j<17;j++) B(dark,fx+i*9,3.04+j*.146,-47.814,4.8,.063,.12)
 for(let j=0;j<7;j++)B(steel,fx+i*12.21,2.11,-47+j*3.4,.22,4.24,.173)
}
for(let k=0;k<9;k++){if(k===4)continue;let h=4.18+5.23*Math.sqrt(1-((k-4)*2.9/12.4)**2);B(steel,fx-11.6+2.9*k,h*.5,-48.26,.156,h,.15)}
decal('05',fx,6.86,-48.345,2.68,1.88,'#f4e1b4','',p)
B(blue,fx,4.51,-43.88,6.52,.64,.123)
for(const j of [-1,1])rod(steel,[fx+j*2.88,4.81,-43.88],[fx+j*2.88,9.26,-43.88],.023)
decal('FREIGHT    /    RECEIVING',fx,4.51,-43.802,5.74,.36)
for(let side of [-1,1]){
 let x=fx+side*5.7
 B(steel,x,4.62,-47.26,3.52,.17,.88)
 B(hot,x,4.48,-46.94,3.26,.145,.19)
 flare(x,4.35,-46.8,6.11,2,0xffbb77,.66)
 // Crated pallet loads with timber bases, stencilled labels and steel straps.
 for(let j=0;j<3;j++){
  let a=x+side*2*(j-1),z=-45.39+.15*(j%2)
  barrier(a,z,1.77,1.54)
  for(let i=-1;i<=1;i++) B(oak,a+i*.68,.106,z,.139,.148,1.45)
  for(let i=-3;i<=3;i++) B(wood,a+i*.247,.207,z,.229,.064,1.46)
  let h=1.09+.39*((j+(side>0?1:0))%3)
  B(j===1?crate:wood,a,.236+h*.5,z,1.59,h,1.34)
  for(let i of [-1,1]){
   B(dark,a+.501*i,.236+h*.5,z,.047,h+.026,1.374)
   B(oak,a,.236+h*(.49+.45*i),z+.686,1.6,.076,.053)
  }
  B(white,a+.25,h*.72,z+.676,.309,.179,.015)
 }
}
for(let j=0;j<3;j++){
 let z=-40.22+j*4.17
 let a=3.57
 barrier(a,z,1.39,3.83)
 for(let side of [-1,1])for(let i of [-1,1])B(steel,a+side*.686,1.72,z+i*1.86,.084,3.38,.079)
 for(let k=0;k<3;k++){
  let h=.225+k*1.1
  B(yellow,a,h,z,1.42,.126,3.82)
  for(let i of [-1,0,1]){
   B(i===0?blue:canvas,a-.03,h+.435,z+1.19*i,1.257,.745,1.102)
   B(white,a-.663,h+.435,z+1.19*i,.02,.211,.372)
  }
 }
}
for(let [x,z,w,a] of [[-48,28,10,0],[34,32,11,0],[-20,-25,11,p],[-32,11,9,p],[-56,-22,9,0],[19,-23,11,0],[58,14,9,p]]){
 rod(steel,[x,0,z],[x,w,z],.149,.068)
 B(dark,x,w,z,1.96,.84,.22)
 for(let i of [-1,1]){
  B(cool,x+.444*i,w,z+.12*cos(a),.8,.52,.09)
  flare(x+.44*i,w,z+.21*cos(a),3.21,3.43,0xafd4ff,.72)
 }
 // The heads lit nothing below them (correction 8): a soft pool of
 // light now lands on the ground where each fixture points.
 let pool=put(new T.PlaneGeometry(8.6,5.6),new T.MeshBasicMaterial({map:glow,color:0xa9c6e8,transparent:true,opacity:.13,blending:T.AdditiveBlending,depthWrite:false}),x+3*sin(a),.03,z+3*cos(a))
 pool.rotation.x=-p/2;pool.rotation.z=-a
}

let ci=0
for(let [x,z] of [[-14,-44],[-12.5,-44],[-14,-43],[1,-36],[1,-34],[-22,-26],[-47,15],[-46,14],[-39,13]]){
 prop(base,'old_military_crate',x,.035,z,1.4,rnd()*.25+nudge(1000+ci++).yaw);barrier(x,z,1.33,.79)
}
barrier(2,-46.3,1.17,.77)
prop(base,'worn_metal_rack',2,.03,-46.3,2.43)
blocks.push({x:-16.94,z:-34,w:1.36,d:.81,c:cos(1.6),s:sin(1.6),o:base})
prop(base,'metal_tool_chest',-16.94,.034,-34,1.36,1.6)
for(let i=0;i<13;i++)B(yellow,fx-10.78+i*1.78,.031,-25.48,.13,.028,.91).rotation.y=p/4
const campus=buildCampus({hq,s,T,base,cam,group,B,barrier,blocks,rod,decal,put,flare,prop,mat,glass,wood,oak,concrete,cement,soot,steel,dark,hot,cool,yellow,blue,white,red,clad,roof,canvas,brick,block,plaster,deck,batch,select:o=>parent=o})
parent=set
let avi=aviation({base,parent,truck,cam,B,rod,put,group,wire,flare,decal,mat,cool,hot,ruby,glass,dark,steel,white,yellow,red,barrier,blocks,setParent:o=>parent=o})
batch(set,[flag,mountains])
unite([set,...campus.outer])
sharedCaster(base,[set,...campus.outer,...campus.interiors])
const hangarLight=new T.PointLight(0xaacbff,384,19);hangarLight.position.set(-4.5,6.42,-41.3);base.add(hangarLight)
let glint=new T.PointLight(0xaacbff,121,13);glint.position.set(-8.51,5.31,11.36);base.add(glint)
let shafts=[]
for(let [x,y,z,color] of [[-6.69,5.31,2.75,0xa0ccff],[6.66,5.29,2.75,0x9abfff],[0,2.48,2.22,0xf7c670]]){
 let h=y-.052,g=new T.CylinderGeometry(.47,h*.54,h,20,1,true),m=new T.ShaderMaterial({transparent:true,blending:T.AdditiveBlending,depthWrite:false,uniforms:{light:{value:new T.Color(color)}},vertexShader:`varying vec2 vUv;varying float fade;
 void main(){vUv=uv;vec4 q=modelViewMatrix*vec4(position,1.);fade=pow(max(0.,dot(normalMatrix*normal,-normalize(q.xyz))),2.);gl_Position=projectionMatrix*q;}`,fragmentShader:`uniform vec3 light;varying float fade;varying vec2 vUv;void main(){gl_FragColor=vec4(light,fade*pow(vUv.y,2.)*.29);}`})
 let mesh=new T.Mesh(g,m);mesh.position.set(x,h*.5,z+h*.18);mesh.rotation.x=-.34;base.add(mesh);shafts.push(mesh)}

return (t,mission)=>{
 const {limits}=skyTime
 limits.begin(t)
 if(mission)return
 updateOffice()
 campus(t);let sec=t*.001
 for(let j=0;j<pos.count;j++){
 let l=1.735-anchor[3*j],y=anchor[3*j+1]
 const wave=l*3.36-sec*4.27+y*.64,gust=.77+.2*sin(sec*1.2-l*.8)
 pos.setXYZ(j,anchor[3*j]+l*(.065+.022*sin(wave*2)),
  y-l*(.118-.05*gust+.027*sin(wave-.9)),l*gust*(.116*sin(wave)+.032*sin(wave*2.17+y*1.3)))
 }pos.needsUpdate=true;flag.geometry.computeVertexNormals()
 let d=skyTime.uniforms.day.value;evergreen.color.set(0x1a2428).lerp(new T.Color(0x797d7f),d)
 for(let [o,pow] of flares){
  const value=beacons.includes(o)?.12+.88*Math.pow(Math.max(0,cos(sec*3.75)),5):pow*(1.08-.37*d)
  limits.sprite(o,true,value)
 }
 glint.intensity=limits.step(glint.intensity,121+sin(sec*.551)*2,512)
 avi(sec)
}
}
