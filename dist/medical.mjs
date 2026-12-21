import {member} from './crew.mjs'
import {fixture} from './fixtures.mjs'
import {recovery} from './roster.mjs'
import {nudge} from './placement.mjs'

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
export function medical({T,s,blocks,batch,x,z,w,d,face,rear,base,mat,rb,B,barrier,put,rod,mark,steel,dark,blue,white,hot,cool,linen,green,canvas,table,screen}){
 const wall=mat('painted_plaster_wall',0xf5f4eb),oak=mat('oak_veneer_01',0xe7bc87,.56)
 const accent=mat('@grey_plaster',0x287b7c),slabMat=mat('smooth_concrete_floor',0xd8d5c9,.8)
 const tile=mat('long_white_tiles',0xe5f6f2)
 const pane=new T.MeshStandardMaterial({color:0x80bac5,metalness:.5,roughness:.12,opacity:.28,transparent:true,depthWrite:false})
 const glass=(...args)=>{B(pane,...args).castShadow=false}
 const W=x-w/2,E=x+w/2,FY=3.8 // upper floor level
 // Everything placed is also recorded here for medical-test.mjs.
 const audit=[]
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
 // A dressed hospital bed: frame, mattress, blanket, pillow, side rail.
 function bed(cx,cz,y=0){
  for(const j of [-1,1])for(const k of [-1,1])B(steel,cx+.51*j,y+.41,cz+.96*k,.07,.67,.07)
  B(steel,cx,y+.66,cz,1.16,.13,2.36)
  B(linen,cx,y+.81,cz,1.11,.19,2.27,.049)
  B(accent,cx,y+.925,cz+.35,1.13,.105,1.57,.039)
  B(white,cx,y+.97,cz-.79,.87,.19,.44,.06)
  B(steel,cx+.62,y+1.35,cz,.05,1.5,.05)
 }
 function ivStand(cx,cz,y=0){
  rod(steel,[cx,y,cz],[cx,y+1.85,cz],.021)
  rod(steel,[cx-.16,y+1.85,cz],[cx+.16,y+1.85,cz],.014)
  B(cool,cx+.13,y+1.58,cz,.09,.24,.045)
  B(dark,cx,y+.03,cz,.34,.05,.34)
 }
 // D1, the automatic entrance: two framed leaves that slide behind the
 // storefront, on the entry.mjs pattern. Each collider rides its leaf.
 const leaves=[],LEAF=1.12
 let progress=0,hold=0
 function setLeaves(){
  const open=progress*progress*(3-2*progress)
  for(const {box,sign} of leaves)box.x=box.o.position.x=x+sign*(LEAF/2+open*1.1)
 }
 function entranceDoors(){
  const track=face-.215
  B(steel,x,2.5,track,4.66,.17,.16,.012)
  B(steel,x,.024,track,4.6,.014,.11)
  B(dark,x,2.5,track-.1,.3,.09,.07,.02);B(cool,x,2.49,track-.137,.04,.01,.006)
  // Fixed transom over the opening, between the track and the band.
  run(pane,'S',face,18.9,21.1,2.55,3.1,.03,'glass')
  B(steel,x,2.55,face,2.2,.07,.2)
  for(const sign of [-1,1]){
   const leaf=new T.Group();leaf.position.z=track;base.add(leaf)
   const box={o:leaf,x,z:track,w:LEAF,d:.07,automatic:true}
   blocks.push(box);leaves.push({box,sign})
   const part=(m,...a)=>{const o=B(m,...a);o.castShadow=false;leaf.add(o)}
   part(pane,0,1.23,0,LEAF-.1,2.26,.012)
   for(const k of [-1,1])part(steel,k*(LEAF/2-.03),1.225,0,.06,2.37,.05)
   part(steel,0,2.38,0,LEAF,.06,.05);part(steel,0,.09,0,LEAF,.11,.05)
   part(white,0,1.25,0,LEAF-.12,.05,.016)
   for(const k of [-1,1])part(dark,-sign*(LEAF/2-.09),1.05,k*.045,.03,.42,.03)
   batch(leaf)
  }
  setLeaves()
 }
 function moveDoors(dt,people){
  const near=p=>Math.abs(p.x-x)<2.35&&Math.abs(p.z-face)<3.55
  hold=people.some(near)?1.25:Math.max(0,hold-dt)
  const old=progress
  progress=hold?Math.min(1,progress+dt/.68):Math.max(0,progress-dt/.98)
  if(progress!==old)setLeaves()
 }
 // Exterior schedule (redesign plan s.3). Lengths run along the wall line;
 // line is x for the side walls and z for the front and back. Collision is
 // height-blind, so anything starting above head height leans on the solid
 // band below it on the same line. The entrance is the one opening.
 function run(m,side,line,from,to,low,high,thick=.25,kind='wall'){
  const mid=(from+to)/2,len=to-from,y=(low+high)/2,h=high-low,along=side==='N'||side==='S'
  const solid=low<2&&kind!=='glass'
  const args=along?[mid,y,line,len,h,thick]:[line,y,mid,thick,h,len]
  if(kind==='glass')glass(...args)
  else (solid?rb:B)(m,...args)
  audit.push({kind,side,line,from,to,low,high,floor:low<FY-.1?0:FY,collider:solid})
 }
 function windowRow(side,line,from,to,low,high,bays){
  run(pane,side,line,from,to,low,high,.03,'glass')
  const along=side==='N'||side==='S',mid=(from+to)/2,len=to-from
  for(const y of [low,high])along?B(steel,mid,y,line,len,.06,.33):B(steel,line,y,mid,.33,.06,len)
  for(let k=1;k<bays;k++){
   const a=from+len*k/bays,y=(low+high)/2,h=high-low
   along?B(dark,a,y,line,.07,h,.15):B(dark,line,y,a,.15,h,.07)
  }
 }
 function shell(){
  const top=FY+3.7,N=rear,S=face,x0=W,x1=E
  // Corners are structure, never glass: an L of two 0.7 m returns per
  // corner, full height through both floors.
  for(const [side,line] of [['N',N],['S',S]]){
   run(wall,side,line,x0-.17,x0+.7,0,top,.34,'pier')
   run(wall,side,line,x1-.7,x1+.17,0,top,.34,'pier')
  }
  for(const [side,line] of [['W',x0],['E',x1]]){
   run(wall,side,line,N+.17,N+.7,0,top,.34,'pier')
   run(wall,side,line,S-.7,S-.17,0,top,.34,'pier')
  }
  // North: solid sill and head, windows between piers at the room walls.
  const piers=[16.7,21.45,26.05]
  for(const [f,head] of [[0,3.8],[FY,3.7]]){
   run(wall,'N',N,x0,x1,f,f+.9)
   run(wall,'N',N,x0,x1,f+2.7,f+head)
   for(const a of piers)run(wall,'N',N,a-.3,a+.3,f+.9,f+2.7,.27,'pier')
   const edges=[x0+.7,...piers.flatMap(a=>[a-.3,a+.3]),x1-.7]
   for(let i=0;i<edges.length;i+=2)windowRow('N',N,edges[i],edges[i+1],f+.9,f+2.7,3)
  }
  // Sides: a high clerestory below, a deep window band above. The east
  // face opens at the stair as one tall slit through both floors.
  const slit=[20.5,23.5]
  for(const [side,line,spans] of [['W',x0,[[N,S]]],['E',x1,[[N,slit[0]],[slit[1],S]]]])for(const [a,b] of spans){
   run(wall,side,line,a,b,0,2.5)
   run(wall,side,line,a,b,3.3,FY+.8)
   run(wall,side,line,a,b,FY+2.6,top)
   const g0=Math.max(a,N+.7),g1=Math.min(b,S-.7)
   windowRow(side,line,g0,g1,2.5,3.3,Math.max(1,Math.round((g1-g0)/2.1)))
   windowRow(side,line,g0,g1,FY+.8,FY+2.6,Math.max(1,Math.round((g1-g0)/2.1)))
  }
  run(wall,'E',x1,...slit,0,1)
  run(wall,'E',x1,...slit,6.8,top)
  run(pane,'E',x1,...slit,1,6.8,.03,'glass')
  for(const k of [1,2])B(steel,x1,3.9,slit[0]+k,.15,5.8,.07)
  for(const y of [1,3.9,6.8])B(steel,x1,y,22,.33,.06,3)
  // South: storefront either side of the entrance, accent band above it.
  for(const [a,b,g0,g1] of [[x0,18.9,11,18.9],[21.1,x1,21.1,29.3]]){
   run(wall,'S',S,a,b,0,.8,.28)
   run(accent,'S',S,a,b,3.1,FY,.29,'band')
   windowRow('S',S,g0,g1,.8,3.1,4)
  }
  run(wall,'S',S,10.7,11,.8,3.1,.28,'pier')
  run(accent,'S',S,18.9,21.1,3.1,FY,.29,'lintel')
  for(const j of [-1,1])run(wall,'S',S,x+j*1.21-.11,x+j*1.21+.11,0,3.1,.36,'jamb')
  // Upper front: the gallery window over the atrium, two punched windows
  // over the east plate.
  run(wall,'S',S,x0,x1,FY,FY+.8,.28)
  run(wall,'S',S,x0,x1,FY+2.8,top,.28)
  windowRow('S',S,10.7,23,FY+.8,FY+2.8,6)
  const punched=[[24.1,25.7],[27.1,28.7]]
  let from=23
  for(const [a,b] of punched){
   run(wall,'S',S,from,a,FY+.8,FY+2.8,.28)
   windowRow('S',S,a,b,FY+.8,FY+2.8,1)
   from=b
  }
  run(wall,'S',S,from,x1-.7,FY+.8,FY+2.8,.28)
  // Medical cross on the accent band, east of the entrance sign.
  B(white,27,3.45,face+.17,.17,.52,.05);B(white,27,3.45,face+.17,.52,.17,.05)
  // Entrance canopy, posts and sign.
  B(accent,x,2.83,face+1.43,10,.17,2.86)
  B(hot,x,2.73,face+2.62,3.74,.04,.08)
  B(blue,x,3.29,face+2.77,5.04,.76,.16)
  mark('11   /   MEDICAL',x,3.29,face+2.86,4.04,.35)
  for(const j of [-1,1]){
   rb(wall,x+j*4.72,1.4,face+2.55,.31,2.8,.33)
   B(cool,x+j*4.72,1.85,face+2.73,.041,1.49,.035)
  }
  entranceDoors()
  // Upper floor slab: a north plate and an east plate, leaving a
  // double-height atrium over reception and waiting (x 10..23,
  // z 19.6..25). The gallery runs along the north plate's south edge.
  B(slabMat,x,FY-.06,15.3,w,.12,8.6)
  B(slabMat,26.5,FY-.06,22.3,7,.12,5.4)
  B(steel,x-3.35,FY+.5,19.6,13.3,.07,.09)
  glass(x-3.35,FY+.48,19.6,13.3,.92,.03)
  for(let k=0;k<=6;k++)B(steel,10.4+k*2.1,FY+.45,19.6,.07,.9,.07)
  // Roof slab, parapet cap and plant.
  B(wall,x,top+.06,z,w+.73,.25,d+.64)
  B(dark,x,top+.22,z,w+.76,.077,d+.67)
  for(const j of [-1,1]){
   const a=x+j*2.47
   B(steel,a,top+.61,rear+1.44,1.79,.71,1.68)
   for(let i=0;i<6;i++)B(dark,a,top+.35+i*.092,rear+.57,1.59,.044,.074)
   B(steel,a,top-.5,rear-.24,1.45,.94,.34)
  }
  // The upstairs room light: contained like the ground floor's (shift 6
  // radii), fixture level only.
  const light=new T.PointLight(0xfff1dd,44,10.5,1.6)
  light.position.set(x,FY+2.6,z);base.add(light)
 }
 function interior(room){
  const floor=mat('terrazzo_tiles',0xe1efea)
  B(floor,x,.016,z,w,.036,d)
  B(mat('@grey_plaster',0x8fa8a1),20,.03,21.6,3.4,.012,6.8)
  // Middle band front wall (bathroom and break room face reception);
  // the status board hangs on the break room front.
  rb(wall,11.8,1.77,19.55,3.1,3.54,.15)
  rb(wall,14.75,1.77,19.55,2.9,3.54,.15)
  const board=signSurface(14.7,2.0,19.64,2.7,1.6,1024,600)
  B(accent,14.7,2.0,19.6,2.86,1.76,.06)
  // Reception desk, with the check-in screen and a chair behind it for
  // the receptionist placed by airfield.mjs.
  rb(accent,17.6,.61,20.15,3.2,1.22,.72)
  B(wall,17.6,1.26,20.15,3.3,.11,.82)
  for(let k=0;k<7;k++)B(oak,16.35+k*.42,1.05,20.53,.25,.78,.055)
  mark('CHECK IN',17.6,1.62,20.53,1.5,.3,'#183639','#fbfaf3')
  screen(16.75,19.95,.76,1.55)
  fixture(room,'clipboard',18.45,1.34,20.05,.5,.3)
  chair(17.6,19.32,Math.PI)
  // Waiting area: two facing rows, side tables, water cooler, a
  // wheelchair parked by the wall and the department directory.
  for(const cx of [11.4,12.55,13.7,14.85]){
   chair(cx,23.7,0);chair(cx,21.7,Math.PI)
  }
  B(oak,13.12,.5,22.7,.9,.06,.7)
  rb(white,16.3,.55,24.3,.42,1.1,.42)
  B(blue,16.3,1.36,24.3,.3,.52,.3)
  fixture(room,'potted_plant_01',10.95,.02,24.25,.8,.4)
  fixture(room,'wheelchair_01',16.95,.02,22.75,1,2.6)
  barrier(16.95,22.75,.5,.5)
  rb(dark,22.7,1.15,24.35,1.7,2.3,.09)
  const dir=signSurface(22.7,1.3,24.41,1.5,1.9,512,640)
  {
   const c=dir.ctx;c.fillStyle='#12211f';c.fillRect(0,0,512,640)
   c.fillStyle='#f2e7c8';c.font='700 44px system-ui';c.fillText('MEDICAL',28,64)
   c.font='500 25px system-ui';c.fillStyle='#cfe3dd'
   const lines=['RECEPTION · WAITING','TRIAGE · TREATMENT','CONSULT 02','PHARMACY','RECOVERY — WARD 2 ↑','RADIOLOGY','CARDIOLOGY','NEUROLOGY','ORTHOPEDICS','OPHTHALMOLOGY','DERMATOLOGY','LABORATORY','PHYSICAL THERAPY','BEHAVIORAL HEALTH']
   lines.forEach((t,i)=>c.fillText(t,28,130+i*36))
   dir.tex.needsUpdate=true
  }
  // Nurses' station: island counter with two screens, laptop, charts,
  // printer and phone. The triage nurse placed by airfield.mjs works
  // the bays just east of it.
  rb(accent,21.3,.58,17.9,3.6,1.16,.72)
  B(wall,21.3,1.19,17.9,3.7,.06,.82)
  screen(20.3,17.62,.8,1.52);screen(22.4,17.62,.8,1.52)
  fixture(room,'classic_laptop',21.35,1.24,18.08,.5,.2)
  fixture(room,'stationery_supplies',20.85,1.24,18.12,.6,0)
  fixture(room,'clipboard',22.05,1.24,17.72,.5,-.4)
  rb(oak,23.35,.55,17.9,.6,1.1,.5)
  B(white,23.35,1.32,17.9,.5,.28,.4)
  B(white,23.35,1.5,17.9,.3,.02,.24)
  B(dark,19.72,1.26,17.68,.22,.06,.3)
  chair(20.6,16.95,Math.PI);chair(22.2,16.95,Math.PI)
  // Triage: two curtained bays east of the station, divider between.
  rb(wall,27,1.77,17.6,.15,3.54,3.4)
  mark('01 / TRIAGE',27,2.62,19.39,1.5,.34,'#183639','#fbfaf3')
  mark('BAY 1',26.91,2.3,17.6,1.0,.3,'#183639','#fbfaf3',-Math.PI/2)
  mark('BAY 2',27.09,2.3,17.6,1.0,.3,'#183639','#fbfaf3',Math.PI/2)
  for(const bx of [25.6,28.4]){
   rb(steel,bx,.42,17.6,.95,.84,2.2)
   B(linen,bx,.9,17.6,1.0,.12,2.26,.049)
   B(white,bx,.99,16.72,.6,.1,.4,.06)
   rb(accent,bx,.55,16.05,1.8,1.1,.5)
   fixture(room,'medical_box',bx-.35,1.13,16.05,.55,0)
   ivStand(bx+.85,16.55)
   rod(steel,[bx-1.25,2.55,19.15],[bx+1.25,2.55,19.15],.02)
   B(linen,bx-.7,1.62,19.15,.85,1.86,.03,.05)
   B(linen,bx+.75,1.62,19.15,.7,1.86,.03,.05)
  }
  screen(26.55,17.6,.8,1.5,-Math.PI/2);screen(27.45,17.6,.8,1.5,Math.PI/2)
  // Treatment room (west) and consult room (east), north band centre.
  rb(wall,17,1.77,13.2,.14,3.54,4.0)
  rb(wall,18.2,1.77,15.2,2.4,3.54,.15)
  rb(wall,21.05,1.77,15.2,.7,3.54,.15)
  mark('TREATMENT',18.2,2.62,15.29,1.8,.34,'#183639','#fbfaf3')
  rb(steel,19.2,.42,12.9,.95,.84,2.2)
  B(linen,19.2,.9,12.9,1.0,.12,2.26,.049)
  B(white,19.2,.99,12.02,.6,.1,.4,.06)
  rb(accent,17.7,.55,11.75,1.7,1.1,.55)
  fixture(room,'medical_box',17.5,1.13,11.75,.55,0)
  screen(20.6,12.2,.8,1.5,-Math.PI/2)
  ivStand(18.35,12.05)
  rb(wall,22.35,1.77,15.2,1.1,3.54,.15)
  rb(wall,24.75,1.77,15.2,1.7,3.54,.15)
  rb(wall,26,1.77,13.2,.14,3.54,3.9)
  mark('02 / CONSULT',24.75,2.62,15.29,1.9,.34,'#183639','#fbfaf3')
  table(24.3,13.2,2.6,.95,white,.78)
  chair(24.16,14.02,0)
  screen(23.55,13.0,.8,1.5,Math.PI)
  fixture(room,'industrial_microscope',25.35,.83,13.3,.6,.25)
  fixture(room,'medical_box',24.5,.83,13.15,.5,.5)
  fixture(room,'drawer_cabinet',22.35,.02,11.8,1,0)
  // Pharmacy: hatch counter with a grille on the west wall, shelving
  // and stock inside.
  rb(accent,26.15,.6,13.2,.45,1.2,2.3)
  for(let k=0;k<5;k++)B(dark,26.15,1.95,12.35+k*.42,.05,1.5,.05)
  B(dark,26.15,2.72,13.2,.05,.06,2.3)
  mark('PHARMACY',25.92,2.95,13.2,1.7,.34,'#183639','#fbfaf3',-Math.PI/2)
  fixture(room,'steel_frame_shelves_01',27.5,.02,11.95,1.9,0)
  fixture(room,'steel_frame_shelves_01',29.35,.02,13.9,1.9,Math.PI/2)
  fixture(room,'medical_box',27.5,1.02,11.95,.6,0)
  fixture(room,'medical_box',27.5,.55,11.95,.5,.3)
  fixture(room,'drawer_cabinet',28.3,.02,14.65,1.2,Math.PI)
  // Recovery bay: open, curtained, the two live system beds under the
  // north wall. RECOVERY hub spot sits just south of the bay.
  mark('RECOVERY',13.4,2.7,11.14,2.2,.4,'#183639','#fbfaf3')
  B(steel,13.4,2.62,15.35,6.0,.05,.05)
  for(const cx of [11.2,12.45,15.9])B(linen,cx,1.65,15.35,1.1,1.95,.03,.05)
  const beds=[],staff=[]
  for(const [i,bx] of [12.3,15.1].entries()){
   bed(bx,13.6)
   barrier(bx,13.6,1.3,2.5)
   const scr=signSurface(bx+.78,1.52,12.55,.62,.4,256,160)
   const patient=member(room,'sand',bx,.93,13.78,0)
   // Same argument slip as upstairs(): the .93 was meant as the
   // height on the bed, not the z. Put the patient on the bed.
   patient.position.set(bx,.93,13.78)
   patient.rotation.y=Math.PI
   patient.userData.pose='patient'
   beds.push({patient,scr})
  }
  rb(oak,13.7,.45,12.35,.55,.9,.45)
  fixture(room,'clipboard',13.7,.93,12.35,.45,.2)
  // Placed staff in medical dress (the receptionist and the triage
  // nurse are placed by airfield.mjs in the same scrubs): a doctor in
  // a white coat and a nurse work the station, a corpsman in plain
  // uniform watches the recovery bay, a nurse charts in Treatment,
  // and one patient waits. No flight kits inside the hospital.
  function worker(id,cx,cz,yaw,opts={}){
   const o=member(room,id,cx,cz,yaw)
   Object.assign(o.userData,opts)
   staff.push(o)
   return o
  }
  worker('civ',20.6,16.95,0,{pose:'bench',dye:[3.2,3.2,3.1]})
  worker('civ',22.2,16.95,0,{pose:'bench',dye:[.45,1.6,1.45]})
  worker('sand',13.9,15.78,Math.PI,{plain:true})
  worker('civ',20.5,14.2,-Math.PI/2,{pose:'chart',dye:[.3,1.1,1.3]})
  worker('civ',12.55,23.7,Math.PI,{pose:'bench'})
  // Bathroom: two stalls, two sinks, mirrors, white tile underfoot.
  rb(wall,11.8,1.77,15.45,3.1,3.54,.14)
  rb(wall,13.3,1.77,16.55,.14,3.54,1.5)
  rb(wall,13.3,1.77,18.9,.14,3.54,1.2)
  mark('WC',13.42,2.3,17.8,.7,.3,'#183639','#fbfaf3',Math.PI/2)
  B(tile,11.8,.032,17.5,2.9,.015,3.75)
  for(const cz of [16.65,18.15]){
   B(wall,11.6,1.05,cz,.06,2.1,1.3)
   B(dark,10.95,1.05,cz+.68,1.24,2.1,.05)
   B(white,10.82,.3,cz-.15,.42,.52,.55)
   B(white,10.82,.78,cz-.6,.45,.5,.16)
  }
  for(const cz of [16.3,19.0]){
   B(white,12.95,.82,cz,.5,.1,.45)
   B(white,12.95,.4,cz,.3,.76,.3)
   B(steel,13.1,1.0,cz,.08,.12,.08)
   glass(13.24,1.55,cz,.02,.85,.95)
  }
  // Staff break room: table, chairs, counter with a thermos, fridge.
  rb(wall,15.25,1.77,15.45,3.3,3.54,.14)
  mark('STAFF',16.62,2.35,19.64,.95,.3,'#183639','#fbfaf3')
  table(15.2,17.4,1.3,.8,oak,.74)
  chair(14.5,17.4,-Math.PI/2);chair(15.9,17.4,Math.PI/2);chair(15.2,16.55,Math.PI)
  rb(oak,15.25,.5,15.9,3.0,1.0,.5)
  fixture(room,'plastic_thermos',14.6,1.03,15.9,.55,0)
  rb(white,16.55,.85,16.2,.65,1.7,.6)
  // Stair tower, ground level: a closed door and a flight rising
  // inside. The tower is scenery until an engine floor system exists.
  rb(wall,27.5,1.77,20.72,.14,3.54,2.14)
  rb(wall,27.5,1.77,23.88,.14,3.54,2.14)
  B(dark,27.5,1.05,22.3,.08,2.1,.95)
  barrier(27.5,22.3,.2,1.0)
  mark('STAIRS',27.42,2.45,22.3,.95,.3,'#183639','#fbfaf3',-Math.PI/2)
  for(let k=0;k<9;k++)B(slabMat,29.25,.2+k*.4,24.4-k*.52,1.15,.16,.55)
  // ---- Upper floor (y = FY): recovery ward, consult rooms, offices.
  // Dressed and lit, read from the atrium gallery; not yet walkable.
  B(floor,20,FY+.005,15.3,19.6,.02,8.2)
  B(floor,26.5,FY+.005,22.3,6.6,.02,5.0)
  function desk(cx,cz){
   B(oak,cx,FY+.74,cz,1.5,.05,.7)
   B(oak,cx-.68,FY+.37,cz,.06,.74,.64);B(oak,cx+.68,FY+.37,cz,.06,.74,.64)
  }
  mark('RECOVERY WARD',14.4,FY+2.6,11.14,2.7,.4,'#183639','#fbfaf3')
  for(const bx of [11.9,14.7,17.5]){
   bed(bx,13.4,FY)
   B(oak,bx+1.4,FY+.45,12.3,.55,.9,.45)
  }
  bed(17.5,16.9,FY)
  ivStand(13.3,12.55,FY);ivStand(16.1,12.55,FY)
  B(steel,13.3,FY+2.55,14.9,5.4,.05,.05)
  B(linen,12.2,FY+1.6,14.9,1.1,1.95,.03,.05)
  desk(16.8,18.9)
  fixture(room,'classic_laptop',16.8,FY+.79,18.9,.5,0)
  chair(16.8,18.2,Math.PI,FY,false)
  // Consult rooms against the north wall, offices on the east plate.
  B(wall,22.2,FY+1.7,13.9,.14,3.4,5.0)
  B(wall,20,FY+1.7,16.4,2.0,3.4,.14)
  B(wall,24.45,FY+1.7,16.4,2.1,3.4,.14)
  mark('CARDIOLOGY',20,FY+2.5,16.49,1.9,.34,'#183639','#fbfaf3')
  mark('NEUROLOGY',24.45,FY+2.5,16.49,1.9,.34,'#183639','#fbfaf3')
  desk(20.3,12.6);chair(20.3,13.35,0,FY,false)
  desk(23.9,12.6);chair(23.9,13.35,0,FY,false)
  fixture(room,'medical_box',20.3,FY+.79,12.45,.5,.4)
  B(wall,27.5,FY+1.7,20.72,.14,3.4,2.14)
  B(wall,27.5,FY+1.7,23.88,.14,3.4,2.14)
  B(wall,28.7,FY+1.7,19.65,2.5,3.4,.14)
  B(dark,27.5,FY+1.05,22.3,.06,2.1,.95)
  mark('STAIRS / WARD 2',27.42,FY+2.5,22.3,1.7,.32,'#183639','#fbfaf3',-Math.PI/2)
  for(let k=0;k<8;k++)B(slabMat,29.25,FY+3.32-k*.415,20.2+k*.56,1.15,.16,.58)
  mark('RADIOLOGY',25.2,FY+2.5,24.6,1.9,.34,'#183639','#fbfaf3',Math.PI)
  mark('LABORATORY',28.3,FY+2.5,24.6,1.9,.34,'#183639','#fbfaf3',Math.PI)
  desk(25,21.5);desk(28,21.5)
  chair(25,22.25,Math.PI,FY,false);chair(28,22.25,Math.PI,FY,false)
  fixture(room,'classic_laptop',25,FY+.79,21.5,.5,.3)
  fixture(room,'stationery_supplies',28,FY+.79,21.6,.6,0)
  fixture(room,'steel_frame_shelves_01',29.3,FY+.02,23.2,1.7,-Math.PI/2)
  function upstairs(id,cx,cz,yaw,opts={}){
   // member() takes (parent,id,x,z,yaw) and has no height parameter;
   // this helper originally passed FY as the z argument, which put
   // the upstairs staff at ground level out on the apron south of
   // the hospital. Place at the real x/z, then lift to the floor.
   const o=member(room,id,cx,cz,yaw)
   o.position.set(cx,FY,cz)
   Object.assign(o.userData,opts)
   staff.push(o)
  }
  upstairs('civ',14.4,18.55,0,{pose:'chart',dye:[.45,1.6,1.45]})
  upstairs('civ',21.6,12.8,-Math.PI/2,{pose:'chart',dye:[3.2,3.2,3.1]})
  upstairs('civ',26.5,22.6,Math.PI,{pose:'chart'})
  // East hall working gear and wayfinding, plus the used-and-
  // maintained finish: a gurney and supply cart parked by the triage
  // doors, a hanging department sign under the gallery, kick plates
  // and hand-height scuff rails where hands and beds actually reach.
  const gurney=new T.Group();gurney.position.set(29.1,0,21.2);gurney.rotation.y=Math.PI/2;room.add(gurney)
  for(const j of [-1,1])for(const k of [-1,1]){const leg=new T.Mesh(new T.BoxGeometry(.06,.62,.06),steel);leg.position.set(.28*j,.31,1.0*k);gurney.add(leg)}
  const gframe=new T.Mesh(new T.BoxGeometry(.95,.09,2.3),steel);gframe.position.y=.68;gurney.add(gframe)
  const gpad=new T.Mesh(new T.BoxGeometry(.9,.11,2.2),linen);gpad.position.y=.79;gurney.add(gpad)
  barrier(29.1,21.2,1.1,2.4)
  ivStand(28.3,19.9)
  fixture(room,'industrial_storage_cart',24.6,.02,23.9,1.1,.5)
  barrier(24.6,23.9,.8,.6)
  fixture(room,'potted_plant_01',29.2,.02,24.3,.8,.9)
  B(dark,16.5,3.08,20.7,2.7,.52,.06)
  mark('MEDICAL',16.5,3.08,20.74,2.3,.34)
  rod(steel,[15.4,3.62,20.7],[15.4,3.36,20.7],.014)
  rod(steel,[17.6,3.62,20.7],[17.6,3.36,20.7],.014)
  const scuff=mat('@grey_plaster',0x5d7370)
  B(scuff,18.2,.95,15.32,2.3,.5,.02)
  B(scuff,24.75,.95,15.32,1.6,.5,.02)
  B(scuff,13.25,.95,19.44,5.9,.5,.02)
  B(scuff,26.9,.95,17.6,.02,.5,3.2)
  B(scuff,11.35,.95,15.32,2.2,.5,.02)
  for(const bx of [12.3,15.1])B(scuff,bx,.95,11.16,1.5,.5,.02)
  let shown=''
  let last=0
  return (t,cam)=>{
   const dt=last?Math.min(.1,(t-last)/1000):0;last=t
   if(cam)moveDoors(dt,[cam.position,...staff.map(o=>o.position)])
   if(!room.visible)return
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
 return {shell,interior,audit}
}
