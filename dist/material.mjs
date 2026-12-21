const PI=Math.PI
import * as T from './three.module.min.js'
import {RoundedBoxGeometry} from './round.js'
import {roughMean} from './finishes.mjs'
const loader=new T.TextureLoader(),cache={},geom={},paint={},layer={}
function image(n,linear=false){if(cache[n])return cache[n];const t=loader.load('materials/'+n+'.jpg');if(!linear)t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return cache[n]=t}
const sources=['asphalt_03','concrete_wall_007','gravelly_sand','corrugated_iron_02','old_wood_floor','green_metal_rust','metal_plate','denim_fabric','grey_plaster','painted_metal_shutter','fabric_leather_01','wood_table_worn']
function surface(i,c){
let key=i+'_'+c;if(paint[key])return paint[key]
let n=sources[i],mat=new T.MeshStandardMaterial({map:image(n+'_diff'),normalMap:image(n+'_nor_gl',true),roughnessMap:image(n+'_rough',true),normalScale:new T.Vector2(.58,.58),roughness:[.89,.92,1,.59,.77,.67,.48,.9,.88,.62,.83,.63][i]/roughMean,metalness:[.09,0,0,.3,0,.25,.45,0,0,.31,0,0][i]})
mat.color.set(c).multiplyScalar([2.4,1.78,1.5,1.7,2,2.6,2.8,3.5,1.86,2,2.7,1.88][i]);mat.envMapIntensity=.44;return paint[key]=mat}
export function build(g,c,w,h,d,p,cube){
let big=Math.max(w,h,d),i=6,tint=c,bevel=false,repeat=1
if(c?.isMaterial){
if(c.map||c.transparent||!c.isMeshStandardMaterial&&!c.isMeshBasicMaterial)return [g,c]
c.map=detail('lens');if(c.isMeshStandardMaterial){c.metalness=.75;c.roughness=.19;c.bumpMap=c.map;c.bumpScale=.00012;c.envMapIntensity=.7}return [g,c]}
if(c===0x545658){i=0;tint=0xe4e7ea;repeat=5}
else if(c===0x897960||c===0x605f50||big>25){i=2;repeat=5;tint=0xb8a995}
else if(c===0x755741||c===0x807562||c===0x784932||c===0x462f24){i=4;tint=0xe6cdb1;repeat=3}
else if(p.userData.human){i=7;repeat=.75;bevel=true}
else if(c===0x4d5743&&big>3){i=3;tint=0x899181;repeat=3}
else if(c===0x485257&&w===5&&h>3){i=9;tint=0xa3a8aa;repeat=3.8}
else if(c===0xb7a488||c===0xac9b81||c===0x656457){i=1;tint=0xcfcbc1;repeat=3}
else if(c===0x394646){i=7;repeat=2}
else if(c===0x146970){i=6;tint=0x1a9491;bevel=true}
else if(c===0x4d5743||c===0x485257){i=5;tint=0xadb1a5;repeat=2}
else if(c===0xe2d9bc||c===0xf8ae44){i=8;repeat=1}
else if(c===0x182225||c===0x15191b){tint=0x45494b;bevel=true}
else if(c===0x19302f){i=8;tint=0x4c6458;repeat=2}
let m
if(c===0x146970)m=finishMat('paint',0x13888c)
else if(c===0x15191b||c===0x111718)m=finishMat('tire',0x303132)
else if(c===0x784932||c===0x462f24)m=surface(11,0xe5b494)
else if(c===0x383c37||p.userData.human&&c===0x182225)m=surface(10,0x666551)
else if(c===0x4d5743&&w<3&&h===1.3)m=finishMat('paint',0x74755c)
else if(i===6&&c!==0x59594f&&c!==0x73645a)m=finishMat('steel',tint)
else m=surface(i,tint)
if(g===cube){
let key=[w,h,d,repeat,bevel].join('_')
if(!geom[key]){
let o=bevel&&Math.min(w,h,d)>.06?new RoundedBoxGeometry(1,1,1,2,.099):cube.clone(),uv=o.attributes.uv,side=uv.count/6
for(let j=0;j<uv.count;j++){let face=Math.floor(j/side);uv.setXY(j,uv.getX(j)*Math.max(.09,(face<2?d:w)/repeat),uv.getY(j)*Math.max(.09,(face===2||face===3?d:h)/repeat))}
geom[key]=o}
g=geom[key]}
return [g,m]}
import {mergeGeometries} from './merge.js'
export function batch(parent,exclude=[]){
 let buckets=new Map()
 for(let o of parent.children){
 if(!o.isMesh||o.isInstancedMesh||!(o.material.isMeshStandardMaterial||o.material.isMeshBasicMaterial&&!o.material.map&&!o.material.transparent)||exclude.includes(o))continue
 let k=o.material.uuid+o.castShadow
 if(!buckets.has(k))buckets.set(k,[])
 buckets.get(k).push(o)}
 for(let objects of buckets.values()){
 if(objects.length<2)continue
 let first=objects[0],parts=objects.map(o=>{o.updateMatrix();return (o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()).applyMatrix4(o.matrix)})
 let g=mergeGeometries(parts);if(!g)continue
 let m=new T.Mesh(g,first.material);m.castShadow=first.castShadow;m.receiveShadow=first.receiveShadow;m.userData.merged=true;parent.remove(...objects);parent.add(m)}
}
function detail(style){
 if(layer[style])return layer[style]
 let size=512,cv=document.createElement('canvas');cv.width=cv.height=size;let ctx=cv.getContext('2d'),d=ctx.createImageData(size,size),seed=746793
 function rand(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
 for(let k=0;k<d.data.length;k+=4){
 let x=k/4%size,y=Math.floor(k/4/size),f=218+rand()*32
 if(style==='tire')f-=((x%45)<6||((y+Math.abs(x-256)*.43)%32)<5)?122:14
 if(style==='steel')f-=Math.sin(y*25)*8+rand()*26
 if(style==='paint')f+=Math.sin(y*PI*2/512)*9
 if(style==='lens')f=196+Math.cos(y*PI/512)*32+rand()*12
 d.data[k]=d.data[k+1]=d.data[k+2]=f;d.data[k+3]=255}
 ctx.putImageData(d,0,0)
 for(let j=0;j<(style==='steel'?300:95);j++){let x=rand()*512,y=rand()*512;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+rand()*26,y+rand()*(style==='lens'?58:3));ctx.strokeStyle='rgba(45,34,26,0.13)';ctx.lineWidth=rand()*1.45;ctx.stroke()}
 let t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return layer[style]=t
}
function finishMat(style,tint){
 let key=style+tint;if(paint[key])return paint[key]
 let a=style==='paint',b=style==='steel'
 let m=new T.MeshStandardMaterial({color:tint,map:detail(style),roughness:a?.29:b?.43:.84,metalness:a?.49:b?.61:.05,envMapIntensity:.4})
 if(style==='tire'){m.bumpMap=m.map;m.bumpScale=.009}
 return paint[key]=m
}
