import {footwear} from './footwear.mjs'
import {plant} from './footing.mjs'
import {placed,retryLoad} from './loading.mjs'
import {gait,cycleLength,bend} from './gait.mjs'
import {uniform,dress} from './outfit.mjs'
import {mergeGeometries} from './merge.js'
import * as T from './three.module.min.js'
import {GLTFLoader} from './gltf.js'
const loader=new GLTFLoader(),cache=new Map(),{sin,cos,abs,min,max}=Math
const clamp=(x,a=0,b=1)=>max(a,min(x,b))
export function asset(id){
 if(cache.has(id))return cache.get(id)
 const url='field/'+id+'.glb'
 const source=retryLoad(loader,url)
 cache.set(id,source.then(({scene})=>{
  if(id==='pickup'){
   const pickup=scene.children[0]
   if(!pickup||pickup.children.length!==5||pickup.children.some(o=>!o.isMesh))throw Error('Incomplete staff vehicle')
   return pickup
  }
  const model=scene.children[0],g=model.geometry,m=model.material
  g.computeBoundingBox();m.envMapIntensity=.39;m.normalScale.set(.76,.76);m.map.anisotropy=4
  m.roughness=.94;m.metalness=.05
  return model
 }))
 cache.get(id).catch(()=>cache.delete(id))
 return cache.get(id)
}
let stain
export function contact(parent,x,z,w,d,opacity=.63,h=.018){
 if(!stain){
  const c=document.createElement('canvas');c.width=c.height=128;let ctx=c.getContext('2d'),g=ctx.createRadialGradient(64,64,0,64,64,64)
  for(let [p,a] of [[0,1],[.36,.83],[.68,.29],[1,0]])g.addColorStop(p,'rgba(0,0,0,'+a+')')
  ctx.fillStyle=g;ctx.fillRect(0,0,128,128);stain=new T.CanvasTexture(c)
 }
 let o=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:stain,color:0x05080d,opacity,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}))
 o.rotation.x=-Math.PI/2;o.position.set(x,h,z);parent.add(o);return o
}
// Bind the sculpt to a 16-joint skeleton in local, feet-at-zero space.
// Solve shoulder and elbow in the torso frame. The supplied models have
// different sleeve lengths and hand positions even at the same standing height.
function holdTrainer(side,spine,scale,kick){
 const {arm,elbow,dir,palm}=side
 const target=new T.Vector3(dir>0?.115:.10,dir>0?1.35:1.41,(dir>0?.296:.56)-kick*.058)
 target.divideScalar(scale).sub(spine.position).applyQuaternion(spine.quaternion.clone().invert())
 target.y/=spine.scale.y
 target.sub(arm.position)
 const upper=elbow.position.length(),lower=palm.length()
 const d=clamp(target.length(),Math.abs(upper-lower)+.001,upper+lower-.001)
 const axis=target.normalize(),pole=new T.Vector3(dir*.48,-1,-.35)
 pole.addScaledVector(axis,-axis.dot(pole)).normalize()
 const length=(upper*upper-lower*lower+d*d)/(2*d)
 const bend=axis.clone().multiplyScalar(length).addScaledVector(pole,Math.sqrt(Math.max(0,upper*upper-length*length)))
 arm.quaternion.setFromUnitVectors(elbow.position.clone().normalize(),bend.clone().normalize())
 const forward=axis.multiplyScalar(d).sub(bend).normalize().applyQuaternion(arm.quaternion.clone().invert())
 elbow.quaternion.setFromUnitVectors(palm.clone().normalize(),forward)
}
// Below the elbows, overlapping hip pouches and hands cannot be separated
// by width. Weld the UV seams virtually and follow connected triangles.
function sleeveMask(g){
 const pos=g.attributes.position,indices=g.index.array
 const parent=new Int32Array(pos.count),same=new Map(),limb=new Uint8Array(pos.count)
 const root=i=>{while(parent[i]!==i)i=parent[i]=parent[parent[i]];return i}
 for(let i=0;i<pos.count;i++){
  const key=Math.round(pos.getX(i)*1000)*1e7+Math.round(pos.getY(i)*1000)*1000+Math.round(pos.getZ(i)*1000)
  parent[i]=same.get(key)??i
  same.set(key,parent[i])
 }
 for(let k=0;k<indices.length;k+=3){
  const a=indices[k],b=indices[k+1],c=indices[k+2]
  if(Math.max(pos.getY(a),pos.getY(b),pos.getY(c))>1.16)continue
  const r=root(a)
  parent[root(b)]=r
  parent[root(c)]=r
 }
 for(let i=0;i<pos.count;i++)if(abs(pos.getX(i))>.317&&pos.getY(i)<1.16)limb[root(i)]=1
 for(let i=0;i<pos.count;i++)limb[i]=limb[root(i)]
 return limb
}
const rigs=new Map()
function rig(src,id,staff,dye,face={}){
 const g=src.geometry,h=g.boundingBox.max.y
 let bones=[]
 function joint(p,x,y,z){
  const o=new T.Bone()
  if(p){p.add(o);o.position.set(x-p.origin.x,y-p.origin.y,z-p.origin.z)}
  o.origin=new T.Vector3(x,y,z);o.idx=bones.length;bones.push(o);return o
 }
 const hip=joint(null,0,0,0),spine=joint(hip,0,h*.52,0),neck=joint(spine,0,h*.81,.003)
 const sides=[-1,1].map(dir=>{
  let leg=joint(hip,dir*.118,h*.49,0),knee=joint(leg,dir*.153,h*.265,.018),boot=joint(knee,dir*.17,h*.057,0)
  let arm=joint(spine,dir*.202,h*.759,-.013),elbow=joint(arm,dir*.302,h*.603,-.014),wrist=joint(elbow,dir*.333,h*.483,.015)
  const reach=id==='jump'?.436:id==='sand'?.378:.341
  const palm=new T.Vector3(dir*reach,.868,id==='jump'?.093:.062).sub(elbow.origin)
  return {dir,leg,knee,boot,arm,elbow,wrist,palm}
 })
 if(!rigs.has(id)){
  const sleeves=['raven','sand','jump'].includes(id)?sleeveMask(g):null
  let geom=g.clone(),pos=g.attributes.position,count=pos.count,I=new Uint16Array(count*4),W=new Float32Array(count*4)
  for(let j=0;j<count;j++){
   let x=pos.getX(j),y=pos.getY(j)/h,ax=abs(x),{leg,knee,boot,arm,elbow,wrist}=sides[+(x>0)]
   let ids=[hip],w=[1],blend=clamp((y-.464)/.095)
   if(y>.785){ids=[spine,neck];let a=clamp((y-.787)/.063);w=[1-a,a]}
   else if(ax>.195&&y>.374&&(!sleeves||pos.getY(j)>1.16||sleeves[j])&&id!=='generaux'&&id!=='aircrew'&&id!=='guard'&&id!=='civ'&&id!=='marshaller'){
    const edge=(id==='jump'?.29:id==='sand'?.257:.25)-.071*clamp((y-.55)/.177)
    let a=sleeves?.[j]?1:clamp((ax-edge)/.027)*clamp((.811-y)/.069)*clamp((y-.374)/.025),b=clamp((.645-y)/.081),c=clamp((.495-y)/.044)
    ids=[spine,arm,elbow,wrist];w=[1-a,a*(1-b),a*(b-c),a*c]
   }else if(y>.46){ids=[hip,spine];w=[1-blend,blend]}
   else{
    let a=clamp((.46-y)/.068),b=clamp((.327-y)/.115),c=clamp((.098-y)/.064)
    ids=[hip,leg,knee,boot];w=[1-a,a*(1-b),a*(b-c),a*c]
   }
   for(let i=0;i<w.length;i++){I[j*4+i]=ids[i].idx;W[j*4+i]=w[i]}
  }
  geom.setAttribute('skinIndex',new T.Uint16BufferAttribute(I,4))
  geom.setAttribute('skinWeight',new T.Float32BufferAttribute(W,4))
  footwear(geom,id,sides)
  rigs.set(id,geom)
 }
 const m=src.material.clone()
 m.envMapIntensity=.48;m.metalness=.035
 m.color.multiplyScalar(id==='raven'?1.69:id==='generaux'?1.26:1.03)
 uniform(m,id)
 // Change the original navy cotton dye only. Preserve the fabric folds,
 // skin tones and trousers when posing the model. A placed figure may
 // carry its own dye (userData.dye, an [r,g,b] multiplier): medical
 // staff use it for teal scrubs and a white coat.
 if(id==='civ'&&(dye||!staff)){
  const tint=dye?`vec3(${dye.join(',')})`:'vec3(.31,1.51,.79)'
  m.onBeforeCompile=sh=>{
   sh.fragmentShader=sh.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
    vec3 dye=diffuseColor.rgb;
    float fabric=smoothstep(.04,.22,(dye.b-max(dye.r,dye.g))/max(.001,dye.b));
    diffuseColor.rgb=mix(dye,dye.b*${tint},fabric);
   `)
  }
  m.customProgramCacheKey=()=>dye?'civ-dye-'+dye.join('-'):'pine-polo'
 }

 // Per-figure skin tone and hair colour (Medical plan s.7): the civ texture
 // keeps its shading; masks pick the warm skin and the brown hair out of
 // the base colour and multiply them toward the figure's own tones.
 if(id==='civ'&&(face.skin||face.hair)){
  const prior=m.onBeforeCompile,priorKey=m.customProgramCacheKey?.()||'civ'
  const v=c=>`vec3(${(c||[1,1,1]).join(',')})`
  // Deep tones and dark hair also lose the sheen, or the specular floor washes
  // them back toward tan under bright interior light.
  const depth=c=>Math.max(0,Math.min(1,1-(c||[1,1,1]).reduce((a,b)=>a+b,0)/3)).toFixed(3)
  m.onBeforeCompile=sh=>{
   sh.fragmentShader='float faceSkin;\n'+sh.fragmentShader.replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
    roughnessFactor=mix(roughnessFactor,.96,faceSkin);
   `).replace('#include <map_fragment>',`#include <map_fragment>
    {
     vec3 sc=pow(max(diffuseColor.rgb,vec3(0.)),vec3(1./2.2));
     float rg=sc.r-sc.g,gb=sc.g-sc.b;
     float skinM=smoothstep(.1,.14,rg)*smoothstep(-.02,.02,rg*.9-gb)*smoothstep(.42,.48,sc.r);
     // Hair, highlights included: warm non-skin texels above the hairline.
     float hairM=(1.-skinM)*smoothstep(.01,.04,rg)*smoothstep(1.68,1.73,tailoring.y);
     faceSkin=skinM*${depth(face.skin)}+hairM*${depth(face.hair)};
     diffuseColor.rgb*=mix(vec3(1.),${v(face.skin)},skinM)*mix(vec3(1.),${v(face.hair)},hairM);
    }
   `)
   prior?.call(m,sh)
  }
  m.customProgramCacheKey=()=>priorKey+'-face-'+[face.skin,face.hair].join('/')
 }
 // Work in bind space so the weave stays attached during skinning. Suppress
 // frequencies above the pixel footprint, especially on low-DPR handsets.
 const garment=m.onBeforeCompile,key=m.customProgramCacheKey()
 m.customProgramCacheKey=()=>key+'-textile'
 m.onBeforeCompile=sh=>{
  garment.call(m,sh)
  sh.vertexShader='attribute vec3 bootDye;varying vec3 bootTint;varying vec3 tailoring;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntailoring=position;bootTint=bootDye;')
  sh.fragmentShader='varying vec3 bootTint;varying vec3 tailoring;\n'+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   if(bootTint.r>0.)diffuseColor.rgb=bootTint;
   vec2 st=vec2(tailoring.x+.57*tailoring.z,tailoring.y+.29*tailoring.z);
   float grain=fract(52.982*fract(dot(floor(st*382.),vec2(.06711,.00584))))-.5;
   float detail=1.-smoothstep(.002,.009,length(fwidth(st)));
   vec3 baseDye=diffuseColor.rgb;
   float skinTint=smoothstep(.01,.08,baseDye.r-baseDye.b);
   float shadowDye=1.-smoothstep(.008,.11,max(baseDye.r,max(baseDye.g,baseDye.b)));
   float twill=sin((st.x+st.y)*1280.)*sin(st.y*995.);
   diffuseColor.rgb+=shadowDye*(.006+baseDye*.34)*vec3(.78,.93,1.);
   diffuseColor.rgb*=1.+detail*mix(.126*grain+.069*twill,.064*grain,skinTint);
  `).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
   roughnessFactor=clamp(roughnessFactor-.17*skinTint+.08*grain*detail,.43,.96);
  `)
 }
 const skin=new T.SkinnedMesh(rigs.get(id),m)
 skin.add(hip);skin.updateMatrixWorld(true);skin.bind(new T.Skeleton(bones));skin.castShadow=skin.receiveShadow=true;skin.boundingSphere=new T.Sphere(new T.Vector3(0,.96,0),1.21);skin.frustumCulled=true
 // A shadow pass can cache the previous skeleton for the next colour pass.
 // The root has an identity inverse bind. Compare it to the actual pose
 // before drawing so gear and skinned fabric always use the same transform.
 skin.onBeforeRender=()=>{
  const s=skin.skeleton,b=s.boneMatrices,w=hip.matrixWorld.elements
  if(Math.abs(b[12]-w[12])+Math.abs(b[13]-w[13])+Math.abs(b[14]-w[14])>1e-5)s.update()
 }
 return {skin,spine,neck,hip,sides,h}
}
// Small worn items in civ model space (front is +z), carried by the bone
// they move with: glasses and a scrub cap on the head, a stethoscope on
// the chest, a watch on the right wrist.
const kitMat={}
function worn(c,r=.4,metal=0){return kitMat[c]||=new T.MeshStandardMaterial({color:c,roughness:r,metalness:metal})}
function accessories(body,list){
 // Parts sharing a bone and material merge into one mesh: a figure's
 // glasses, stethoscope or watch cost one or two draws, not seven.
 const h=1.9076,{neck,spine}=body,batches=new Map()
 const add=(bone,geo,m,x,y,z,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1)=>{
  const o=new T.Object3D();o.position.set(x-bone.origin.x,y-bone.origin.y,z-bone.origin.z);o.rotation.set(rx,ry,rz);o.scale.set(sx,sy,sz);o.updateMatrix()
  geo.applyMatrix4(o.matrix)
  const key=bone.uuid+m.uuid;if(!batches.has(key))batches.set(key,{bone,m,list:[]});batches.get(key).list.push(geo.index?geo.toNonIndexed():geo)
 }
 for(const item of list){
  if(item==='glasses'){
   const frame=worn(0x1b1d1f,.35,.3),lens=worn(0x9fb7bf,.08,.6)
   for(const i of [-1,1]){
    add(neck,new T.TorusGeometry(.018,.0025,6,16),frame,i*.032,h*.928,.121)
    add(neck,new T.CircleGeometry(.017,14),lens,i*.032,h*.928,.1215)
    add(neck,new T.BoxGeometry(.003,.003,.1),frame,i*.084,h*.93,.075)
   }
   add(neck,new T.BoxGeometry(.03,.003,.003),frame,0,h*.931,.122)
  }
  if(item==='cap'){
   const cloth=worn(0x2e7e88,.85)
   add(neck,new T.SphereGeometry(.11,20,10,0,Math.PI*2,0,Math.PI/2),cloth,0,h*.945,-.008,0,0,0,1.02,1.17,1.24)
   add(neck,new T.CylinderGeometry(.111,.111,.03,20),cloth,0,h*.945,-.008,0,0,0,1,1,1.22)
  }
  if(item==='stethoscope'){
   const tube=worn(0x23272b,.45),steel=worn(0xc9cfd2,.25,.9)
   const curve=new T.CatmullRomCurve3([[-.085,1.47,.02],[-.075,1.52,-.03],[0,1.555,-.05],[.075,1.52,-.03],[.085,1.47,.02],[.08,1.4,.11],[.05,1.3,.13]].map(a=>new T.Vector3(...a)))
   add(spine,new T.TubeGeometry(curve,24,.006,6),tube,0,0,0)
   const left=new T.CatmullRomCurve3([[-.085,1.47,.02],[-.08,1.4,.11],[-.04,1.29,.13]].map(a=>new T.Vector3(...a)))
   add(spine,new T.TubeGeometry(left,12,.006,6),tube,0,0,0)
   add(spine,new T.CylinderGeometry(.022,.022,.012,14),steel,.05,1.285,.137,Math.PI/2)
  }
  // The civ arms are weighted to the hips and spine, not the arm bones,
  // and the left hand is in a pocket: the watch goes on the right wrist.
  if(item==='watch'){
   add(spine,new T.TorusGeometry(.036,.006,6,18),worn(0x1c1f22,.5),-.256,.985,.028,Math.PI/2,0,0,1,1.25,1)
   add(spine,new T.CylinderGeometry(.015,.015,.008,14),worn(0xb8bec2,.2,.9),-.297,.985,.028,0,0,Math.PI/2)
  }
 }
 for(const {bone,m,list} of batches.values())bone.add(new T.Mesh(list.length>1?mergeGeometries(list):list[0],m))
}
const heights={generaux:1.95,raven:1.886,sand:1.83,aircrew:1.81,jump:1.84,pilot:1.874,guard:1.811,civ:1.784,marshaller:1.8}
let order=0
export function member(parent,id,x,z,yaw=0,look){
 const person=new T.Group();person.position.set(x,0,z);person.rotation.y=yaw;parent.add(person)
 person.userData.human=true
 const officer=id==='generaux',seed=order++*2.399
 let prevYaw=yaw,body=null,disposed=false,prevX=x,prevZ=z,step=seed,stride=0
 const feet=contact(person,0,.015,.97,.76,.73,officer?.023:.014)
 feet.material.visible=false
 placed(asset(id).then(src=>{
  if(disposed)return
  body=rig(src,id,person.userData.staff,person.userData.dye,person.userData);body.skin.scale.setScalar(heights[id]/src.geometry.boundingBox.max.y)
  // userData.plain leaves an operator model in its base uniform, with no
  // helmet or vest: working dress for roles like the clinic corpsman.
  body.kit=person.userData.plain?null:dress(body,id,look)
  if(id==='civ'&&person.userData.wear)accessories(body,person.userData.wear)
  body.skin.position.y=officer?.021:0;person.add(body.skin)
  person.updateMatrixWorld(true)
  body.skin.layers.enable(21)
  feet.material.visible=person.userData.pose!=='patient'
 }).catch(error=>console.error('Crew asset skipped:',id,error.message||error)))
 person.release=()=>{disposed=true;feet.geometry.dispose();feet.material.dispose();if(body){body.skin.material.dispose();body.skin.skeleton.dispose()}}
 person.animate=(t,dt,cam,follow=false)=>{
  if(!body)return
  const dx=person.position.x-prevX,dz=person.position.z-prevZ,length=Math.hypot(dx,dz)
  prevX=person.position.x;prevZ=person.position.z
  const treadmill=person.userData.pose==='treadmill',jog=treadmill||person.userData.jog
  const turn=Math.abs(person.rotation.y-prevYaw)
  prevYaw=person.rotation.y
  const travel=length<1.2?length:0
  const pivot=turn>.001&&turn<1.8&&travel<turn*.21
  const walking=travel>.0001||pivot
  const {spine,neck,hip,sides}=body,phase=t*.001+seed
  if(treadmill){
   step=phase*8.9;stride=1
  }else if(dt>0){
   stride=walking?1:Math.max(0,stride-dt*6)
   if(walking)step+=(pivot?turn*.47:travel)*2*Math.PI/cycleLength(jog)
  }
  const cycle=step/(2*Math.PI)%1
  const legs=stride?gait(cycle,jog,heights[id]):null
  if(pivot&&legs){
   for(const foot of legs.feet){foot.forward*=.13;foot.lift*=.75}
   legs.drop=.018
  }
  const swingPhase=Math.cos(step-(jog?-.42:.12))
  const {partner,speaking}=person.userData
  const look=partner?.position||cam.position
  const angle=Math.atan2(look.x-person.position.x,look.z-person.position.z)-person.rotation.y
  const bearing=Math.atan2(sin(angle),cos(angle))
  const watch=partner||follow||cam.position.distanceToSquared(person.position)<16&&abs(bearing)<1.45
  neck.rotation.y=watch?clamp(bearing,-.68,.68)*.82:.14*sin(phase*.87)+.106*sin(phase*.35)
  neck.rotation.x=(watch?clamp((heights[id]-.185-cam.position.y)*.48,-.18,.24):.032)+.023*sin(phase*1.67)
  neck.rotation.z=.023*cos(phase*.813)
  spine.rotation.y=.037*sin(phase*.76)+.12*stride*swingPhase+(watch?clamp(bearing,-.85,.85)*.14:0)
  spine.rotation.x=.022*sin(seed)+.016*sin(phase*2.11)+.066*stride
  spine.scale.y=1+.008*sin(phase*2.14)
  hip.position.y=legs?-legs.drop*stride/body.skin.scale.y:0
  hip.rotation.z=.012*sin(phase*1.02)*(1-stride)
  hip.position.x=-.023*stride*sin(step)
  const task=person.userData.pose
  const sitting=task==='bench',squat=task==='training'?Math.pow(.5+.5*sin(phase*1.79),1.48):task==='mechanic'?.82+.04*sin(phase*1.3):0
  hip.position.z=0
  if(sitting){
   hip.position.y=(.579/heights[id]-.49)*body.h
   spine.rotation.x=.136+.052*sin(phase)
   neck.rotation.x+=.24+.087*cos(phase*.82)
  }else if(squat){
   hip.position.y=-.375*squat
   hip.position.z=-.167*squat
   spine.rotation.x=.418*squat
   neck.rotation.x+=task==='mechanic'?.368:-.254*squat
  }
  if(partner){
   neck.rotation.x=(speaking?.05:.025)*sin(phase*5)
   neck.rotation.y=clamp(bearing,-.77,.77)
   spine.rotation.y=clamp(bearing,-.94,.94)*.27
  }else if(task==='remember'){
   neck.rotation.x=.3+.024*sin(phase)
  }else if(task==='observe'){
   neck.rotation.y=.24*sin(phase*.77)
   neck.rotation.x=.06
  }
  for(const side of sides){
   const {dir,leg,knee,boot,arm,elbow}=side
   arm.rotation.y=elbow.rotation.y=elbow.rotation.z=0
   const swing=-swingPhase*dir*stride
   leg.position.x=leg.origin.x
   if(legs){
    const foot=legs.feet[+(dir>0)]
    if(walking&&!treadmill)plant(side,foot,person,hip,body.skin.scale.y,cycle)
    else side.anchor=null
    bend(side,foot,legs.drop,body.skin.scale.y,stride)
   }
   else{
    side.anchor=null
    leg.rotation.x=.024*dir
    knee.rotation.x=.025;boot.rotation.x=-.025
   }
   arm.rotation.z=-dir*(id==='jump'?.195:.145)+.021*sin(phase*1.3)
   arm.rotation.x=.102+.367*swing+.043*dir*cos(phase*.75)
   elbow.rotation.x=-.29-.18*stride-.079*sin(phase*.94+dir)
   if(jog){
    spine.rotation.x=.17
    arm.rotation.x=.38+.48*swing
    elbow.rotation.x=-1.23
   }
   if(task==='chart'){
    arm.rotation.x=dir===1?-.75+.12*sin(phase):.12
    elbow.rotation.x=dir===1?-.6+.09*cos(phase):-.25
    neck.rotation.x=.26+.07*sin(phase)
    spine.rotation.x=.13
   }
   if(task==='practice'){
    const kick=person.userData.recoil
    spine.rotation.x=.095-.08*kick
    spine.rotation.y=-.18
    neck.rotation.x=.12
    neck.rotation.y=.16
    neck.rotation.z=.16
    holdTrainer(side,spine,body.skin.scale.x,kick)
   }
   if(task==='locker'){
    const reach=.5+.5*sin(phase*1.8+dir*1.45)
    spine.rotation.x=.13
    neck.rotation.x=.22+.21*sin(phase*1.8)
    arm.rotation.x=-.32-.99*reach
    arm.rotation.z=dir*.08
    elbow.rotation.x=-1.3+.89*reach
   }
   if(speaking&&dir===1&&!sitting){
    arm.rotation.x=-.26+.18*sin(phase*2.7)
    elbow.rotation.x=-1.03+.22*cos(phase*3.9)
   }
   if(sitting){
    leg.rotation.x=-1.449;knee.rotation.x=1.603;boot.rotation.x=-.154
    arm.rotation.x=-.193+.073*cos(phase+dir);elbow.rotation.x=-1.195+.171*sin(phase*1.4+dir)
   }else if(squat){
    leg.rotation.x=-1.248*squat;knee.rotation.x=2.047*squat;boot.rotation.x=-.799*squat
    arm.rotation.x=task==='mechanic'?-1.261+.146*sin(phase*3+dir):-1.65*squat
    elbow.rotation.x=task==='mechanic'?-.796+.233*sin(phase*3+dir):-.284
   }
  }
  // A patient lies on a bed: the figure is laid back by its parent and
  // userData.recline raises the torso to the backrest angle. Legs lie
  // straight, arms rest at the sides, the head settles on the pillow.
  if(task==='patient'){
   hip.position.set(0,0,0);hip.rotation.z=0
   spine.rotation.set(person.userData.recline||0,0,0);spine.scale.y=1+.006*sin(phase*1.4)
   neck.rotation.set(.12+.02*sin(phase*.5),.18*sin(seed),0)
   for(const {dir,leg,knee,boot,arm,elbow} of sides){
    leg.rotation.x=0;knee.rotation.x=.04;boot.rotation.x=.35
    arm.rotation.x=.05;arm.rotation.z=-dir*.09;elbow.rotation.x=-.18
   }
  }
 }
 return person
}
