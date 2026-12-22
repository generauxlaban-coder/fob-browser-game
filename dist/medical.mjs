import {member} from './crew.mjs'
import {fixture} from './fixtures.mjs'
import {recovery} from './roster.mjs'
import {nudge} from './placement.mjs'
import {grounding} from './grounding.mjs'
import {Reflector} from './reflector.mjs'

// Medical, rebuilt December 21, 2026 (FOB rebuild shift 7, corrections
// items 5, 6, 7, 10). 20 x 14 m over two stories, replacing the 13 x 12
// clinic that shared quarters.mjs with Barracks. Ground floor carries
// the full walkable program: reception and waiting under a double-height
// atrium, nurses' station, two triage bays, treatment and consult
// rooms, pharmacy, a bathroom and a staff break room, plus the recovery
// bay whose two beds run the live injury system. The upper floor is
// built and dressed (recovery ward, consulting rooms, department
// offices) and reads from the atrium gallery; making it walkable waits
// on an engine floor-height system, as with every upper floor in the
// game today. Staff are placed figures in medical dress: no flight
// kits inside the hospital.
// Placement audit for medical-test.mjs (plan section 12): semantic
// entries (doors, desks, signs, beds, stair data) recorded as the
// module builds, so the gate can check the plan's rules headlessly.
export const medicalAudit=[]
export function medical({T,s,x,z,w,d,face,rear,base,mat,rb,B,barrier,blocks,put,rod,mark,steel,dark,blue,white,hot,cool,linen,green,canvas,table,screen}){
 function note(kind,data){medicalAudit.push({kind,...data})}
 const doorLeaves=[];let doorProgress=0,doorHold=0
 const wall=mat('painted_plaster_wall',0xf5f4eb),oak=mat('oak_veneer_01',0xe7bc87,.56)
 const accent=mat('@grey_plaster',0x287b7c),slabMat=mat('smooth_concrete_floor',0xd8d5c9,.8)
 const tile=mat('long_white_tiles',0xe5f6f2)
 const pane=new T.MeshStandardMaterial({color:0x80bac5,metalness:.5,roughness:.12,opacity:.28,transparent:true,depthWrite:false})
 const glass=(...args)=>{B(pane,...args).castShadow=false}
 const W=x-w/2,E=x+w/2,FY=3.8 // upper floor level
 function signSurface(a,y,b,width,height,Wd,H){
  const cv=document.createElement('canvas');cv.width=Wd;cv.height=H
  const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
  put(new T.PlaneGeometry(width,height),new T.MeshBasicMaterial({map:tex}),a,y,b)
  return {ctx:cv.getContext('2d'),tex}
 }
 // A chair that can face any way; seat() in campus.mjs only faces north.
 function chair(cx,cz,yaw=0,y=0,ground=true){
  if(ground)barrier(cx,cz,.47,.48)
  const c=Math.cos(yaw),sn=Math.sin(yaw)
  const at=(dx,dz)=>[cx+dx*c+dz*sn,cz-dx*sn+dz*c]
  let [ax,az]=at(0,0);B(blue,ax,y+.462,az,.47,.091,.48).rotation.y=yaw
  let [bx,bz]=at(0,.21);B(blue,bx,y+.753,bz,.46,.54,.058).rotation.y=yaw
  for(const i of [-1,1])for(const j of [-1,1]){const [lx,lz]=at(i*.18,j*.172);B(dark,lx,y+.208,lz,.04,.42,.04)}
 }
 // The hospital bed (plan section 6): one builder for the live
 // recovery pair, treatment, the triage stretchers and the ward.
 // Dimensions from plan section 1: frame 1.02 x 2.2, mattress
 // 0.91 x 2.03 x 0.15 with its top at ~0.72, casters, head/foot
 // boards, a hinged backrest and half-length rails. Local frame:
 // head at -z, length along z; yaw rotates the whole bed.
 function bed(cx,cz,{y=0,raise=0,stretcher=false,rails='half',yaw=0}={}){
  const c=Math.cos(yaw),sn=Math.sin(yaw)
  const at=(lx,lz)=>[cx+lx*c+lz*sn,cz-lx*sn+lz*c]
  const bx=(m,lx,ly,lz,w,h,d,bevel=0)=>{const [px,pz]=at(lx,lz);const o=B(m,px,y+ly,pz,w,h,d,bevel);o.rotation.y=yaw;return o}
  const fabric=mat('curtain_fabric',0xe9ede8),blanketM=mat('curtain_fabric',0x3d8a84)
  for(const j of [-1,1])for(const k of [-1,1]){
   const [px,pz]=at(.42*j,.95*k)
   const wheel=put(new T.CylinderGeometry(.0625,.0625,.05,12),dark,px,y+.0625,pz)
   wheel.rotation.set(0,yaw,Math.PI/2)
  }
  bx(steel,0,.26,0,.7,.2,1.6)
  bx(steel,0,.42,-.6,.5,.28,.5);bx(steel,0,.42,.6,.5,.28,.5)
  bx(steel,0,.53,0,1.02,.09,2.2)
  if(!stretcher){
   bx(white,0,.74,-1.14,1.02,.52,.06);bx(accent,0,.76,-1.18,.7,.3,.03)
   bx(white,0,.68,1.14,1.02,.38,.06);bx(accent,0,.69,1.18,.7,.2,.03)
  }
  bx(fabric,0,.65,.40,.91,.15,1.23)
  const hingeZ=-.215
  const restGeo=new T.BoxGeometry(.91,.15,.8);restGeo.translate(0,0,-.4)
  const [hx,hz]=at(0,hingeZ)
  const rest=put(restGeo,fabric,hx,y+.65,hz)
  rest.rotation.order='YXZ';rest.rotation.y=yaw;rest.rotation.x=raise
  bx(blanketM,0,.745,.42,.93,.05,1.16)
  bx(blanketM,0,.76,-.14,.93,.07,.1)
  const [ppx,ppz]=at(0,hingeZ-Math.cos(raise)*.55)
  const pillow=put(new T.BoxGeometry(.6,.12,.4),white,ppx,y+.65+Math.sin(raise)*.55+.09,ppz)
  pillow.rotation.order='YXZ';pillow.rotation.y=yaw;pillow.rotation.x=raise
  if(rails!=='none')for(const j of [-1,1]){
   bx(steel,.53*j,rails==='down'?.62:.9,-.5,.04,.05,.8)
   if(rails!=='down'){
    bx(steel,.53*j,.77,-.5,.04,.05,.8)
    bx(steel,.53*j,.72,-.85,.04,.36,.04);bx(steel,.53*j,.72,-.15,.04,.36,.04)
   }
  }
  const [sx,sz]=at(-.45,-1.0)
  put(new T.CylinderGeometry(.03,.03,.18,8),steel,sx,y+.62,sz)
  note('bed',{x:cx,z:cz,y,raise,stretcher})
 }
 function ivStand(cx,cz,y=0){
  rod(steel,[cx,y,cz],[cx,y+1.85,cz],.021)
  rod(steel,[cx-.16,y+1.85,cz],[cx+.16,y+1.85,cz],.014)
  B(cool,cx+.13,y+1.58,cz,.09,.24,.045)
  B(dark,cx,y+.03,cz,.34,.05,.34)
 }
 function shell(){
  // Exterior shell per redesign plan section 3: every wall segment is
  // built with rb() (mesh + barrier); glass sits only on lines a solid
  // sibling already barriers; corners are solid piers, never glass.
  // Corner piers, both floors, all four corners.
  for(const px of [W+.35,E-.35])for(const pz of [rear+.35,face-.35]){
   rb(wall,px,1.9,pz,.7,3.8,.7)
   B(wall,px,FY+1.85,pz,.7,3.7,.7)
   note('pier',{x:px,z:pz,floors:2})
  }
  // North (z=11): solid bands with punched glass between piers at the
  // room divisions, repeated upstairs.
  rb(wall,x,.45,rear,18.6,.9,.25);rb(wall,x,3.25,rear,18.6,1.1,.25)
  B(wall,x,FY+.45,rear,18.6,.9,.25);B(wall,x,FY+3.15,rear,18.6,1.1,.25)
  for(const px of [16.7,21.45,26.05]){
   rb(wall,px,1.8,rear,.6,1.8,.25);B(wall,px,FY+1.75,rear,.6,1.7,.25)
  }
  for(const [gx,gw] of [[13.55,5.7],[19.07,4.15],[23.75,4.0],[27.82,2.95]]){
   glass(gx,1.8,rear,gw,1.8,.03);glass(gx,FY+1.75,rear,gw,1.7,.03)
  }
  note('wall',{line:'north',collider:true})
  // West (x=10): solid to 2.5, clerestory glass, solid cap; upstairs
  // the same rhythm shifted to FY.
  rb(wall,W,1.25,z,.25,2.5,12.6)
  glass(W,2.9,z,.03,.8,12.6);B(wall,W,3.55,z,.25,.5,12.6)
  B(wall,W,FY+.4,z,.25,.8,12.6);glass(W,FY+1.7,z,.03,1.8,12.6);B(wall,W,FY+3.15,z,.25,1.1,12.6)
  note('wall',{line:'west',collider:true})
  // East (x=30): same rhythm, plus the stair slit window (glass
  // z 20.5..23.5, y 1.0..6.8, mullions at thirds) on the core stretch.
  rb(wall,E,1.25,16.1,.25,2.5,8.8);rb(wall,E,1.25,23.9,.25,2.5,.8)
  glass(E,2.9,16.1,.03,.8,8.8);glass(E,2.9,23.9,.03,.8,.8)
  B(wall,E,3.55,16.1,.25,.5,8.8);B(wall,E,3.55,23.9,.25,.5,.8)
  rb(wall,E,.5,22,.25,1.0,3.0)
  glass(E,3.9,22,.03,5.8,3.0)
  B(wall,E,7.15,22,.25,.7,3.0)
  B(steel,E,3.9,21.5,.3,5.8,.07);B(steel,E,3.9,22.5,.3,5.8,.07)
  B(wall,E,FY+.4,16.1,.25,.8,8.8);B(wall,E,FY+.4,23.9,.25,.8,.8)
  glass(E,FY+1.7,16.1,.03,1.8,8.8);glass(E,FY+1.7,23.9,.03,1.8,.8)
  B(wall,E,FY+3.15,16.1,.25,1.1,8.8);B(wall,E,FY+3.15,23.9,.25,1.1,.8)
  note('wall',{line:'east',collider:true})
  // South (z=25): storefront glass either side of the entrance,
  // solid bands below and above; the top band is the teal accent
  // with the white cross at x 27.
  rb(wall,14.8,.4,face,8.2,.8,.28);rb(wall,25.2,.4,face,8.2,.8,.28)
  glass(14.8,1.95,face,8.2,2.3,.03);glass(25.2,1.95,face,8.2,2.3,.03)
  for(const px of [12.85,14.9,16.95,23.15,25.2,27.25])B(dark,px,1.95,face,.08,2.3,.12)
  rb(accent,x,3.45,face,18.6,.7,.28)
  B(white,27,3.45,face+.16,.18,.6,.05);B(white,27,3.45,face+.16,.6,.18,.05)
  // Upper south: gallery glass x 10.7..23 with mullions; solid over
  // the east plate with two punched windows.
  B(wall,16.85,FY+.4,face,12.3,.8,.28);glass(16.85,FY+1.8,face,12.3,2.0,.03)
  for(const px of [12.64,14.61,16.58,18.55,20.52,22.49])B(dark,px,FY+1.8,face,.08,2.0,.12)
  B(wall,16.85,FY+3.25,face,12.3,.9,.28)
  B(wall,26.5,FY+.4,face,7,.8,.28);B(wall,26.5,FY+3.25,face,7,.9,.28)
  B(wall,23.6,FY+1.8,face,1.2,2.0,.28);B(wall,26.6,FY+1.8,face,2.0,2.0,.28);B(wall,29.5,FY+1.8,face,1.0,2.0,.28)
  glass(24.9,FY+1.8,face,1.4,2.0,.03);glass(28.3,FY+1.8,face,1.4,2.0,.03)
  note('wall',{line:'south',collider:true})
  buildEntrance()
  // Entrance canopy, posts and sign (kept from the Shift 7 shell).
  B(accent,x,2.83,face+1.43,10,.17,2.86)
  B(hot,x,2.73,face+2.62,3.74,.04,.08)
  B(blue,x,3.29,face+2.77,5.04,.76,.16)
  mark('11   /   MEDICAL',x,3.29,face+2.86,4.04,.35)
  for(const j of [-1,1]){
   rb(wall,x+j*4.72,1.4,face+2.55,.31,2.8,.33)
   B(cool,x+j*4.72,1.85,face+2.73,.041,1.49,.035)
  }
  // Upper slabs per plan section 8: north plate, gallery plate, and
  // east plate pieces that leave the elevator shaft hole and the
  // stair well open.
  B(slabMat,x,FY-.06,13.2,w,.12,4.4)
  B(slabMat,19.2,FY-.06,17.5,18.4,.12,4.2)
  B(slabMat,26.5,FY-.06,20.02,7,.12,.85)
  B(slabMat,23.875,FY-.06,22.65,1.75,.12,4.7)
  B(slabMat,25.02,FY-.06,23.85,4.05,.12,2.3)
  B(slabMat,26.9,FY-.06,21.5,.3,.12,2.4)
  B(slabMat,28.375,FY-.06,24.8,3.25,.12,.4)
  // Gallery railing along z 19.6, x 10..23, overlooking the atrium.
  B(steel,16.5,FY+.5,19.6,13.3,.07,.09)
  glass(16.5,FY+.48,19.6,13.3,.92,.03)
  for(let k=0;k<=6;k++)B(steel,10.4+k*2.1,FY+.45,19.6,.07,.9,.07)
  // Roof slab at FY+3.7, parapet cap and plant (section 3).
  B(wall,x,7.56,z,w+.73,.12,d+.64)
  B(dark,x,7.68,z,w+.76,.08,d+.67)
  for(const j of [-1,1]){
   const a=x+j*2.47
   B(steel,a,8.0,rear+1.44,1.79,.71,1.68)
   for(let i=0;i<6;i++)B(dark,a,7.74+i*.092,rear+.57,1.59,.044,.074)
   B(steel,a,7.0,rear-.24,1.45,.94,.34)
  }
  // The upstairs room light: contained like the ground floor's,
  // fixture level only (plan section 11).
  const light=new T.PointLight(0xfff1dd,44,10.5,1.6)
  light.position.set(x,FY+2.6,z);base.add(light)
 }
 // D1: the automatic sliding entrance (plan sections 2, 5, 10),
 // built locally on the entry.mjs pattern: framed glass leaves whose
 // collision boxes move with them. The proximity test is world-space
 // (entry.mjs's own is origin-local); the tick is driven from the
 // interior update closure with the camera as the player proxy.
 function buildEntrance(){
  const leafGlass=pane.clone();leafGlass.side=T.DoubleSide
  B(steel,x,2.52,face,2.6,.22,.34)
  B(dark,x-.32,2.4,face+.12,.12,.05,.05);B(dark,x+.32,2.4,face+.12,.12,.05,.05)
  for(const s of [-1,1]){
   const g=new T.Group();base.add(g)
   const cx=x+s*.55
   const add=(m,px,py,pz,bw,bh,bd)=>{const o=B(m,px,py,pz,bw,bh,bd);o.castShadow=false;g.add(o);return o}
   add(steel,cx-.52,1.19,face,.07,2.38,.09)
   add(steel,cx+.52,1.19,face,.07,2.38,.09)
   add(steel,cx,2.33,face,1.1,.1,.09)
   add(steel,cx,.06,face,1.1,.12,.09)
   add(steel,cx,1.19,face,1.1,.07,.09)
   const panel=put(new T.PlaneGeometry(1.0,2.2),leafGlass,cx,1.19,face)
   panel.castShadow=false;g.add(panel)
   const box={x:cx,z:face,w:1.1,d:.14,automatic:true,o:base}
   blocks.push(box)
   doorLeaves.push({g,box,s,cx})
  }
  note('door',{id:'D1',x,z:face,w:2.2,automatic:true})
 }
 function tickDoors(dt,player,people){
  if(!doorLeaves.length||!dt)return
  const near=p=>p&&Math.abs(p.x-x)<3.4&&Math.abs(p.z-face)<4.6
  const present=near(player)||people.some(near)
  doorHold=present?1.25:Math.max(0,doorHold-dt)
  const old=doorProgress
  doorProgress=doorHold?Math.min(1,doorProgress+dt/.55):Math.max(0,doorProgress-dt/.8)
  if(doorProgress===old)return
  const open=doorProgress*doorProgress*(3-2*doorProgress)*1.08
  for(const leaf of doorLeaves){
   leaf.g.position.x=leaf.s*open
   leaf.box.x=leaf.cx+leaf.s*open
  }
 }
 function interior(room){
  const floor=mat('terrazzo_tiles',0xe1efea)
  const clinicTile=mat('clinictile',0xdfe8e4),curtainM=mat('curtain_fabric',0x7fb3ad)
  const paperY=mat('@grey_plaster',0xe8c95a),redM=mat('@grey_plaster',0xb3312a),amberM=mat('@grey_plaster',0xc77b2a)
  const ground=grounding(T,room)
  B(floor,x,.016,z,w,.036,d)
  B(mat('@grey_plaster',0x8fa8a1),20,.03,21.6,3.4,.012,6.8)
  const beds=[],staff=[]
  function worker(id,cx,cz,yaw,opts={}){
   const o=member(room,id,cx,cz,yaw)
   Object.assign(o.userData,opts)
   staff.push(o)
   return o
  }
  // A small monitor that can face any way (campus screen() only
  // faces south): dark slab, lit face, neck and foot.
  function monitor(cx,cz,cy,yaw){
   const c=Math.cos(yaw),sn=Math.sin(yaw)
   const faceM=B(dark,cx,cy,cz,.54,.36,.04);faceM.rotation.y=yaw
   const scrM=B(cool,cx+sn*.025,cy,cz+c*.025,.48,.29,.012);scrM.rotation.y=yaw
   B(steel,cx,cy-.26,cz,.06,.16,.06);B(steel,cx,cy-.35,cz,.26,.03,.2)
  }
  function signPanel(w,h,Wd,H){
   const cv=document.createElement('canvas');cv.width=Wd;cv.height=H
   const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
   const mesh=put(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex}),0,0,0)
   return {mesh,ctx:cv.getContext('2d'),tex}
  }
  function leaf(cx,cz,w,alongZ=false){
   if(alongZ){B(wall,cx,1.05,cz,.06,2.1,w);B(dark,cx-.06,1.05,cz-w/3,.03,.06,.12);barrier(cx,cz,.12,w)}
   else{B(wall,cx,1.05,cz,w,2.1,.06);B(dark,cx+w/3,1.05,cz+.06,.12,.06,.03);barrier(cx,cz,w,.12)}
  }
  // ---- North band walls and doors (D2, D3, D4, D11) -------------
  rb(wall,13.51,1.77,15.4,6.78,3.54,.15)
  rb(wall,16.75,1.77,12.51,.14,3.54,2.78);rb(wall,16.75,1.77,15.15,.14,3.54,.5)
  leaf(16.66,13.4,1.0,true)
  note('door',{id:'D11',x:16.75,z:14.4,w:1.0})
  rb(wall,17.3,1.77,15.4,.8,3.54,.15);rb(wall,20.15,1.77,15.4,2.9,3.54,.15)
  leaf(17.2,15.3,1.0)
  note('door',{id:'D2',x:18.2,z:15.4,w:1.0})
  rb(wall,21.45,1.77,13.26,.14,3.54,4.28)
  rb(wall,22.85,1.77,15.4,2.5,3.54,.15);rb(wall,25.65,1.77,15.4,1.1,3.54,.15)
  leaf(23.6,15.3,1.0)
  note('door',{id:'D3',x:24.6,z:15.4,w:1.0})
  rb(wall,26.05,1.77,13.26,.14,3.54,4.28)
  rb(wall,27.32,.5,15.4,2.25,1.0,.15);rb(wall,29.68,.5,15.4,.65,1.0,.15)
  B(wall,27.32,2.82,15.4,2.3,1.44,.15);B(wall,29.68,2.27,15.4,.65,2.54,.15)
  leaf(28.9,15.55,.9)
  note('door',{id:'D4',x:28.9,z:15.4,w:.9})
  // ---- Middle band walls and doors (D5, D6) ----------------------
  rb(wall,11.9,1.77,15.5,3.56,3.54,.14)
  rb(wall,13.5,1.77,17.55,.14,3.54,4.1)
  rb(wall,15.25,1.77,15.5,3.3,3.54,.14)
  rb(wall,16.9,1.77,17.55,.14,3.54,4.1)
  rb(wall,10.48,1.77,19.6,.72,3.54,.15);rb(wall,12.57,1.77,19.6,1.65,3.54,.15)
  leaf(11.3,19.51,.9)
  note('door',{id:'D5',x:11.3,z:19.6,w:.9})
  rb(wall,14.52,1.77,19.6,1.85,3.54,.15);rb(wall,16.62,1.77,19.6,.55,3.54,.15)
  leaf(15.9,19.51,.9)
  note('door',{id:'D6',x:15.9,z:19.6,w:.9})
  ground.along(18.2,15.55,12.8,{yaw:Math.PI/2})
  ground.along(13.5,17.4,7.2,{yaw:0})
  // ---- 4.1 Reception / check-in ----------------------------------
  rb(accent,18.2,.495,20.3,2.0,.99,.75)
  B(accent,16.06,.45,20.3,.08,.9,.7)
  B(wall,17.6,1.02,20.3,3.3,.06,.85)
  B(wall,16.6,.87,20.3,1.2,.06,.8)
  B(white,17.6,.735,19.72,3.0,.05,.45)
  monitor(16.9,19.78,1.11,Math.PI)
  B(dark,16.9,.775,19.98,.45,.02,.15)
  B(dark,17.75,.785,19.7,.22,.05,.16);B(dark,17.75,.83,19.7,.2,.03,.05)
  fixture(room,'clipboard',18.3,.775,19.75,.25,.3)
  B(white,17.32,1.055,20.12,.08,.006,.08);B(paperY,17.44,1.055,20.2,.08,.006,.08);B(white,17.3,1.055,20.32,.08,.006,.08)
  B(dark,18.6,.785,19.7,.13,.04,.05)
  {const cup=put(new T.CylinderGeometry(.035,.032,.09,10),dark,18.85,.81,19.65)
   for(let k=0;k<3;k++)rod(dark,[18.83+k*.02,.85,19.65],[18.8+k*.03,.97,19.63],.004)}
  B(white,17.3,.79,19.6,.32,.035,.24);B(white,17.3,.865,19.6,.32,.035,.24)
  {const san=put(new T.CylinderGeometry(.03,.03,.12,8),white,19.0,.82,19.7);B(dark,19.0,.9,19.7,.03,.03,.03)}
  fixture(room,'clipboard',16.6,.925,20.3,.25,.2)
  {const pen=put(new T.CylinderGeometry(.012,.012,.09,6),dark,16.98,.95,20.45);rod(steel,[16.98,.99,20.45],[16.9,1.0,20.3],.003)}
  note('desk',{id:'reception',x:17.6,z:20.3,contents:10,top:1.05,lowered:.9})
  ground.under(17.6,20.3,3.3,.9)
  chair(17.6,19.32,Math.PI)
  // CHECK IN: double-sided, hung from the gallery slab edge (there
  // is no ceiling over the double-height lobby to hang it from).
  rod(steel,[16.9,3.68,19.62],[16.9,3.38,19.62],.014)
  rod(steel,[18.3,3.68,19.62],[18.3,3.38,19.62],.014)
  B(dark,17.6,3.15,19.62,1.66,.46,.05)
  mark('CHECK IN',17.6,3.15,19.66,1.5,.3,'#183639','#fbfaf3')
  mark('CHECK IN',17.6,3.15,19.58,1.5,.3,'#183639','#fbfaf3',Math.PI)
  note('sign',{id:'CHECK IN',faces:2,anchor:'gallery slab edge'})
  // Status board on the reception wall line behind the desk
  // (Revision 1: it covered D6 at x 14.7), slab-edge mounted at the
  // plan's coordinates, read from the lobby over the desk.
  rod(steel,[17.3,3.68,19.6],[17.3,2.9,19.6],.014)
  rod(steel,[19.3,3.68,19.6],[19.3,2.9,19.6],.014)
  B(accent,18.3,2.0,19.6,2.86,1.76,.06)
  const board=signSurface(18.3,2.0,19.64,2.7,1.6,1024,600)
  note('board',{x:18.3,z:19.64})
  // ---- 4.2 Waiting ------------------------------------------------
  for(const cx of [11.4,12.55,13.7,14.85]){
   chair(cx,23.7,0);chair(cx,21.7,Math.PI)
  }
  B(oak,13.12,.52,22.7,.9,.05,.7)
  for(const j of [-1,1])for(const k of [-1,1])B(dark,13.12+j*.38,.26,22.7+k*.28,.05,.52,.05)
  B(redM,13.0,.56,22.62,.21,.012,.3);B(blue,13.26,.56,22.8,.21,.012,.3)
  B(white,13.12,.59,22.7,.24,.07,.12)
  rb(white,16.3,.55,24.35,.42,1.1,.42)
  B(blue,16.3,1.36,24.35,.3,.52,.3)
  fixture(room,'wheelchair_01',10.65,.02,22.85,1,Math.PI)
  barrier(10.65,22.85,1.0,1.3)
  fixture(room,'potted_plant_01',10.7,.02,24.3,.8,.4)
  B(dark,23.6,1.5,24.88,1.5,1.9,.06)
  const dir=signPanel(1.4,1.8,512,640)
  dir.mesh.position.set(23.6,1.5,24.84);dir.mesh.rotation.y=Math.PI
  {
   const c=dir.ctx;c.fillStyle='#12211f';c.fillRect(0,0,512,640)
   c.fillStyle='#f2e7c8';c.font='700 44px system-ui';c.fillText('MEDICAL',28,64)
   c.font='500 25px system-ui';c.fillStyle='#cfe3dd'
   const lines=['RECEPTION · WAITING','TRIAGE · TREATMENT','CONSULT 02','PHARMACY','RECOVERY — WARD 2 ↑','RADIOLOGY','CARDIOLOGY','NEUROLOGY','ORTHOPEDICS','OPHTHALMOLOGY','DERMATOLOGY','LABORATORY','PHYSICAL THERAPY','BEHAVIORAL HEALTH']
   lines.forEach((t,i)=>c.fillText(t,28,130+i*36))
   dir.tex.needsUpdate=true
  }
  // ---- 4.3 Nurses' station ----------------------------------------
  rb(accent,20.85,.49,17.9,2.7,.98,.75)
  rb(accent,22.65,.35,17.9,.9,.7,.75)
  B(wall,20.85,1.005,17.9,2.8,.05,.85)
  B(wall,22.65,.725,17.9,1.0,.05,.85)
  monitor(20.3,17.75,1.3,Math.PI);monitor(21.6,17.75,1.3,Math.PI)
  fixture(room,'classic_laptop',22.0,1.05,18.05,.5,.2)
  fixture(room,'stationery_supplies',20.85,1.05,18.1,.6,0)
  fixture(room,'clipboard',21.15,1.05,17.7,.25,-.4)
  B(dark,19.85,1.06,18.05,.22,.05,.16)
  B(steel,19.62,1.22,17.9,.08,.36,.6)
  for(let k=0;k<4;k++)B(dark,19.62,1.22,17.68+k*.15,.1,.3,.02)
  {const san=put(new T.CylinderGeometry(.03,.03,.12,8),white,22.35,1.1,17.7)}
  note('desk',{id:'station',x:21.3,z:17.9,contents:7,top:1.02})
  ground.under(21.3,17.9,3.7,.9)
  rb(oak,23.42,.55,17.9,.6,1.1,.5)
  B(white,23.42,1.32,17.9,.5,.28,.4)
  B(white,23.42,1.5,17.9,.3,.02,.24)
  chair(20.6,16.95,Math.PI);chair(22.2,16.95,Math.PI)
  worker('civ',20.6,16.95,0,{pose:'bench',dye:[3.2,3.2,3.1],skin:[1.16,1.0,.86]})
  worker('civ',22.2,16.95,0,{pose:'bench',dye:[.45,1.6,1.45],skin:[.65,.47,.35]})
  // ---- 4.4 Triage: two curtained bays, heads to the east wall -----
  for(const bz of [16.75,18.85]){
   bed(28.72,bz,{stretcher:true,yaw:-Math.PI/2})
   barrier(28.72,bz,2.3,1.1)
   ground.under(28.72,bz,2.3,1.1)
   ivStand(29.3,bz-.75)
   monitor(29.8,bz,1.5,-Math.PI/2)
   B(white,29.72,1.85,bz,.25,.7,1.2)
   rod(steel,[27.45,2.55,bz-.95],[27.45,2.55,bz+.95],.02)
   B(curtainM,28.6,1.6,bz+.62,2.3,1.9,.03)
  }
  rod(steel,[27.45,2.55,17.8],[29.8,2.55,17.8],.02)
  B(curtainM,28.6,1.6,17.8,2.3,1.9,.03)
  fixture(room,'industrial_storage_cart',26.85,.02,17.8,1.0,0)
  barrier(26.85,17.8,1.0,.68)
  mark('01 / TRIAGE',29.88,2.62,17.8,1.5,.34,'#183639','#fbfaf3',-Math.PI/2)
  mark('BAY 1',29.88,2.2,16.75,.9,.28,'#183639','#fbfaf3',-Math.PI/2)
  mark('BAY 2',29.88,2.2,18.85,.9,.28,'#183639','#fbfaf3',-Math.PI/2)
  // ---- 4.5 Recovery bay: the live beds ----------------------------
  mark('RECOVERY',13.7,2.7,11.14,2.2,.4,'#183639','#fbfaf3')
  for(const [i,bx] of [12.3,15.1].entries()){
   bed(bx,12.32,{raise:i?0.26:0.52})
   barrier(bx,12.32,1.1,2.3)
   ground.under(bx,12.32,1.2,2.4)
   const scr=signSurface(bx,1.6,11.16,.62,.4,256,160)
   const patient=member(room,'sand',bx,12.5,0)
   patient.position.set(bx,.78,12.5)
   patient.rotation.y=Math.PI
   patient.userData.pose='patient'
   beds.push({patient,scr})
  }
  rb(oak,13.7,.375,11.75,.55,.75,.45)
  fixture(room,'clipboard',13.7,.78,11.75,.25,.2)
  {const jug=put(new T.CylinderGeometry(.06,.06,.15,8),white,13.85,.83,11.7)}
  rod(steel,[13.7,2.55,11.6],[13.7,2.55,13.8],.02)
  B(curtainM,13.7,1.6,12.9,.03,1.9,1.3)
  rb(redM,10.62,.5,13.8,.5,1.0,.85)
  for(let k=0;k<3;k++)B(dark,10.89,.3+k*.28,13.8,.02,.04,.7)
  B(dark,10.62,1.1,13.8,.35,.18,.35)
  B(steel,10.5,1.22,13.68,.08,.05,.12);B(steel,10.5,1.22,13.92,.08,.05,.12)
  ground.under(10.62,13.8,.6,.95)
  fixture(room,'vintage_crutches_01',16.35,.02,15.05,.34,.4)
  worker('sand',13.9,15.78,Math.PI,{plain:true,skin:[.86,.68,.55]})
  // ---- 4.8 Treatment ----------------------------------------------
  bed(19.2,12.32,{rails:'down'})
  barrier(19.2,12.32,1.1,2.3)
  ground.under(19.2,12.32,1.2,2.4)
  rb(accent,17.35,.45,12.5,.55,.9,1.7)
  B(white,17.35,.92,12.5,.6,.05,1.75)
  fixture(room,'medical_box',17.35,.97,12.1,.55,0)
  fixture(room,'medical_box',17.35,.97,12.9,.5,.3)
  B(dark,17.35,.93,11.85,.4,.03,.4)
  {const f=put(new T.CylinderGeometry(.025,.025,.14,8),steel,17.35,1.0,11.72)}
  rod(steel,[17.35,1.06,11.72],[17.35,1.02,11.88],.012)
  B(white,17.3,1.85,12.5,.3,.7,1.6)
  glass(17.47,1.85,12.5,.02,.6,1.5)
  fixture(room,'medical_box',17.28,1.62,12.2,.4,0)
  fixture(room,'medical_box',17.28,1.62,12.8,.4,.3)
  note('desk',{id:'treatment-counter',x:17.35,z:12.5,contents:5,top:.9})
  rod(steel,[19.2,2.6,11.2],[19.2,2.5,12.0],.025)
  rod(steel,[19.2,2.5,12.0],[19.2,2.2,12.45],.025)
  B(cool,19.2,2.15,12.5,.3,.08,.3)
  ivStand(18.5,11.9)
  {const seat=put(new T.CylinderGeometry(.175,.175,.05,12),dark,19.9,.55,13.6)
   const col=put(new T.CylinderGeometry(.03,.03,.5,8),steel,19.9,.28,13.6)
   const bs=put(new T.CylinderGeometry(.2,.22,.03,12),dark,19.9,.02,13.6)}
  monitor(21.32,12.6,1.5,-Math.PI/2)
  mark('TREATMENT',18.2,2.62,15.49,1.8,.34,'#183639','#fbfaf3')
  worker('civ',20.5,14.2,-Math.PI/2,{pose:'chart',dye:[.3,1.1,1.3],skin:[1.0,.84,.7]})
  // ---- 4.9 Consult --------------------------------------------------
  table(24.3,13.2,1.6,.8,white,.74)
  chair(24.16,14.02,0);chair(24.3,12.35,Math.PI)
  monitor(24.0,13.1,.95,.3)
  fixture(room,'medical_box',24.7,.77,13.3,.5,.5)
  rod(steel,[24.75,.76,12.95],[24.6,.98,13.05],.012)
  B(cool,24.58,1.0,13.06,.09,.05,.09)
  note('desk',{id:'consult',x:24.3,z:13.2,contents:4,top:.74})
  rb(oak,25.55,.4,13.2,.5,.8,1.6)
  fixture(room,'industrial_microscope',25.5,.83,13.2,.3,.25)
  fixture(room,'drawer_cabinet',22.6,.02,11.34,1,0)
  const anat=signPanel(.9,1.2,256,340)
  anat.mesh.position.set(25.9,1.7,13.2);anat.mesh.rotation.y=-Math.PI/2
  {
   const c=anat.ctx;c.fillStyle='#e9e4d2';c.fillRect(0,0,256,340)
   c.strokeStyle='#31413c';c.lineWidth=5
   c.beginPath();c.arc(128,62,30,0,7);c.stroke()
   c.beginPath();c.moveTo(128,92);c.lineTo(128,215);c.stroke()
   for(let k=0;k<4;k++){c.beginPath();c.arc(128,120+k*22,34+k*3,3.4,5.9);c.stroke();c.beginPath();c.arc(128,120+k*22,34+k*3,6.0,2.6);c.stroke()}
   c.beginPath();c.moveTo(128,215);c.lineTo(98,300);c.moveTo(128,215);c.lineTo(158,300);c.moveTo(128,110);c.lineTo(72,168);c.moveTo(128,110);c.lineTo(184,168);c.stroke()
   anat.tex.needsUpdate=true
  }
  mark('02 / CONSULT',24.6,2.62,15.49,1.9,.34,'#183639','#fbfaf3')
  // ---- 4.10 Pharmacy ------------------------------------------------
  B(white,27.3,1.0,15.4,1.4,.06,.5)
  glass(26.95,1.52,15.42,.68,.88,.02)
  glass(27.75,1.52,15.3,.68,.88,.02)
  B(dark,27.3,2.0,15.4,1.5,.06,.08);B(dark,27.3,1.06,15.4,1.5,.05,.08)
  mark('PHARMACY',27.3,2.35,15.49,1.7,.34,'#183639','#fbfaf3')
  fixture(room,'steel_frame_shelves_01',26.95,.02,11.95,1.6,0)
  fixture(room,'steel_frame_shelves_01',29.35,.02,13.9,1.6,Math.PI/2)
  fixture(room,'medical_box',26.95,.9,11.95,.6,0)
  fixture(room,'medical_box',26.95,.48,11.95,.5,.3)
  fixture(room,'medical_box',29.35,.9,13.6,.5,Math.PI/2)
  fixture(room,'medical_box',29.35,.48,14.2,.5,Math.PI/2+.3)
  rb(accent,28.6,.45,11.8,1.6,.9,.5)
  B(white,28.6,.92,11.8,1.7,.05,.55)
  B(dark,28.3,.96,11.8,.22,.07,.18)
  {const dial=put(new T.CylinderGeometry(.05,.05,.03,10),steel,28.3,1.02,11.8)}
  for(let k=0;k<6;k++){
   const bot=put(new T.CylinderGeometry(.03,.03,.09,8),k%3?white:amberM,28.75+k*.11,.965,11.72+(k%2)*.14)
  }
  note('desk',{id:'pharmacy-counter',x:28.6,z:11.8,contents:8,top:.9})
  fixture(room,'drawer_cabinet',29.25,.02,12.35,1.2,Math.PI)
  worker('civ',28.2,12.6,Math.PI,{pose:'chart',dye:[3.2,3.2,3.1],skin:[1.24,1.1,.95]})
  worker('civ',12.55,23.7,Math.PI,{pose:'bench',skin:[.58,.41,.29]})
  // ---- 4.6 WC -------------------------------------------------------
  B(clinicTile,11.85,.032,17.55,3.1,.015,4.1)
  B(clinicTile,11.85,.7,15.57,3.1,1.4,.03)
  B(clinicTile,10.125,.7,17.55,.03,1.4,4.1)
  B(clinicTile,13.43,.7,17.55,.03,1.4,4.1)
  B(clinicTile,10.57,.7,19.53,.55,1.4,.03);B(clinicTile,12.57,.7,19.53,1.65,1.4,.03)
  rb(wall,11.45,1.05,16.25,.06,2.1,1.5)
  B(wall,10.62,1.05,17.0,.24,2.1,.05);B(wall,11.57,1.05,17.0,.24,2.1,.05)
  B(wall,11.09,1.05,17.0,.7,2.1,.05);barrier(11.09,17.0,.7,.08)
  B(wall,11.5,1.05,16.65,.05,2.1,.7);barrier(11.5,16.65,.08,.7)
  for(const tx of [10.97,11.92]){
   B(white,tx,.85,15.68,.45,.5,.14)
   const bowl=put(new T.CylinderGeometry(.16,.22,.4,10),white,tx,.25,16.0)
   B(white,tx,.47,15.98,.42,.05,.5)
  }
  B(white,10.42,.83,18.35,.55,.06,1.9)
  for(const sz of [17.75,18.95]){
   B(dark,10.45,.85,sz,.4,.02,.45)
   const f=put(new T.CylinderGeometry(.02,.02,.12,8),steel,10.27,.95,sz)
   rod(steel,[10.27,1.0,sz],[10.45,.99,sz],.01)
  }
  B(dark,10.16,1.6,18.35,.04,1.05,2.0)
  const mirror1=new Reflector(new T.PlaneGeometry(1.9,.95),{textureWidth:512,textureHeight:512,color:0x889999})
  mirror1.position.set(10.19,1.6,18.35);mirror1.rotation.y=Math.PI/2
  room.add(mirror1)
  note('mirror',{room:'wc-ground',reflector:true})
  B(white,13.2,1.1,19.3,.12,.35,.25)
  rb(dark,13.1,.3,19.25,.35,.6,.3)
  mark('WC',11.3,2.3,19.69,.7,.3,'#183639','#fbfaf3')
  // ---- 4.7 Staff break room -----------------------------------------
  table(15.2,17.4,1.3,.8,oak,.74)
  chair(14.5,17.4,-Math.PI/2);chair(15.9,17.4,Math.PI/2);chair(15.2,16.55,Math.PI)
  rb(oak,14.9,.5,15.85,2.3,1.0,.5)
  fixture(room,'plastic_thermos',14.6,1.03,15.85,.15,0)
  B(white,15.6,1.2,15.85,.5,.32,.35);B(dark,15.6,1.2,16.04,.4,.24,.02)
  {const m1=put(new T.CylinderGeometry(.04,.035,.08,8),white,15.9,1.06,15.8)
   const m2=put(new T.CylinderGeometry(.04,.035,.08,8),redM,15.75,1.06,15.92)}
  rb(white,16.42,.85,15.9,.65,1.7,.6)
  rod(steel,[16.08,1.25,15.9],[16.08,.85,15.9],.015)
  ground.under(16.42,15.9,.75,.7)
  B(oak,13.58,1.6,17.5,.04,.9,1.4)
  for(const [py,pz] of [[1.85,17.15],[1.85,17.85],[1.4,17.5],[1.35,17.9]])B(white,13.61,py,pz,.02,.2,.16)
  mark('STAFF',15.9,2.35,19.69,.95,.3,'#183639','#fbfaf3')

  // ---- Section 5: the core. D7 double door, a real dog-leg stair
  // and the elevator shaft, south-east corner. Geometry and
  // collision are correct; traversal waits on the floor-height
  // engine, like every upper floor in the game.
  rb(wall,24.6,1.77,21.15,.14,3.54,2.9);rb(wall,24.6,1.77,24.55,.14,3.54,.7)
  // D7's north leaf sits closed in the opening plane: swung open it
  // would lie inside the elevator shaft's west wall (x 24.69..24.81
  // covers the fold-back line), and the old panel there was buried
  // in that wall with its face coplanar with the wall's face.
  B(wall,24.6,1.05,23.0,.06,2.1,.8);barrier(24.6,23.0,.12,.8)
  B(wall,25.02,1.05,24.28,.84,2.1,.06);barrier(25.02,24.28,.84,.12)
  B(dark,24.6,2.62,23.4,.06,.4,1.7)
  mark('STAIRS',24.56,2.62,23.4,1.5,.3,'#183639','#fbfaf3',-Math.PI/2)
  mark('STAIRS',24.64,2.62,23.4,1.5,.3,'#183639','#fbfaf3',Math.PI/2)
  note('door',{id:'D7',x:24.6,z:23.4,w:1.6})
  note('sign',{id:'STAIRS',faces:2})
  {const ext=put(new T.CylinderGeometry(.07,.07,.5,10),redM,24.42,.8,23.4)
   B(dark,24.42,1.1,23.4,.05,.1,.05)}
  // Dog-leg stair: flight A up the east side going north, landing,
  // flight B back south to FY. Solid tread boxes, a barrier strip
  // per tread, handrails both sides of both flights.
  for(let k=0;k<10;k++){
   const top=(k+1)*.1727,cz=24.55-(k+.5)*.28
   B(slabMat,29.22,top/2,cz,1.25,top,.28);barrier(29.22,cz,1.25,.28)
  }
  B(slabMat,28.5,1.81,21.1,2.8,.18,1.3);barrier(28.5,21.1,2.8,1.3)
  rb(wall,28.5,.86,20.42,2.8,1.72,.08)
  B(slabMat,29.9,.86,21.1,.08,1.72,1.3)
  rb(wall,27.08,.86,20.52,.1,1.72,.15);rb(wall,27.08,.86,21.57,.1,1.72,.35)
  B(wall,27.08,1.0,21.0,.06,1.68,.8);barrier(27.08,21.0,.12,.8)
  B(dark,27.03,1.0,20.72,.03,.05,.12)
  note('door',{id:'D10',x:27.08,z:21.0,w:.8})
  rb(wall,27.08,1.9,23.17,.12,3.8,2.86)
  for(let k=0;k<10;k++){
   const top=1.9+(k+1)*.1727,cz=21.75+(k+.5)*.28
   B(slabMat,27.82,top/2,cz,1.25,top,.28);barrier(27.82,cz,1.25,.28)
  }
  B(slabMat,27.82,3.71,24.69,1.25,.18,.28);barrier(27.82,24.69,1.25,.28)
  rod(steel,[28.58,1.07,24.55],[28.58,2.8,21.75],.025)
  rod(steel,[29.83,1.07,24.55],[29.83,2.8,21.75],.025)
  rod(steel,[27.18,2.8,21.75],[27.18,4.5,24.55],.025)
  rod(steel,[28.47,2.8,21.75],[28.47,4.5,24.55],.025)
  rod(steel,[27.12,2.8,20.5],[27.12,2.8,21.7],.025)
  note('stair',{flights:2,risers:22,tread:.28,landing:1.3,rails:5})
  ground.under(28.47,22.5,2.85,4.15)
  // Elevator: shaft walls full height, doors closed on the south
  // face both floors, cab dressed behind them.
  rb(wall,24.75,3.8,21.5,.12,7.6,2.4)
  rb(wall,26.75,3.8,21.5,.12,7.6,2.4)
  rb(wall,25.75,3.8,20.3,1.88,7.6,.12)
  rb(wall,24.95,3.8,22.7,.4,7.6,.12);rb(wall,26.55,3.8,22.7,.4,7.6,.12)
  B(wall,25.75,2.97,22.7,1.2,1.66,.12);B(wall,25.75,6.77,22.7,1.2,1.66,.12)
  B(steel,25.45,1.05,22.7,.6,2.1,.06);B(steel,26.05,1.05,22.7,.6,2.1,.06)
  B(steel,25.45,FY+1.05,22.7,.6,2.1,.06);B(steel,26.05,FY+1.05,22.7,.6,2.1,.06)
  barrier(25.75,22.7,1.2,.12)
  B(clinicTile,25.75,.03,21.5,1.88,.02,2.28)
  B(cool,25.75,2.3,21.5,1.2,.04,.8)
  rod(steel,[24.85,.9,20.45],[24.85,.9,22.55],.02)
  B(dark,26.5,1.1,22.78,.08,.14,.03);B(dark,26.5,FY+1.1,22.78,.08,.14,.03)
  mark('ELEVATOR',25.75,2.35,22.78,1.1,.26,'#183639','#fbfaf3')
  mark('ELEVATOR',25.75,FY+2.35,22.78,1.1,.26,'#183639','#fbfaf3')
  note('door',{id:'D8',x:25.75,z:22.7,w:1.2})
  note('sign',{id:'ELEVATOR',faces:2})

  // ---- Upper floor (y = FY), plan section 8: recovery ward,
  // three consult rooms, upper WC, laboratory. Built, dressed,
  // staffed and lit; walkability waits on the floor-height engine.
  B(floor,20,FY+.005,15.3,19.6,.02,8.2)
  B(floor,26.5,FY+.005,22.3,6.6,.02,5.0)
  function desk(cx,cz){
   B(oak,cx,FY+.74,cz,1.5,.05,.7)
   B(oak,cx-.68,FY+.37,cz,.06,.74,.64);B(oak,cx+.68,FY+.37,cz,.06,.74,.64)
  }
  function upstairs(id,cx,cz,yaw,opts={}){
   const o=member(room,id,cx,cz,yaw)
   o.position.set(cx,FY,cz)
   Object.assign(o.userData,opts)
   staff.push(o)
  }
  function upLeaf(cx){
   B(wall,cx,FY+1.05,15.31,.9,2.1,.06)
  }
  // Ward 2: four beds, three heads to the north wall, one rotated
  // against the west wall.
  mark('RECOVERY WARD',14.4,FY+2.6,11.14,2.7,.4,'#183639','#fbfaf3')
  for(const [i,bx] of [11.6,14.0,16.4].entries()){
   bed(bx,12.32,{y:FY,raise:i===1?.26:0})
   rb(oak,bx+1.2,FY+.375,11.75,.55,.75,.45)
  }
  bed(11.32,14.1,{y:FY,yaw:Math.PI/2})
  ivStand(12.15,11.6,FY);ivStand(14.85,11.6,FY)
  for(const rx of [12.8,15.2]){
   rod(steel,[rx,FY+2.55,11.6],[rx,FY+2.55,13.8],.02)
   B(curtainM,rx,FY+1.6,12.9,.03,1.9,1.3)
  }
  desk(16.8,18.9)
  fixture(room,'classic_laptop',16.8,FY+.79,18.9,.5,0)
  chair(16.8,18.2,Math.PI,FY,false)
  upstairs('civ',14.4,18.55,0,{pose:'chart',dye:[.45,1.6,1.45],skin:[.79,.61,.48]})
  // The z 15.4 wall and its D9 doors.
  rb(wall,13.71,FY+1.77,15.4,7.18,3.54,.15);rb(wall,18.9,FY+1.77,15.4,1.2,3.54,.15)
  rb(wall,22.2,FY+1.77,15.4,3.45,3.54,.15);rb(wall,26.2,FY+1.77,15.4,2.55,3.54,.15)
  rb(wall,29.2,FY+1.77,15.4,1.4,3.54,.15)
  upLeaf(17.75);upLeaf(19.95);upLeaf(24.4);upLeaf(27.95)
  note('door',{id:'D9',x:17.8,z:15.4,w:1.0,upper:true})
  note('door',{id:'D9',x:20.0,z:15.4,w:1.0,upper:true})
  note('door',{id:'D9',x:24.45,z:15.4,w:1.0,upper:true})
  note('door',{id:'D9',x:28.0,z:15.4,w:1.0,upper:true})
  rb(wall,18.75,FY+1.77,13.26,.14,3.54,4.28)
  rb(wall,22.55,FY+1.77,13.26,.14,3.54,4.28)
  rb(wall,26.15,FY+1.77,13.26,.14,3.54,4.28)
  // Cardiology.
  desk(20.3,12.6);chair(20.3,13.35,0,FY,false)
  fixture(room,'industrial_storage_cart',19.3,FY+.02,12.8,.7,.3)
  B(dark,19.3,FY+1.0,12.8,.4,.25,.3);B(cool,19.08,FY+1.02,12.8,.02,.18,.24)
  fixture(room,'medical_box',20.3,FY+.79,12.45,.5,.4)
  note('desk',{id:'cardiology',x:20.3,z:12.6,contents:4,top:.74,upper:true})
  mark('CARDIOLOGY',20.0,FY+2.5,15.49,1.9,.34,'#183639','#fbfaf3')
  upstairs('civ',21.6,12.8,-Math.PI/2,{pose:'chart',dye:[3.2,3.2,3.1],skin:[.52,.36,.25]})
  // Neurology.
  desk(23.9,12.6);chair(23.9,13.35,0,FY,false)
  fixture(room,'medical_box',23.9,FY+.79,12.45,.5,.4)
  note('desk',{id:'neurology',x:23.9,z:12.6,contents:4,top:.74,upper:true})
  mark('NEUROLOGY',24.45,FY+2.5,15.49,1.9,.34,'#183639','#fbfaf3')
  // Radiology.
  desk(27.9,12.6);chair(27.9,13.35,0,FY,false)
  B(dark,27.9,FY+1.7,11.16,1.3,.6,.05)
  B(cool,27.9,FY+1.7,11.21,1.2,.5,.02)
  B(dark,27.62,FY+1.7,11.24,.42,.42,.012);B(dark,28.18,FY+1.7,11.24,.42,.42,.012)
  B(mat('@grey_plaster',0x5a6068),28.3,FY+1.05,15.22,.55,1.15,.05)
  mark('RADIOLOGY',28.0,FY+2.5,15.49,1.9,.34,'#183639','#fbfaf3')
  // Upper WC: one stall, one sink, Medical's second and last
  // Reflector.
  rb(wall,11.71,FY+1.77,15.5,3.18,3.54,.14)
  rb(wall,13.3,FY+1.77,16.9,.14,3.54,2.8)
  rb(wall,10.71,FY+1.77,18.3,1.18,3.54,.14);rb(wall,12.75,FY+1.77,18.3,1.1,3.54,.14)
  B(wall,11.75,FY+1.05,18.21,.9,2.1,.06)
  note('door',{id:'D9',x:11.75,z:18.3,w:.9,upper:true})
  B(clinicTile,11.8,FY+.03,16.9,3.0,.015,2.8)
  rb(wall,11.55,FY+1.05,16.25,.06,2.1,1.5)
  B(wall,11.0,FY+1.05,17.0,.9,2.1,.05)
  B(white,11.0,FY+.85,15.68,.45,.5,.14)
  {const bowl=put(new T.CylinderGeometry(.16,.22,.4,10),white,11.0,FY+.25,16.0)}
  B(white,11.0,FY+.47,15.98,.42,.05,.5)
  B(white,10.42,FY+.83,17.6,.55,.06,.9)
  B(dark,10.45,FY+.85,17.6,.4,.02,.45)
  {const f=put(new T.CylinderGeometry(.02,.02,.12,8),steel,10.27,FY+.95,17.6)}
  rod(steel,[10.27,FY+1.0,17.6],[10.45,FY+.99,17.6],.01)
  B(dark,10.16,FY+1.6,17.6,.04,1.05,.95)
  const mirror2=new Reflector(new T.PlaneGeometry(.85,.95),{textureWidth:512,textureHeight:512,color:0x889999})
  mirror2.position.set(10.19,FY+1.6,17.6);mirror2.rotation.y=Math.PI/2
  room.add(mirror2)
  note('mirror',{room:'wc-upper',reflector:true})
  // Laboratory on the east plate, west of the stair well.
  rb(accent,25.5,FY+.45,24.48,2.4,.9,.7)
  B(white,25.5,FY+.92,24.48,2.5,.05,.75)
  fixture(room,'industrial_microscope',25.2,FY+.95,24.42,.3,.25)
  for(let k=0;k<3;k++)B(white,25.95+k*.14,FY+.97,24.4,.09,.05,.09)
  for(let k=0;k<4;k++){const tube=put(new T.CylinderGeometry(.012,.012,.09,6),k%2?redM:blue,25.97+k*.09,FY+1.02,24.4)}
  fixture(room,'medical_box',26.35,FY+.95,24.5,.45,.2)
  note('desk',{id:'lab-bench',x:25.5,z:24.48,contents:5,top:.9,upper:true})
  fixture(room,'steel_frame_shelves_01',23.6,FY+.02,20.15,1.6,Math.PI/2)
  mark('LABORATORY',26.82,FY+2.5,21.5,1.7,.34,'#183639','#fbfaf3',Math.PI/2)
  upstairs('civ',25.2,23.6,Math.PI,{pose:'chart',skin:[.47,.32,.22]})
  // Arrival railing: well west edge and north end, gap at the
  // flight B arrival (z 23.9..24.6).
  rod(steel,[27.05,FY+1.0,20.45],[27.05,FY+1.0,23.9],.03)
  rod(steel,[27.05,FY+1.0,20.45],[29.9,FY+1.0,20.45],.03)
  for(const rz of [20.6,21.7,22.8,23.8])B(steel,27.05,FY+.5,rz,.05,1.0,.05)
  for(const rx of [27.9,28.9,29.85])B(steel,rx,FY+.5,20.45,.05,1.0,.05)
  // East hall working gear and wayfinding: gurney parked in the
  // lobby by the stair door (the stair hall has no free footprint
  // once the real stair fills its block), supply cart clear of
  // D7's approach, kick plates and scuff rails.
  const gurney=new T.Group();gurney.position.set(24.05,0,21.0);room.add(gurney)
  for(const j of [-1,1])for(const k of [-1,1]){const leg=new T.Mesh(new T.BoxGeometry(.06,.62,.06),steel);leg.position.set(.28*j,.31,1.0*k);gurney.add(leg)}
  const gframe=new T.Mesh(new T.BoxGeometry(.95,.09,2.3),steel);gframe.position.y=.68;gurney.add(gframe)
  const gpad=new T.Mesh(new T.BoxGeometry(.9,.11,2.2),linen);gpad.position.y=.79;gurney.add(gpad)
  barrier(24.05,21.0,1.1,2.4)
  ivStand(28.3,19.9)
  fixture(room,'industrial_storage_cart',22.8,.02,20.55,1.1,.5)
  barrier(22.8,20.55,1.25,1.1)
  B(dark,16.5,3.08,20.7,2.7,.52,.06)
  mark('MEDICAL',16.5,3.08,20.74,2.3,.34)
  rod(steel,[15.4,3.62,20.7],[15.4,3.36,20.7],.014)
  rod(steel,[17.6,3.62,20.7],[17.6,3.36,20.7],.014)
  const scuff=mat('@grey_plaster',0x5d7370)
  B(scuff,18.2,.95,15.32,2.3,.5,.02)
  B(scuff,24.75,.95,15.32,1.6,.5,.02)
  B(scuff,13.25,.95,19.515,5.9,.5,.02)
  B(scuff,26.13,.95,17.6,.02,.5,3.2)
  B(scuff,11.35,.95,15.32,2.2,.5,.02)
  for(const bx of [12.3,15.1])B(scuff,bx,.95,11.135,1.5,.5,.02)
  B(dark,19.35,.45,24.9,.5,.9,.03);B(dark,20.65,.45,24.9,.5,.9,.03)

  let shown='',lastDoorT=null
  return (t,cam)=>{
   if(!room.visible)return
   // D1 runs on wall-clock time, not submitted frames: the render
   // loop can skip seconds of frames while a GPU fence is pending
   // (game.mjs canDraw), and the old fixed per-call step (dt clamped
   // to .05 against a millisecond timestamp) left the leaves shut in
   // the player's face on device. t is a RAF millisecond timestamp;
   // the doors get the real elapsed seconds, capped so a long stall
   // opens them in one step instead of never.
   const doorDt=lastDoorT==null?0:Math.min(.5,Math.max(0,(t-lastDoorT)/1000));lastDoorT=t
   tickDoors(doorDt,cam?.position,staff.map(o=>o.position))
   const state=recovery(s),lines=['MEDICAL STATUS']
   if(state.patients.length)state.patients.forEach((p,i)=>lines.push(`${['BED 1','BED 2'][i]}  ${p.name.toUpperCase()}  ${state.percent}%`))
   else lines.push('RECOVERY CLEAR','NO INJURIES ON THE BOARD')
   lines.push(state.minutes?`NEXT OPERATOR READY ${state.minutes} MIN`:'ALL OPERATORS READY','RECEPTION OPEN 24 HOURS')
   const key=lines.join('|')
   if(key!==shown){
    shown=key
    const c=board.ctx;c.fillStyle='#101d1b';c.fillRect(0,0,1024,600)
    c.fillStyle='#183f3a';c.fillRect(0,0,1024,104)
    c.fillStyle='#f2e7c8';c.font='700 56px system-ui';c.fillText(lines[0],42,72)
    c.font='600 47px system-ui'
    lines.slice(1).forEach((line,i)=>{c.fillStyle=i?'#cfe3dd':'#ffd166';c.fillText(line,42,190+i*82)})
    board.tex.needsUpdate=true
    for(const [i,b] of beds.entries()){
     const p=state.patients[i],cc=b.scr.ctx
     cc.fillStyle='#0d1f24';cc.fillRect(0,0,256,160)
     cc.fillStyle=p?'#ffd166':'#8fe3b0';cc.font='700 25px system-ui'
     cc.fillText(p?p.name.toUpperCase():'VACANT',14,38)
     cc.fillStyle='#d7e8e2';cc.font='600 22px system-ui'
     cc.fillText(p?`RECOVERY ${state.percent}%`:'READY',14,76)
     cc.fillText(p?'REST · FLUIDS · OBSERVE':'',14,112)
     b.scr.tex.needsUpdate=true
     b.patient.userData.id=p?.id||'sand'
     b.patient.userData.status=p?'patient':null
     b.patient.visible=!!p
    }
   }
   for(const o of staff)o.animate(t,.033,base)
  }
 }
 return {shell,interior}
}
