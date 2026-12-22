import {names,loss} from './roster.mjs'
import {nudge} from './placement.mjs'
import {fixture} from './fixtures.mjs'
import {member} from './crew.mjs'

// Barracks, rebuilt December 21, 2026 (FOB rebuild shift 9, plan
// section 1, corrections item 10). 17 x 16 m over two stories,
// replacing the 14 x 14 single-story quarters. Ground floor keeps
// the two six-person berthing sections with their named lockers and
// the loss system untouched, plus the dayroom and a washroom that
// gains two WC stalls (standing rule: every building gets a
// bathroom). Upper floor: a second berthing floor along the rear
// wall, a locker row, an upper washroom stacked over the ground
// one, and an upper dayroom corner on the gallery over the
// double-height dayroom well. The upper floor is built, dressed,
// staffed and lit but not walkable: the engine has no floor-height
// movement system, as with Medical and Operations.
export function quarters({T,s,x,z,w,d,name,face,rear,base,mat,rb,B,barrier,put,rod,mark,steel,dark,blue,white,hot,cool,linen,green,canvas,table,seat,screen}){
 const wall=mat('painted_plaster_wall',0xf5f4eb),oak=mat('oak_veneer_01',0xe7bc87,.56)
 // Exterior plinth course (FOB exteriors pass): darker cast band at
 // the foot of the side and rear walls, matching Operations. The face
 // already carries its .78 m base band under the glass.
 const plinth=mat('smooth_concrete_floor',0x8e8a7d,.85)
 const accent=mat('@grey_plaster',0x475a65)
 const slabMat=mat('smooth_concrete_floor',0xd8d5c9,.8)
 const pane=new T.MeshStandardMaterial({color:0x80bac5,metalness:.5,roughness:.12,opacity:.28,transparent:true,depthWrite:false})
 const glass=(...args)=>{B(pane,...args).castShadow=false}
 const W=x-w/2,E=x+w/2,FY=3.8 // upper floor level
 // A chair that can face any way and sit at any height (same helper
 // as medical.mjs); ground=false keeps upper chairs out of the
 // ground collision grid.
 function chair(cx,cz,yaw=0,y=0,ground=true){
  if(ground)barrier(cx,cz,.47,.48)
  const c=Math.cos(yaw),sn=Math.sin(yaw)
  const at=(dx,dz)=>[cx+dx*c+dz*sn,cz-dx*sn+dz*c]
  let [ax,az]=at(0,0);B(blue,ax,y+.462,az,.47,.091,.48).rotation.y=yaw
  let [bx,bz]=at(0,.21);B(blue,bx,y+.753,bz,.46,.54,.058).rotation.y=yaw
  for(const i of [-1,1])for(const j of [-1,1]){const [lx,lz]=at(i*.18,j*.172);B(dark,lx,y+.208,lz,.04,.42,.04)}
 }
 function shell(){
  rb(wall,x,1.84,rear,w,3.68,.25)
  B(plinth,x,.21,rear,w+.12,.42,.36)
  for(const j of [-1,1]){
   const u=x+j*w/2,span=w/2-1.32,mid=x+j*(1.32+span/2)
   B(plinth,u,.21,z,.36,.42,d+.12)
   rb(wall,u,1.24,z,.26,2.48,d)
   glass(u,2.81,z,.02,.66,d)
   B(steel,u,2.47,z,.33,.07,d)
   B(wall,u,3.41,z,.26,.54,d)
   for(let k=0;k<=6;k++)B(dark,u,2.8,rear+d*k/6,.14,.67,.056)
   rb(wall,mid,.39,face,span,.78,.28)
   B(steel,mid,.8,face,span,.063,.38)
   glass(mid,1.8,face,span,2,.02)
   for(let k=0;k<=4;k++)B(dark,x+j*(1.32+span*k/4),1.79,face,.079,2.13,.14)
   B(accent,mid,3.2,face,span,.95,.29)
   B(wall,u-j*.26,1.84,face,.56,3.68,.39)
   B(wall,x+j*1.4,1.84,face,.22,3.68,.4)
   for(let k=0;k<9;k++)B(oak,u-j*(.68+k*.25),1.8,face+.25,.065,2,.4).rotation.y=.45*j
   B(steel,u-j*.32,1.82,rear-.24,.13,3.62,.13)
   for(let i=0;i<3;i++)B(dark,x+j*(1+i*1.85),1.82,rear-.134,.017,3.63,.015)
  }
  B(accent,x,3.21,face,2.66,.96,.28)
  const depth=1.34
  B(accent,x,2.83,face+depth/2,5,.17,depth)
  B(hot,x,2.73,face+depth-.24,3.74,.04,.08)
  B(blue,x,3.29,face+depth-.09,5.04,.76,.16)
  mark('08   /   QUARTERS',x,3.29,face+depth,4.04,.35)
  // Upper floor slab: a north plate (berthing up) and an east plate
  // (washroom and dayroom up), leaving a double-height well over
  // the ground dayroom. Gallery edges carry rail and glass.
  B(slabMat,x,FY-.06,rear+3.1,w,.12,6.2)
  B(slabMat,46.25,FY-.06,-1.9,8.5,.12,9.8)
  B(steel,37.75,FY+.5,-6.8,8.5,.07,.09)
  glass(37.75,FY+.48,-6.8,8.5,.92,.03)
  for(let k=0;k<=4;k++)B(steel,34+k*1.97,FY+.45,-6.8,.07,.9,.07)
  B(steel,42,FY+.5,-1.9,.09,.07,9.8)
  glass(42,FY+.48,-1.9,.03,.92,9.8)
  for(let k=0;k<=5;k++)B(steel,42,FY+.45,-6.5+k*1.9,.07,.9,.07)
  // Upper walls. Rear: punched windows. Sides: one window each.
  // Face: a continuous gallery window band with mullions.
  B(wall,x,4.12,rear,w,.76,.25)
  B(wall,x,6.72,rear,w,.84,.25)
  for(let k=0;k<5;k++){
   const wx=W+.25+k*3.3
   if(k<4)B(wall,wx+2.8,5.42,rear,.5,1.84,.25)
   glass(wx+1.4,5.42,rear,2.3,1.84,.03)
  }
  for(const j of [-1,1]){
   const u=x+j*w/2
   B(wall,u,4.12,z,.26,.76,d);B(wall,u,6.72,z,.26,.84,d)
   B(wall,u,5.42,z-5.15,.26,1.84,5.7);B(wall,u,5.42,z+5.15,.26,1.84,5.7)
   glass(u,5.42,z,.03,1.84,4.6)
  }
  B(wall,x,4.14,face,w,.8,.28)
  B(wall,x,6.9,face,w,.5,.28)
  glass(x,5.52,face,w-.4,1.96,.03)
  for(let k=0;k<=9;k++)B(dark,W+.6+k*1.75,5.52,face,.08,2.76,.15)
  // Glazed slit on the east face for the stair tower.
  glass(E+.02,5.4,-11.5,.03,3.1,1.1)
  B(steel,E+.03,5.4,-12.15,.04,3.2,.07);B(steel,E+.03,5.4,-10.85,.04,3.2,.07)
  // Roof slab, parapet cap and the plant that sat on the old roof.
  B(wall,x,7.26,z,w+.73,.25,d+.64)
  B(dark,x,7.42,z,w+.76,.077,d+.67)
  B(accent,x+4,7.88,z,5,.84,d-.26)
  for(let k=0;k<6;k++)B(steel,x+4,7.59+k*.115,face-.11,4.7,.044,.09)
  B(dark,x+4,8.35,z,5.36,.11,d)
  for(const j of [-1,1]){
   const a=x+j*2.47
   B(steel,a,7.81,rear+1.44,1.79,.71,1.68)
   for(let i=0;i<6;i++)B(dark,a,7.55+i*.092,rear+.57,1.59,.044,.074)
   B(steel,a,2.2,rear-.24,1.45,.94,.34)
   for(let i=0;i<7;i++)B(dark,a,1.86+i*.11,rear-.42,1.33,.051,.064)
  }
  // The upstairs room light, contained like Medical's.
  const light=new T.PointLight(0xfff1dd,44,10.5,1.6)
  light.position.set(x,FY+2.6,z);base.add(light)
 }
 function signSurface(a,y,b,width,height,W,H){
  const cv=document.createElement('canvas');cv.width=W;cv.height=H
  const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
  put(new T.PlaneGeometry(width,height),new T.MeshBasicMaterial({map:tex}),a,y,b)
  return {ctx:cv.getContext('2d'),tex}
 }
 function barracks(room){
  const labels=[],staff=[]
  function worker(id,cx,cz,yaw,opts={},y=0){
   const o=member(room,id,cx,cz,yaw)
   if(y)o.position.y=y
   Object.assign(o.userData,opts)
   staff.push(o)
   return o
  }
  // Two six-person berthing areas opening onto a central aisle.
  for(const j of [-1,1]){
   const a=x+j*5.3
   rb(wall,a,1.78,-4.9,6.2,3.55,.14)
   mark(j<0?'01   /   PORT':'02   /   STARBOARD',a,2.48,-4.817,2.72,.24)
   for(let k=0;k<3;k++){
    const v=-11.4+k*2.7
    barrier(a,v,2.29,1.05)
    for(const n of [-1,1])for(const u of [-1,1])
     B(steel,a+1.107*n,1.13,v+.509*u,.067,2.23,.065)
    for(let n=0;n<2;n++){
     const y=.4+n*1.16,i=(j>0?6:0)+k*2+n
     B(dark,a,y,v,2.29,.129,1.06)
     B(linen,a,y+.139,v,2.17,.17,1.01,.049)
     const effects=new T.Group()
     room.add(effects)
     effects.add(B(i%3===0?green:i%3===1?canvas:blue,a-j*.32,y+.239,v,1.53,.078,1.01,.032))
     effects.add(B(white,a+j*.824,y+.295,v,.47,.15,.77,.057))
     B(dark,a+j*.73,y+.57,v-.49,.61,.053,.07)
     B(hot,a+j*.73,y+.54,v-.49,.47,.021,.051)
     const u=a-j*(1.96+n*.63)
     rb(blue,u,1.14,v,.61,2.22,.63)
     B(steel,u,1.15,v+.328,.56,2.08,.057)
     for(let m=0;m<5;m++)B(dark,u,1.87+.044*m,v+.368,.39,.019,.021)
     B(dark,u+.18,1.13,v+.38,.041,.23,.052)
     labels.push({...signSurface(u,1.61,v+.37,.498,.173,320,112),i,effects})
    }
    for(let l=0;l<5;l++)B(steel,a-j*.76,.29+l*.31,v+.55,.53,.046,.048)
    for(const n of [-1,1])B(steel,a-j*.76+n*.25,.86,v+.55,.042,1.67,.046)
    B(steel,a-j*.05,2.08,v+.51,1.44,.046,.044)
   }
  }
  fixture(room,'rubber_boots',36.66,.036,-7.35,.327,nudge(3100).yaw)
  fixture(room,'rubber_boots',47.89,.036,-10.05,.327,.3+nudge(3101).yaw)
  mark('QUARTERS   /   01 – 12',x,2.34,rear+.14,3.94,.31)
  // Common room and card table, under the upper gallery well.
  rb(blue,34.65,.43,.25,1.08,.78,3.68)
  B(canvas,34.96,.54,.25,.72,.19,3.51,.06)
  B(canvas,34.36,.97,.25,.32,.66,3.51,.08)
  table(37.8,.16,1.49,1.16,oak,.55)
  for(let k=0;k<5;k++)B(white,37.77+k*.057,.592,.14,.063,.003,.093).rotation.y=.25*k
  fixture(room,'american_football',37.65,.59,-.14,.263,.37)
  seat(37.05,.98)
  worker('civ',37.05,.98,0,{pose:'bench'})
  B(dark,37.4,1.55,-2.2,2.34,1.31,.089)
  const tv=signSurface(37.4,1.55,-2.149,2.26,1.24,512,280)
  tv.ctx.fillStyle='#102b35';tv.ctx.fillRect(0,0,512,280)
  tv.ctx.fillStyle='#deeeec';tv.ctx.font='bold 40px Arial'
  tv.ctx.fillText('DAYROOM',42,103)
  tv.ctx.font='25px monospace';tv.ctx.fillText('CARDS  /  1900',42,175)
  tv.tex.needsUpdate=true
  // Wet room with screened entry, tiled stalls, floor drains and
  // vanity, plus two WC stalls along the south wall (new this
  // rebuild; the old washroom had none).
  const tile=mat('long_white_tiles',0xe5f6f2)
  B(tile,47.6,.046,0,5.5,.021,5.9)
  rb(tile,45.2,1.78,1.24,.13,3.55,3.45)
  rb(tile,47.6,1.74,1.87,5.0,3.47,.14)
  mark('WASHROOM',47.2,2.17,1.958,2.43,.22)
  for(const u of [47.6,49.2]){
   rb(accent,u-.78,1.11,-1.94,.09,2.18,1.78)
   B(tile,u,1.62,-2.77,1.56,3.21,.091)
   rod(steel,[u,.92,-2.69],[u,2.23,-2.69],.023)
   rod(steel,[u,2.23,-2.69],[u,2.23,-2.34],.023)
   rod(steel,[u,2.23,-2.34],[u,2.15,-2.34],.112)
   B(steel,u,.069,-2.04,.19,.021,.19)
   B(steel,u,2.22,-1.06,1.52,.043,.044)
   for(let k=0;k<6;k++)B(linen,u+.67-k*.074,1.21,-1.06+.039*(k%2),.088,1.97,.065)
  }
  rb(wall,48.45,.52,1.34,2.94,.89,.84)
  for(const u of [47.8,49.2]){
   B(white,u,.99,1.33,.94,.085,.58)
   B(steel,u,1.13,1.58,.056,.27,.053)
   B(blue,u,1.74,1.772,1.21,1.02,.055)
   B(cool,u,2.33,1.67,.91,.045,.074)
  }
  for(const sx of [48.55,49.7]){
   B(white,sx,.3,2.6,.42,.52,.55)
   B(white,sx,.78,2.85,.45,.5,.16)
   B(dark,sx,1.05,1.9,.78,2.05,.04)
  }
  B(accent,47.95,1.1,2.4,.08,2.2,1.05)
  B(accent,49.1,1.1,2.4,.08,2.2,1.05)
  barrier(48.55,2.4,.9,1.1);barrier(49.7,2.4,.9,1.1)
  // Stair tower, north-east inside corner: closed door, ship's
  // ladder flight rising inside. Scenery until an engine floor
  // system exists.
  rb(wall,48.9,1.77,-12.44,.14,3.54,.86)
  rb(wall,48.9,1.77,-10.55,.14,3.54,.9)
  rb(wall,49.63,1.77,-10.1,1.6,3.54,.14)
  B(dark,48.9,1.05,-11.5,.08,2.1,.95)
  barrier(48.9,-11.5,.2,1.0)
  mark('STAIRS',48.81,2.45,-11.5,.95,.3,'#183639','#fbfaf3',-Math.PI/2)
  for(let k=0;k<8;k++)B(slabMat,49.6,.2+k*.44,-12.55+k*.36,1.15,.16,.4)
  // Upper berthing: eight bunks along the rear wall, dressed the
  // same way as the ground sections, with a locker row on the
  // gallery side. B() only up here: no phantom ground barriers.
  B(oak,x,FY+.02,rear+3.1,w,.012,6.2)
  B(oak,46.25,FY+.02,-1.9,8.5,.012,9.8)
  for(const [bi,cx] of [36.2,39.6,43,46.4].entries()){
   for(const n of [-1,1])for(const u of [-1,1])
    B(steel,cx+1.107*n,FY+1.13,-12.3+.509*u,.067,2.23,.065)
   for(let n=0;n<2;n++){
    const y=FY+.4+n*1.16
    B(dark,cx,y,-12.3,2.29,.129,1.06)
    B(linen,cx,y+.139,-12.3,2.17,.17,1.01,.049)
    B((bi+n)%3===0?green:(bi+n)%3===1?canvas:blue,cx,y+.239,-12.3,1.53,.078,1.01,.032)
    B(white,cx+.824,y+.295,-12.3,.47,.15,.77,.057)
   }
  }
  for(let k=0;k<6;k++){
   const u=35.6+k*1.02
   B(blue,u,FY+1.14,-7.35,.61,2.22,.63)
   B(steel,u,FY+1.15,-7.02,.56,2.08,.057)
  }
  // Upper washroom, stacked over the ground one: one shower, two
  // sinks on the east wall, one WC stall.
  B(tile,47.6,FY+.046,0,5.5,.021,5.9)
  B(tile,49.2,FY+1.62,-2.77,1.56,3.21,.091)
  rod(steel,[49.2,FY+.92,-2.69],[49.2,FY+2.23,-2.69],.023)
  rod(steel,[49.2,FY+2.23,-2.69],[49.2,FY+2.23,-2.34],.023)
  rod(steel,[49.2,FY+2.23,-2.34],[49.2,FY+2.15,-2.34],.112)
  B(steel,49.2,FY+.069,-2.04,.19,.021,.19)
  B(white,50.02,FY+.99,1.3,.6,.085,1.9)
  for(const u of [.85,1.75]){
   B(steel,49.85,FY+1.13,u,.056,.27,.053)
   B(cool,49.8,FY+2.33,u,.08,.045,.74)
  }
  glass(50.33,FY+1.74,1.3,.02,1.02,1.7)
  B(accent,49.1,FY+1.1,2.4,.08,2.2,1.05)
  B(white,49.7,FY+.3,2.6,.42,.52,.55)
  B(white,49.7,FY+.78,2.85,.45,.5,.16)
  B(dark,49.7,FY+1.05,1.9,.78,2.05,.04)
  // Upper dayroom corner on the east plate, facing the gallery.
  B(blue,43.3,FY+.43,-3.2,1.0,.78,2.6)
  B(canvas,43.85,FY+.97,-3.2,.3,.66,2.6)
  B(oak,42.55,FY+.55,-3.2,.85,.06,.85)
  B(dark,42.55,FY+.27,-3.2,.08,.55,.08)
  fixture(room,'american_football',42.55,FY+.59,-3.35,.263,.37)
  worker('civ',43.3,-3.2,Math.PI/2,{pose:'bench'},FY)
  worker('sand',42.75,-5.6,Math.PI/2,{plain:true,pose:'chart'},FY)
  // Stair tower upper door and the descending flight inside.
  B(wall,48.9,FY+1.77,-11.5,.14,3.54,2.8)
  B(dark,48.82,FY+1.05,-11.5,.06,2.05,.95)
  for(let k=0;k<8;k++)B(slabMat,49.6,FY-.25-k*.44,-10.25-k*.36,1.15,.16,.4)
  let stamp=-1
  return t=>{
   if(typeof t==='number')for(const o of staff)o.animate(t,.033,base)
   if(stamp===s.roll?.length)return
   stamp=s.roll?.length
   for(const {i,ctx,tex,effects} of labels){
    const record=loss(s,names[i])
    effects.visible=!record
    ctx.fillStyle=record?'#111518':'#1d3442';ctx.fillRect(0,0,320,112)
    ctx.fillStyle=record?'#e9bf76':'#f2f5ef';ctx.font='bold 44px Arial'
    ctx.fillText(names[i].toUpperCase(),13,49)
    ctx.font='bold 24px monospace';ctx.fillText(record?'IN MEMORY  /  DAY '+record.day:'BERTH  '+String(i+1).padStart(2,'0'),14,91)
    tex.needsUpdate=true
   }
  }
 }
 function interior(room){
  B(oak,x,.016,z,w,.036,d)
  return barracks(room)
 }
 return {shell,interior}
}
