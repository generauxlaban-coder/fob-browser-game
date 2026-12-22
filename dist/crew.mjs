import {footwear} from './footwear.mjs'
import {plant,stanceHalfWidth} from './footing.mjs'
import {placed,retryLoad} from './loading.mjs'
import {gaitPace,cycleLengthAt,bend} from './gait.mjs'
import {uniform,dress} from './outfit.mjs'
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
function rig(src,id,staff,dye,skinTone){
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
 // Per-figure skin tone (userData.skin, an [r,g,b] multiplier): the
 // Medical redesign (plan section 7) extends the dye system from
 // clothes to skin. The mask reuses the textile pass's own signals:
 // warm pixels (r over b) that are neither deep shadow (hair, boots)
 // nor blue-dominant fabric. Figures without a tone are untouched.
 if(skinTone){
  const woven=m.onBeforeCompile,wkey=m.customProgramCacheKey()
  m.customProgramCacheKey=()=>wkey+'-skin-'+skinTone.join('-')
  m.onBeforeCompile=sh=>{
   woven.call(m,sh)
   sh.fragmentShader=sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    vec3 skinBase=diffuseColor.rgb;
    float skinMask=smoothstep(.01,.08,skinBase.r-skinBase.b)*(1.-smoothstep(.008,.11,max(skinBase.r,max(skinBase.g,skinBase.b))))*(1.-smoothstep(.04,.22,(skinBase.b-max(skinBase.r,skinBase.g))/max(.001,skinBase.b)));
    diffuseColor.rgb*=mix(vec3(1.),vec3(${skinTone.join(',')}),skinMask);
   `)
  }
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
const heights={generaux:1.95,raven:1.886,sand:1.83,aircrew:1.81,jump:1.84,pilot:1.874,guard:1.811,civ:1.784,marshaller:1.8}
let order=0
export function member(parent,id,x,z,yaw=0,look){
 const person=new T.Group();person.position.set(x,0,z);person.rotation.y=yaw;parent.add(person)
 person.userData.human=true
 const officer=id==='generaux',seed=order++*2.399
 let prevYaw=yaw,body=null,disposed=false,prevX=x,prevZ=z,step=seed,stride=0,pace=0
 const feet=contact(person,0,.015,.97,.76,.73,officer?.023:.014)
 feet.material.visible=false
 placed(asset(id).then(src=>{
  if(disposed)return
  body=rig(src,id,person.userData.staff,person.userData.dye,person.userData.skin);body.skin.scale.setScalar(heights[id]/src.geometry.boundingBox.max.y)
  // userData.plain leaves an operator model in its base uniform, with no
  // helmet or vest: working dress for roles like the clinic corpsman.
  body.kit=person.userData.plain?null:dress(body,id,look)
  body.skin.position.y=officer?.021:0;person.add(body.skin)
  person.updateMatrixWorld(true)
  body.skin.layers.enable(21)
  feet.material.visible=true
 }).catch(error=>console.error('Crew asset skipped:',id,error.message||error)))
 person.release=()=>{disposed=true;feet.geometry.dispose();feet.material.dispose();if(body){body.skin.material.dispose();body.skin.skeleton.dispose()}}
 person.animate=(t,dt,cam,follow=false)=>{
  if(!body)return
  const dx=person.position.x-prevX,dz=person.position.z-prevZ,length=Math.hypot(dx,dz)
  prevX=person.position.x;prevZ=person.position.z
  const treadmill=person.userData.pose==='treadmill'
  const turn=Math.abs(person.rotation.y-prevYaw)
  prevYaw=person.rotation.y
  const travel=length<1.2?length:0
  const pivot=turn>.001&&turn<1.8&&travel<turn*.21
  const walking=travel>.0001||pivot
  const {spine,neck,hip,sides}=body,phase=t*.001+seed
  if(treadmill){
   step=phase*8.9;stride=1;pace=2.95
  }else if(dt>0){
   // Blend the gait envelope both ways (it snapped on in one frame) and
   // track a smoothed pace. The pose is interpolated across the gait
   // ladder at this pace, so speeding up or slowing down crossfades
   // between layers instead of switching cycles at a threshold.
   const target=walking?1:0,rate=target>stride?3.2:5
   stride=Math.abs(target-stride)<=rate*dt?target:stride+Math.sign(target-stride)*rate*dt
   pace+=((pivot?.9:Math.min(travel/dt,7))-pace)*(1-Math.exp(-dt*6))
   if(walking)step+=(pivot?turn*.47:travel)*2*Math.PI/cycleLengthAt(pace)
  }
  const cycle=step/(2*Math.PI)%1
  const legs=stride>.003?gaitPace(cycle,pace,heights[id]):null
  if(pivot&&legs){
   for(const foot of legs.feet){foot.forward*=.13;foot.lift*=.75}
   legs.drop=.018
  }
  const pose=legs?legs.pose:null
  const swingPhase=Math.cos(step-(pose?pose.lag:.12))
  const {partner,speaking}=person.userData
  const look=partner?.position||cam.position
  const angle=Math.atan2(look.x-person.position.x,look.z-person.position.z)-person.rotation.y
  const bearing=Math.atan2(sin(angle),cos(angle))
  const watch=partner||follow||cam.position.distanceToSquared(person.position)<16&&abs(bearing)<1.45
  neck.rotation.y=watch?clamp(bearing,-.68,.68)*.82:.14*sin(phase*.87)+.106*sin(phase*.35)
  neck.rotation.x=(watch?clamp((heights[id]-.185-cam.position.y)*.48,-.18,.24):.032)+.023*sin(phase*1.67)
  neck.rotation.z=.023*cos(phase*.813)
  spine.rotation.y=.037*sin(phase*.76)+.12*stride*swingPhase+(watch?clamp(bearing,-.85,.85)*.14:0)
  spine.rotation.x=.022*sin(seed)+.016*sin(phase*2.11)+(pose?pose.lean:.066)*stride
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
    // A recovering foot tracks in toward the hip line instead of swinging
    // at full sculpt width (see footing.stanceHalfWidth).
    if(foot.lift>0)leg.position.x-=dir*(Math.abs(side.boot.origin.x)-stanceHalfWidth)*stride*.85
   }
   else{
    side.anchor=null
    leg.rotation.x=.024*dir
    knee.rotation.x=.025;boot.rotation.x=-.025
   }
   arm.rotation.z=-dir*(id==='jump'?.195:.145)+.021*sin(phase*1.3)
   arm.rotation.x=(pose?pose.armBase:.102)+(pose?pose.armSwing:.367)*swing+.043*dir*cos(phase*.75)
   elbow.rotation.x=(pose?pose.elbowBase:-.29)+(pose?pose.elbowStride:-.18)*stride-.079*sin(phase*.94+dir)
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
 }
 return person
}
