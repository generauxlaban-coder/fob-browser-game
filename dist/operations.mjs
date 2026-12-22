import {member} from './crew.mjs'
import {fixture} from './fixtures.mjs'
import {board} from './dossier.mjs'
import {chart} from './charts.mjs'
import {fins} from './slats.mjs'

// Operations, rebuilt December 21, 2026 (FOB rebuild shift 9, plan
// section 1, corrections item 10). 16 x 12 m over two stories,
// replacing the 11.7 x 11 admin-wing shell it shared with Briefing
// (admin.mjs keeps Briefing only). Ground floor: an open ops floor
// around the plotting table under a double-height well, an enclosed
// server/comms room, the linguist booth, a WC, a stair tower, and
// the evidence room holding the existing investigation board (the
// board's content and its item-399 integration status are untouched;
// only its wall moved with the building). Upper floor: analyst
// floor, watch office and meeting room around the gallery. The
// upper floor is built, dressed, staffed and lit but not walkable:
// the engine has no floor-height movement system, as with Medical.
export function operations({T,s,x,z,w,d,face,rear,base,mat,rb,B,barrier,put,rod,mark,steel,dark,blue,white,hot,cool,linen,green,canvas,table,screen,seat}){
 const wall=mat('painted_plaster_wall',0xf5f4eb),oak=mat('oak_veneer_01',0xe7bc87,.56)
 const slabMat=mat('smooth_concrete_floor',0xd8d5c9,.8)
 // Exterior plinth course (FOB exteriors pass): a darker cast band at
 // the foot of the side and rear walls, the base course Medical and
 // the mission finish set carry. The face already has its stone base
 // segments either side of the entrance.
 const plinth=mat('smooth_concrete_floor',0x8e8a7d,.85)
 const tile=mat('long_white_tiles',0xe5f6f2)
 const stone=mat('smooth_concrete_floor',0xf5f3ef,.73)
 stone.color.multiplyScalar(1.75)
 const pane=new T.MeshStandardMaterial({color:0x80bac5,metalness:.5,roughness:.12,opacity:.28,transparent:true,depthWrite:false})
 const glass=(...args)=>{B(pane,...args).castShadow=false}
 const W=x-w/2,E=x+w/2,FY=3.8 // upper floor level
 // A chair that can face any way and sit at any height; seat() in
 // campus.mjs only faces north at ground level (same helper as
 // medical.mjs).
 function chair(cx,cz,yaw=0,y=0,ground=true){
  if(ground)barrier(cx,cz,.47,.48)
  const c=Math.cos(yaw),sn=Math.sin(yaw)
  const at=(dx,dz)=>[cx+dx*c+dz*sn,cz-dx*sn+dz*c]
  let [ax,az]=at(0,0);B(blue,ax,y+.462,az,.47,.091,.48).rotation.y=yaw
  let [bx,bz]=at(0,.21);B(blue,bx,y+.753,bz,.46,.54,.058).rotation.y=yaw
  for(const i of [-1,1])for(const j of [-1,1]){const [lx,lz]=at(i*.18,j*.172);B(dark,lx,y+.208,lz,.04,.42,.04)}
 }
 const slat=fins(T,B,oak)
 function shell(){
  // Ground floor: rear wall, side walls with a high glass band, and
  // the glazed admin face either side of the entrance gap.
  rb(wall,x,1.84,rear,w,3.68,.25)
  B(plinth,x,.21,rear,w+.12,.42,.36)
  for(const j of [-1,1]){
   const u=x+j*w/2
   B(plinth,u,.21,z,.36,.42,d+.12)
   rb(wall,u,1.2,z,.26,2.4,d)
   glass(u,2.75,z,.02,.66,d)
   B(steel,u,2.4,z,.33,.07,d)
   B(wall,u,3.41,z,.26,.54,d)
   for(let k=0;k<=6;k++)B(dark,u,2.74,rear+d*k/6,.14,.67,.056)
  }
  for(const j of [-1,1]){
   const seg=w/2-1.23,mid=x+j*(1.23+seg/2)
   rb(stone,mid,.35,face,seg,.7,.28)
   B(blue,mid,3.1,face,seg,1.13,.24)
   B(stone,x+j*(w/2-.43),1.83,face,.86,3.66,.33)
   B(dark,x+j*1.27,1.83,face,.14,3.66,.4)
   glass(mid,1.62,face,seg-.7,1.84,.016)
   B(dark,mid,.73,face,seg+.02,.08,.42)
   for(let k=0;k<6;k++)B(steel,x+j*(1.5+k*1.28),1.62,face,.065,1.86,.15)
   for(let k=0;k<9;k++){
    const xx=x+j*(7.55-.26*k)
    slat(xx,1.63,face+.21,.06,1.78,.28,j*.44)
   }
  }
  B(blue,x,3.1,face,2.46,1.13,.24)
  B(hot,x,2.54,face+.16,2.4,.037,.065)
  mark('OPERATIONS',x,3.05,face+.136,3.4,.31,'#19292c','#ffefd4')
  mark('02',W+.57,3.04,face+.182,.59,.44)
  // Upper floor slab: a north plate and an east plate, leaving a
  // double-height well over the ops floor and plotting table
  // (x W..-11.5, z -5.8..face). Gallery edges carry rail and glass.
  B(slabMat,x,FY-.06,rear+2.3,w,.12,4.6)
  B(slabMat,-8.93,FY-.06,-2.1,5.15,.12,7.4)
  B(steel,-16.93,FY+.5,-5.8,10.85,.07,.09)
  glass(-16.93,FY+.48,-5.8,10.85,.92,.03)
  for(let k=0;k<=5;k++)B(steel,-21.9+k*1.97,FY+.45,-5.8,.07,.9,.07)
  B(steel,-11.5,FY+.5,-2.1,.09,.07,7.4)
  glass(-11.5,FY+.48,-2.1,.03,.92,7.4)
  for(let k=0;k<=3;k++)B(steel,-11.5,FY+.45,-5.2+k*1.97,.07,.9,.07)
  // Upper walls. Rear: punched windows. Sides: one window each.
  // Face: a continuous gallery window band with mullions.
  B(wall,x,4.12,rear,w,.76,.25)
  B(wall,x,6.72,rear,w,.84,.25)
  for(let k=0;k<5;k++){
   const wx=W+.25+k*3.1
   if(k<4)B(wall,wx+2.85,5.42,rear,.5,1.84,.25)
   glass(wx+1.55,5.42,rear,2.6,1.84,.03)
  }
  for(const j of [-1,1]){
   const u=x+j*w/2
   B(wall,u,4.12,z,.26,.76,d);B(wall,u,6.72,z,.26,.84,d)
   B(wall,u,5.42,z-3.85,.26,1.84,4.3);B(wall,u,5.42,z+3.85,.26,1.84,4.3)
   glass(u,5.42,z,.03,1.84,3.4)
  }
  B(wall,x,4.14,face,w,.8,.28)
  B(wall,x,6.9,face,w,.5,.28)
  glass(x,5.52,face,w-.4,1.96,.03)
  for(let k=0;k<=8;k++)B(dark,W+.6+k*1.87,5.52,face,.08,2.76,.15)
  // Glazed slit on the west face for the stair tower.
  glass(W-.02,5.4,-3.1,.03,3.1,1.1)
  B(steel,W-.03,5.4,-3.75,.04,3.2,.07);B(steel,W-.03,5.4,-2.45,.04,3.2,.07)
  // Roof slab, parapet cap and plant: two air handlers over the
  // north plate, as the old signals roof carried.
  B(wall,x,7.26,z,w+.73,.25,d+.64)
  B(dark,x,7.42,z,w+.76,.077,d+.67)
  for(const j of [-1,1]){
   const u=x+j*2.19,v=rear+2.29
   B(blue,u,7.95,v,2.47,.94,2.32)
   for(let k=0;k<8;k++)for(const sign of [-1,1])
    B(steel,u,7.6+k*.102,v+sign*1.19,2.47,.036,.105).rotation.x=sign*.36
   for(const sign of [-1,1])B(stone,u+sign*1.3,7.98,v,.13,1.05,2.5)
  }
  // The upstairs room light: contained like the ground floor's
  // (shift 6 radii), fixture level only.
  const light=new T.PointLight(0xfff1dd,44,10.5,1.6)
  light.position.set(x,FY+2.6,z);base.add(light)
 }
 function interior(room){
  const floor=mat('terrazzo_tiles',0xdfe9e6)
  B(floor,x,.016,z,w,.036,d)
  B(mat('@grey_plaster',0x77827c),-16.5,.03,-2.6,7.4,.012,5.2)
  const staff=[]
  function worker(id,cx,cz,yaw,opts={}){
   const o=member(room,id,cx,cz,yaw)
   Object.assign(o.userData,opts)
   staff.push(o)
   return o
  }
  // Plotting table with the live chart on top, centre of the well.
  const texture=new T.CanvasTexture(chart())
  texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4
  const display=new T.MeshBasicMaterial({map:texture})
  table(-16.1,-2.9,2.95,1.84,dark,.92)
  put(new T.PlaneGeometry(2.78,1.67),display,-16.1,.963,-2.9).rotation.x=-Math.PI/2
  for(const j of [-1,1])B(steel,-16.1,.963,-2.9+j*.9,2.95,.033,.05)
  fixture(room,'clipboard',-15.6,.97,-3.3,.24,.2)
  fixture(room,'plastic_thermos',-17.3,.97,-2.2,.085)
  worker('sand',-16.1,-1.5,Math.PI,{plain:true,pose:'chart'})
  // Analyst desks on the open floor: screens, paper, stationery.
  table(-12.6,-0.9,3.2,1.02,oak)
  screen(-13.2,-1.05,1.26);screen(-11.9,-1.05,.91)
  seat(-13.1,0.02);seat(-11.8,0.02)
  for(let j=0;j<5;j++)B(white,-11.35,.847+.006*j,-0.68,.3,.005,.24).rotation.y=.13*j
  fixture(room,'stationery_supplies',-13.85,.831,-0.82,.26)
  worker('civ',-13.1,0.02,Math.PI,{pose:'bench'})
  // Watch lead desk, east of the desks under the upper plate.
  table(-8.6,-3.3,2.2,.95,oak)
  screen(-8.75,-3.45,1.04)
  seat(-8.55,-2.42)
  fixture(room,'clipboard',-9.35,.83,-3.18,.4,.3)
  worker('sand',-8.55,-2.42,Math.PI,{plain:true,pose:'bench'})
  // Server / comms room, east against the rear wall: enclosed,
  // glazed front with an open return at its east end, three racks.
  rb(wall,-10.6,1.77,-7.9,.14,3.54,4.6)
  barrier(-9.1,-5.6,.1,2.9)
  glass(-9.1,1.79,-5.6,2.9,3.46,.025)
  for(const px of [-10.55,-7.65])B(dark,px,1.8,-5.6,.085,3.59,.085)
  for(const y of [.13,1.21,2.53])B(steel,-9.1,y,-5.57,.09,.061,2.95)
  mark('SIGNALS / SERVERS',-9.1,2.62,-5.51,2.2,.26,'#183639','#fbfaf3')
  for(let j=0;j<3;j++){
   const a=-9.95+j*.95
   rb(dark,a,1.19,-9.5,.74,2.35,.92)
   for(let k=0;k<14;k++){
    B(steel,a,.22+k*.142,-9.02,.65,.107,.05)
    B(dark,a-.05,.22+k*.142,-8.985,.42,.073,.03)
    B(k%5?cool:hot,a+.23,.22+k*.142,-8.98,.043,.027,.036)
   }
  }
  worker('sand',-8.6,-8.3,Math.PI,{plain:true,pose:'chart'})
  // Evidence room, north-west: the existing investigation board on
  // its rear wall, a cabinet and a working table inside. The board
  // content is unchanged; only the wall moved with the building.
  rb(wall,-20.2,1.77,-6.4,4.0,3.54,.14)
  rb(wall,-16.7,1.77,-6.4,.6,3.54,.14)
  rb(wall,-16.4,1.77,-8.3,.14,3.54,3.8)
  mark('EVIDENCE',-19.3,3.0,-6.31,1.9,.3,'#183639','#fbfaf3')
  const refresh=board({T,put,B,dark,steel,hot,s,bx:-19.3,bz:-10.13})
  fixture(room,'drawer_cabinet',-21.75,.036,-8.3,.67,Math.PI/2)
  barrier(-21.75,-8.3,.74,.72)
  table(-17.35,-9.3,1.7,.8,oak,.78)
  fixture(room,'clipboard',-17.2,.83,-9.2,.4,.2)
  // Linguist booth: desk behind a glazed partition, south-west.
  table(-18.7,-2.55,1.9,.85,oak)
  screen(-18.75,-2.7)
  seat(-18.65,-1.82)
  barrier(-18.7,-1.42,1.9,.09)
  glass(-18.7,1.8,-1.42,1.9,3.53,.025)
  for(const a of [-19.62,-17.78])B(steel,a,1.8,-1.42,.055,3.53,.06)
  B(blue,-18.7,1.56,-1.42,1.9,.36,.05)
  mark('LINGUIST',-18.7,1.56,-1.385,1.15,.147)
  worker('civ',-18.65,-1.82,Math.PI,{pose:'bench'})
  // WC, south-east corner: stall, sink, mirror, tile underfoot.
  rb(wall,-8.2,1.77,-0.2,.14,3.54,.6)
  rb(wall,-8.2,1.77,1.15,.14,3.54,.5)
  rb(wall,-7.35,1.77,-0.5,1.7,3.54,.14)
  mark('WC',-8.11,2.3,.45,.7,.3,'#183639','#fbfaf3',Math.PI/2)
  B(tile,-7.35,.032,.45,1.6,.015,1.85)
  B(white,-6.95,.3,1.0,.42,.52,.55)
  B(white,-6.95,.78,.62,.45,.5,.16)
  B(white,-6.9,.82,-0.15,.5,.1,.45)
  B(white,-6.9,.4,-0.15,.3,.76,.3)
  B(steel,-6.78,1.0,-0.15,.08,.12,.08)
  glass(-6.44,1.55,-0.15,.02,.85,.95)
  // Stair tower, west wall: closed door, flight rising inside.
  // Scenery until an engine floor system exists.
  rb(wall,-20.9,1.77,-4.15,.14,3.54,1.5)
  rb(wall,-20.9,1.77,-1.95,.14,3.54,.9)
  rb(wall,-21.63,1.77,-1.4,1.6,3.54,.14)
  B(dark,-20.9,1.05,-2.9,.08,2.1,.95)
  barrier(-20.9,-2.9,.2,1.0)
  mark('STAIRS',-20.81,2.45,-2.9,.95,.3,'#183639','#fbfaf3',Math.PI/2)
  for(let k=0;k<9;k++)B(slabMat,-21.62,.2+k*.4,-1.95-k*.5,1.15,.16,.55)
  // Upper floor: analyst floor on the north plate, watch office and
  // meeting corner on the east plate, gallery over the well. Built,
  // dressed, staffed and lit, but not walkable (no engine floor
  // system). member() has no height parameter, so upper figures are
  // lifted explicitly after placement.
  B(floor,x,FY+.02,rear+2.3,w,.012,4.6)
  B(floor,-8.93,FY+.02,-2.1,5.15,.012,7.4)
  function workerUp(id,cx,cz,yaw,opts={}){
   const o=member(room,id,cx,cz,yaw)
   o.position.y=FY
   Object.assign(o.userData,opts)
   staff.push(o)
   return o
  }
  function deskUp(cx,cz){
   B(oak,cx,FY+.76,cz,2.2,.06,1.0)
   for(const j of [-1,1])for(const k of [-1,1])B(dark,cx+j*.95,FY+.38,cz+k*.38,.07,.76,.07)
   fixture(room,'classic_laptop',cx,FY+.8,cz,.5,.3)
   B(white,cx+.62,FY+.8,cz+.18,.3,.006,.24)
  }
  for(const cx of [-20.3,-16.9,-13.5,-10.1]){
   deskUp(cx,-9.25)
   chair(cx,-8.4,0,FY,false)
  }
  workerUp('civ',-13.5,-8.4,Math.PI,{pose:'bench'})
  workerUp('sand',-16.9,-6.35,Math.PI,{plain:true,pose:'chart'})
  // Watch office, glazed, at the north end of the east plate.
  barrier(-8.9,-3.4,4.6,.1)
  glass(-8.9,FY+1.79,-3.4,4.6,3.46,.025)
  for(const px of [-11.15,-6.65])B(dark,px,FY+1.8,-3.4,.085,3.59,.085)
  mark('WATCH OFFICER',-8.9,FY+2.62,-3.31,2.2,.26,'#183639','#fbfaf3')
  deskUp(-9.0,-4.7)
  chair(-9.0,-3.95,0,FY,false)
  workerUp('sand',-9.0,-3.95,Math.PI,{plain:true,pose:'bench'})
  // Meeting corner at the south end of the east plate.
  B(oak,-8.9,FY+.74,-0.2,2.6,.06,1.2)
  for(const j of [-1,1])for(const k of [-1,1])B(dark,-8.9+j*1.1,FY+.37,-0.2+k*.45,.08,.74,.08)
  chair(-9.9,0.75,0,FY,false);chair(-7.9,0.75,0,FY,false)
  chair(-9.9,-1.15,Math.PI,FY,false);chair(-7.9,-1.15,Math.PI,FY,false)
  B(dark,-6.5,FY+1.7,-0.2,.05,1.24,2.44)
  B(white,-6.54,FY+1.7,-0.2,.03,1.1,2.3)
  mark('OPERATIONS ORDER',-6.5,FY+2.62,-0.2,1.9,.3,'#183639','#fbfaf3',-Math.PI/2)
  fixture(room,'clipboard',-9.6,FY+.79,-0.1,.4,.2)
  // Stair tower upper door and the descending flight inside.
  B(wall,-20.9,FY+1.77,-5.6,.14,3.54,1.46)
  B(dark,-20.82,FY+1.05,-5.6,.06,2.05,.95)
  for(let k=0;k<9;k++)B(slabMat,-21.62,FY-.25-k*.4,-5.9+k*.5,1.15,.16,.55)
  // Wear: kick plates and a scuff rail where hands and chairs reach.
  const scuff=mat('@grey_plaster',0x5d6a70)
  B(scuff,-19.3,.95,-6.31,3.4,.5,.02)
  B(scuff,-9.1,.95,-5.51,2.8,.5,.02)
  B(dark,-15.1,.45,1.44,.5,.9,.03);B(dark,-13.6,.45,1.44,.5,.9,.03)
  const update=t=>{
   if(!room.visible)return
   for(const o of staff)o.animate(t,.033,base)
  }
  return {refresh,update}
 }
 return {shell,interior}
}
