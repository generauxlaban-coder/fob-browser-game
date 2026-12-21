import {member} from './crew.mjs'
import {fixture} from './fixtures.mjs'
import {recovery} from './roster.mjs'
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
  const {cos,sin,PI}=Math,CEIL=FY-.12
  const floor=mat('terrazzo_tiles',0xe1efea),stone=mat('terrazzo_tiles',0xf3f2ec)
  const laminate=mat('@grey_plaster',0x1d6b6c,.4,.04),poly=new T.MeshStandardMaterial({color:0xeef0ec,roughness:.42})
  const tones={},tone=(c,r=.45)=>tones[c+'/'+r]||=new T.MeshStandardMaterial({color:c,roughness:r})
  const vinyl=mat('@fabric_leather_01',0x2f5f86,.55,.02),cushion=mat('@fabric_leather_01',0x272c30,.6,.02)
  const fabric=mat('curtain_fabric',0xa9cbc6),bedding=mat('curtain_fabric',0xeff2ee),blanket=mat('curtain_fabric',0x2b7f7c)
  const crash=mat('@grey_plaster',0xb02f27,.35,.12),door=mat('oak_veneer_01',0xd9b48a,.5)
  const paper=new T.MeshStandardMaterial({color:0xf4f2ea,roughness:.93}),sticky=new T.MeshStandardMaterial({color:0xf0d64a,roughness:.9})
  const display=new T.MeshStandardMaterial({color:0x0b1418,emissive:0x1f3d48,emissiveIntensity:.8,roughness:.22,metalness:.1})
  const gel=new T.MeshStandardMaterial({color:0xaed6ea,roughness:.2}),fluid=gel
  const lit=new T.MeshStandardMaterial({color:0xf8fbf6,emissive:0xf2f4ee,emissiveIntensity:1.2})
  const shade=grounding(T,room)
  // Yaw turns a piece the way a figure turns: local +z is its front.
  const at=(cx,cz,yaw,dx,dz)=>[cx+dx*cos(yaw)+dz*sin(yaw),cz-dx*sin(yaw)+dz*cos(yaw)]
  function part(m,cx,cz,yaw,dx,y,dz,w,h,d,b=0,rx=0){
   const [px,pz]=at(cx,cz,yaw,dx,dz),o=B(m,px,y,pz,w,h,d,b)
   o.rotation.set(rx,yaw,0,'YXZ');return o
  }
  function tube(m,cx,cz,yaw,a,b,r,k=10,r2=r){
   const [ax,az]=at(cx,cz,yaw,a[0],a[2]),[bx,bz]=at(cx,cz,yaw,b[0],b[2])
   return rod(m,[ax,a[1],az],[bx,b[1],bz],r,r2,k)
  }
  // Every piece is recorded for medical-test.mjs; freestanding pieces get
  // a collider and a contact shadow, wall-mounted ones neither.
  function item(name,cx,cz,w,d,o={}){
   const f=o.floor??0
   const e={kind:o.kind||'furniture',name,x:cx,z:cz,w,d,baseY:o.y??f,floor:f,mounted:!!o.mounted,collider:o.collider??(!o.mounted&&f===0),contents:o.contents||[],...o.extra}
   audit.push(e)
   if(e.collider)barrier(cx,cz,w,d)
   if(!e.mounted&&o.shadow!==false)shade.under(cx,cz,w,d,{y:f+.038})
   return e
  }
  // Interior walls. Solid runs collide; every opening gets a frame and a
  // lintel to the ceiling.
  function frame(axis,line,g0,g1,head,t,f){
   const mid=(g0+g1)/2
   for(const p of [g0+.025,g1-.025])axis==='x'?B(dark,p,f+head/2,line,.05,head,t+.03):B(dark,line,f+head/2,p,t+.03,head,.05)
   axis==='x'?B(dark,mid,f+head+.025,line,g1-g0,.05,t+.03):B(dark,line,f+head+.025,mid,t+.03,.05,g1-g0)
  }
  function partition(name,axis,line,from,to,gaps=[],{t=.14,h=CEIL,f=0,m=wall}={}){
   const seg=(p,q,low,high,solid)=>{
    if(q-p<.01)return
    const mid=(p+q)/2,len=q-p,y=f+(low+high)/2,hh=high-low
    const args=axis==='x'?[mid,y,line,len,hh,t]:[line,y,mid,t,hh,len]
    ;(solid&&f===0?rb:B)(m,...args)
    audit.push({kind:'wall',name,axis,line,from:p,to:q,low:f+low,high:f+high,floor:f,collider:solid&&f===0,t})
   }
   let a=from
   for(const [g0,g1,id,head=2.15] of gaps){
    seg(a,g0,0,h,true);seg(g0,g1,head,h,false);frame(axis,line,g0,g1,head,t,f)
    audit.push({kind:'opening',id,name,axis,line,from:g0,to:g1,floor:f})
    a=g1
   }
   seg(a,to,0,h,true)
  }
  // An open leaf, hinged at (hx,hz) and lying along (dx,dz): oak veneer
  // with a vision panel, kick plates and levers on both faces.
  function leaf(id,hx,hz,dx,dz,width,f=0){
   const cx=hx+dx*width/2,cz=hz+dz*width/2,alongX=Math.abs(dx)>.5
   const w=alongX?width:.045,d=alongX?.045:width,size=(a,b)=>alongX?[a,b]:[b,a]
   // Leaf body framed around a narrow vision panel at 0.3 of the width.
   const along=(s0,s1,y0,y1,m=door,t=.045)=>{
    const c=(s0+s1)/2,[a,b]=size(s1-s0,t)
    B(m,hx+dx*c,f+(y0+y1)/2,hz+dz*c,a,y1-y0,b)
   }
   const v0=width*.3-.07,v1=width*.3+.07
   along(0,width,0,1.03);along(0,width,1.81,2.09);along(0,v0,1.03,1.81);along(v1,width,1.03,1.81)
   along(v0,v1,1.03,1.81,pane,.01)
   for(const [s0,s1,y0,y1] of [[v0-.02,v0,1.01,1.83],[v1,v1+.02,1.01,1.83],[v0,v1,1.01,1.03],[v0,v1,1.81,1.83]])along(s0,s1,y0,y1,dark,.05)
   let [a,b]=size(width-.08,.05);B(steel,cx,f+.15,cz,a,.25,b)
   const hx2=cx+dx*(width/2-.08),hz2=cz+dz*(width/2-.08)
   ;[a,b]=size(.03,.09);B(steel,hx2,f+1.02,hz2,a,.03,b)
   if(f===0)barrier(cx,cz,w+.02,d+.02)
   audit.push({kind:'leaf',id,x:cx,z:cz,w,d,floor:f,collider:f===0})
  }
  function sign2(id,text,cx,y,cz,yaw,w,h,anchor){
   // Two printed faces back to back on a dark core: readable from both sides.
   part(dark,cx,cz,yaw,0,y,0,w+.06,h+.06,.04)
   for(const s of [1,-1]){const [px,pz]=at(cx,cz,yaw,0,.022*s);mark(text,px,y,pz,w,h,'#183639','#fbfaf3',yaw+(s<0?PI:0))}
   audit.push({kind:'sign',id,text,x:cx,y,z:cz,w,h,faces:2,anchor})
  }
  function wallSign(text,x,y,z,yaw,w,h=.3){
   mark(text,x,y,z,w,h,'#183639','#fbfaf3',yaw)
   audit.push({kind:'sign',text,x,y,z,w,h,faces:1,mounted:true})
  }
  function monitor(cx,cz,y0,yaw,w=.54){
   const h=w*.6,p=(m,dx,y,dz,a,b,c,r=0)=>part(m,cx,cz,yaw,dx,y,dz,a,b,c,r)
   p(dark,0,y0+.006,-.03,.2,.012,.16,.004)
   p(dark,0,y0+.12,-.06,.04,.22,.025)
   p(dark,0,y0+.12+h/2,-.04,w,h,.035,.006)
   p(display,0,y0+.12+h/2,-.022,w-.03,h-.03,.004)
   for(let j=0;j<3;j++)p(j?cool:hot,-w*.12,y0+.12+h*(.68-.14*j),-.019,w*(.5-.08*j),.008,.002)
  }
  function keyboard(cx,cz,y0,yaw){part(dark,cx,cz,yaw,0,y0+.012,0,.45,.02,.15,.004,.06)}
  function phone(cx,cz,y0,yaw){
   part(dark,cx,cz,yaw,0,y0+.03,0,.22,.06,.18,.01,-.12)
   part(dark,cx,cz,yaw,-.04,y0+.075,-.01,.2,.04,.05,.012)
   part(cool,cx,cz,yaw,.06,y0+.062,.04,.07,.004,.06)
  }
  function penCup(cx,cz,y0){
   rod(dark,[cx,y0,cz],[cx,y0+.1,cz],.035,.035,14)
   for(const [m,dx,dz] of [[blue,.01,.012],[dark,-.012,0],[crash,.004,-.013]])rod(m,[cx+dx,y0+.03,cz+dz],[cx+dx*3,y0+.16,cz+dz*3],.004,.004,6)
  }
  function sanitizer(cx,cz,y0){
   rod(gel,[cx,y0,cz],[cx,y0+.15,cz],.03,.03,14)
   rod(poly,[cx,y0+.15,cz],[cx,y0+.19,cz],.012,.012,8)
   B(poly,cx+.02,y0+.19,cz,.05,.015,.018)
  }
  function stapler(cx,cz,y0,yaw){part(dark,cx,cz,yaw,0,y0+.025,0,.13,.05,.04,.008)}
  function fileTray(cx,cz,y0,yaw){
   for(const k of [0,1]){
    const y=y0+k*.07
    part(dark,cx,cz,yaw,0,y+.004,0,.32,.008,.24)
    part(dark,cx,cz,yaw,0,y+.025,-.115,.32,.05,.01)
    for(const s of [-1,1])part(dark,cx,cz,yaw,s*.155,y+.02,0,.01,.04,.24)
    part(paper,cx,cz,yaw,0,y+.012,.005,.29,.006,.21)
   }
  }
  function stickies(cx,cz,y0){
   B(paper,cx,y0+.0015,cz,.08,.003,.08);B(sticky,cx+.1,y0+.0015,cz+.01,.08,.003,.08);B(paper,cx+.05,y0+.0045,cz-.06,.08,.003,.08)
  }
  // Task chair on a five-star base; yaw is the way the sitter faces.
  function taskChair(name,cx,cz,yaw,f=0){
   const p=(m,dx,y,dz,a,b,c,r=0,rx=0)=>part(m,cx,cz,yaw,dx,y,dz,a,b,c,r,rx)
   for(let k=0;k<5;k++){
    const a=k*2*PI/5+.3,ex=sin(a)*.3,ez=cos(a)*.3
    rod(dark,[cx,f+.08,cz],[cx+ex,f+.055,cz+ez],.016,.016,6)
    rod(dark,[cx+ex-.018,f+.03,cz+ez],[cx+ex+.018,f+.03,cz+ez],.03,.03,10)
   }
   rod(steel,[cx,f+.08,cz],[cx,f+.42,cz],.024,.024,10)
   p(cushion,0,f+.47,.02,.48,.08,.46,.03)
   p(cushion,0,f+.8,-.24,.44,.44,.07,.03,-.12)
   p(dark,0,f+.6,-.26,.06,.28,.03)
   for(const i of [-1,1]){p(dark,i*.25,f+.66,.02,.04,.03,.26);p(dark,i*.25,f+.58,-.04,.03,.14,.03)}
   item(name,cx,cz,.56,.56,{floor:f,kind:'chair'})
  }
  // Steel-framed side chair with a vinyl seat and back.
  function sideChair(name,cx,cz,yaw,f=0){
   for(const i of [-1,1])for(const j of [-1,1])tube(steel,cx,cz,yaw,[i*.2,f,j*.19],[i*.2,f+.43,j*.19],.012,6)
   for(const i of [-1,1])tube(steel,cx,cz,yaw,[i*.2,f+.43,-.19],[i*.21,f+.88,-.23],.012,6)
   part(vinyl,cx,cz,yaw,0,f+.45,0,.46,.05,.44,.02)
   part(vinyl,cx,cz,yaw,0,f+.74,-.22,.44,.3,.04,.015,-.1)
   item(name,cx,cz,.5,.5,{floor:f,kind:'chair'})
  }
  function drip(name,cx,cz,f=0,bag=true){
   for(let k=0;k<5;k++){
    const a=k*2*PI/5,ex=sin(a)*.27,ez=cos(a)*.27
    rod(dark,[cx,f+.08,cz],[cx+ex,f+.06,cz+ez],.012,.012,6)
    rod(dark,[cx+ex-.015,f+.025,cz+ez],[cx+ex+.015,f+.025,cz+ez],.025,.025,8)
   }
   rod(steel,[cx,f+.06,cz],[cx,f+1.95,cz],.014,.014,8)
   rod(steel,[cx-.16,f+1.9,cz],[cx+.16,f+1.9,cz],.008,.008,6)
   rod(steel,[cx,f+1.9,cz-.16],[cx,f+1.9,cz+.16],.008,.008,6)
   if(bag){B(fluid,cx+.14,f+1.72,cz,.1,.2,.035,.012);rod(fluid,[cx+.14,f+1.62,cz],[cx+.14,f+1.05,cz+.12],.003,.003,4)}
   item(name,cx,cz,.56,.56,{floor:f,kind:'iv stand',collider:false})
  }
  // Hospital bed (plan s.6). Local +z runs head to foot, so yaw 0 puts
  // the head at the north wall. Stretchers drop the boards and carry an
  // integral IV pole.
  function hospitalBed(name,cx,cz,yaw,{f=0,back=0,stretcher=false,rails=true}={}){
   const W=stretcher?.8:1.02,L=stretcher?2.05:2.2,deck=f+(stretcher?.66:.55)
   const mw=stretcher?.7:.91,ml=stretcher?1.95:2.03,mt=stretcher?.12:.15
   const p=(m,dx,y,dz,a,b,c,r=0,rx=0)=>part(m,cx,cz,yaw,dx,y,dz,a,b,c,r,rx)
   for(const i of [-1,1])for(const j of [-1,1]){
    const dx=i*(W/2-.09),dz=j*(L/2-.13)
    tube(dark,cx,cz,yaw,[dx-.022,f+.0625,dz],[dx+.022,f+.0625,dz],.0625,12)
    p(steel,dx,f+.15,dz,.03,.1,.06)
   }
   p(steel,0,f+.2,0,W-.22,.06,L-.36)
   for(const j of [-1,1])p(poly,0,(f+.23+deck-.03)/2,j*L*.28,.24,deck-.26-f,.2,.02)
   for(const i of [-1,1])p(steel,i*(W/2-.03),deck-.02,0,.04,.06,L-.1)
   for(const j of [-1,0,1])p(steel,0,deck-.02,j*(L/2-.06),W-.06,.04,.04)
   const top=deck+.01,hz=-ml/2+.8,a=back
   const along=(s,off)=>[top+sin(a)*s+cos(a)*off,hz-cos(a)*s+sin(a)*off]
   p(bedding,0,top+mt/2,(hz+ml/2)/2,mw,mt,ml/2-hz,.04)
   let [y1,z1]=along(.4,mt/2);p(bedding,0,y1,z1,mw,mt,.8,.04,a)
   ;[y1,z1]=along(.4,-.015);p(steel,0,y1,z1,W-.1,.03,.8,0,a)
   ;[y1,z1]=along(.6,mt+.06);p(bedding,0,y1,z1,.6,.12,.4,.05,a+.1)
   if(!stretcher){
    const b0=a>0?hz+.03:ml/2-ml*.66,b1=ml/2+.03,bl=b1-b0,bm=(b0+b1)/2
    p(blanket,0,top+mt+.012,bm,mw+.06,.024,bl,.01)
    for(const i of [-1,1])p(blanket,i*(mw/2+.03),top+mt-.075,bm,.02,.17,bl)
    p(blanket,0,top+mt-.075,b1,mw+.06,.17,.02)
    p(bedding,0,top+mt+.03,b0+.07,mw+.04,.05,.14,.022)
    p(poly,0,deck+.2,-L/2+.03,W,.56,.05,.02)
    p(laminate,0,deck+.24,-L/2+.058,W-.24,.28,.008)
    p(poly,0,deck+.12,L/2-.03,W,.42,.05,.02)
    p(laminate,0,deck+.15,L/2-.002,W-.24,.2,.008)
   }else{
    p(blanket,0,top+mt+.02,ml/2-.25,mw-.04,.04,.36,.015)
    tube(steel,cx,cz,yaw,[W/2-.05,deck,-L/2+.06],[W/2-.05,deck+1.25,-L/2+.06],.012,8)
    tube(steel,cx,cz,yaw,[W/2-.2,deck+1.22,-L/2+.06],[W/2+.1,deck+1.22,-L/2+.06],.008,6)
   }
   const rl=stretcher?.95:.9,rz=-L/2+.16+rl/2,ry=rails?deck+.2:deck-.12
   for(const i of [-1,1]){
    const rx=i*(W/2+.025)
    for(const dy of [0,.16])p(steel,rx,ry+dy,rz,.03,.03,rl)
    for(const j of [-1,1])p(steel,rx,ry+.08,rz+j*(rl/2-.04),.03,.2,.03)
   }
   p(steel,W/2-.05,deck+.04,-L/2+.06,.04,.1,.04)
   const turned=Math.abs(sin(yaw))>.5
   item(name,cx,cz,turned?L+.1:W+.08,turned?W+.08:L+.1,{floor:f,kind:'bed',extra:{back,stretcher,head:at(cx,cz,yaw,0,-L/2)}})
   return {top:top+mt,hz,deck,p:(dz,y)=>[...at(cx,cz,yaw,0,dz),y]}
  }
  // A bed-head service panel on the north sill, where the glazing would
  // otherwise sit behind the bed: outlets, call button, reading light.
  function headwall(cx,f=0,zf=rear+.125){
   B(poly,cx,f+1.6,zf+.035,1.3,1.4,.07,.02)
   B(laminate,cx,f+2.25,zf+.073,1.3,.06,.006)
   B(hot,cx,f+2.2,zf+.074,1.0,.025,.004)
   for(const k of [0,1,2])rod(steel,[cx-.45+k*.11,f+1.3,zf+.07],[cx-.45+k*.11,f+1.3,zf+.1],.022,.022,10)
   B(crash,cx+.5,f+1.3,zf+.075,.05,.05,.01)
   item('headwall',cx,zf+.035,1.3,.07,{floor:f,y:f+.9,mounted:true})
  }
  function curtain(x0,z0,x1,z1,f=0,low=.35,high=2.5){
   const len=Math.hypot(x1-x0,z1-z0),n=Math.max(2,Math.round(len/.13)),ux=(x1-x0)/len,uz=(z1-z0)/len,yaw=Math.atan2(ux,uz)-PI/2
   for(let k=0;k<n;k++){
    const s=(k+.5)*len/n,px=x0+ux*s,pz=z0+uz*s,off=(k%2?.025:-.025)
    const [qx,qz]=[px-uz*off,pz+ux*off]
    const o=B(fabric,qx,f+(low+high-.45)/2,qz,len/n*1.12+.02,high-.45-low,.012)
    o.rotation.y=yaw+(k%2?.3:-.3)
    const m=B(bedding,qx,f+high-.22,qz,len/n*1.12+.02,.44,.008);m.rotation.y=o.rotation.y
   }
  }
  function track(x0,z0,x1,z1,f=0){
   rod(steel,[x0,f+2.55,z0],[x1,f+2.55,z1],.013,.013,6)
   for(const [px,pz] of [[x0,z0],[x1,z1]])rod(steel,[px,f+2.55,pz],[px,f+CEIL,pz],.008,.008,6)
  }
  function wallCabinet(name,cx,cz,yaw,w,h,d,base=1.5,f=0,glazed=false){
   const p=(m,dx,y,dz,a,b,c,r=0)=>part(m,cx,cz,yaw,dx,y,dz,a,b,c,r)
   p(poly,0,f+base+h/2,0,w,h,d,.01)
   if(glazed)p(pane,0,f+base+h/2,d/2+.002,w-.08,h-.08,.004)
   else p(dark,0,f+base+h/2,d/2+.001,.006,h-.06,.002)
   for(const s of [-1,1])p(steel,s*.04,f+base+(glazed?.1:h/2),d/2+.015,.015,.12,.02)
   item(name,cx,cz,w,d,{floor:f,y:f+base,mounted:true})
  }

  B(floor,x,.016,z,w,.036,d)
  // Runner bands: entrance to the station, and the clinic corridor.
  const runner=mat('@grey_plaster',0x8fa8a1)
  B(runner,21,.035,21.6,3.4,.004,6.5)
  B(runner,22,.035,16.05,10.1,.004,1.0)

  // ---- Walls (plan s.4). Door IDs follow the s.10 schedule.
  partition('WC and break front','x',19.6,W+.125,16.92,[[10.85,11.75,'D5'],[15.45,16.35,'D6']],{t:.15})
  partition('WC / break','z',13.5,15.47,19.525)
  partition('Recovery south','x',15.4,W+.125,16.78)
  partition('Recovery / treatment','z',16.85,rear+.125,19.525,[[13.9,14.9,'D11']])
  partition('Clinic corridor','x',15.4,16.92,E-.125,[[17.7,18.7,'D2'],[24.1,25.1,'D3'],[26.6,28.0,'hatch',2.2],[28.45,29.35,'D4']])
  partition('Treatment / consult','z',21.45,rear+.125,15.33)
  partition('Consult / pharmacy','z',26.05,rear+.125,15.33)
  leaf('D2',18.67,15.33,0,-1,1.0)
  leaf('D3',25.07,15.33,0,-1,1.0)
  leaf('D4',29.32,15.33,0,-1,.9)
  leaf('D5',11.72,19.525,0,-1,.9)
  leaf('D6',16.32,19.525,0,-1,.9)
  leaf('D11',16.755,13.93,0,-1,1.0)
  for(const [id,ax,line,from,to] of [['D2','x',15.4,17.7,18.7],['D3','x',15.4,24.1,25.1],['D4','x',15.4,28.45,29.35],['D5','x',19.6,10.85,11.75],['D6','x',19.6,15.45,16.35],['D11','z',16.85,13.9,14.9]])
   audit.push({kind:'door',id,axis:ax,line,from,to,floor:0})
  const scuff=mat('@grey_plaster',0x5d7370)
  for(const [sx,len] of [[17.3,.75],[21.4,5.4],[25.6,1.0]])B(scuff,sx,.95,15.475,len,.12,.012)

  // ---- 4.1 Reception. The public faces south over the teal front; the
  // receptionist works the 0.74 staff top on the north side.
  {
   const top=.74
   B(poly,17.6,top-.02,20.15,3.2,.04,.45,.01)
   B(laminate,18.2,.505,20.525,2.0,1.01,.3)
   B(stone,18.2,1.03,20.5,2.08,.04,.38,.01)
   B(laminate,16.6,.77,20.6,1.2,.18,.15)
   B(stone,16.6,.88,20.47,1.24,.04,.46,.01)
   for(const ex of [16.02,19.18])B(laminate,ex,.36,20.15,.04,.72,.45)
   B(laminate,16.02,.43,20.53,.04,.86,.3)
   B(poly,18.85,.35,20.1,.45,.7,.4)
   for(let k=0;k<3;k++)B(steel,18.85,.16+k*.22,19.895,.16,.012,.01)
   B(dark,17.6,.03,20.36,3.12,.06,.02)
   // Staff top, left to right as the receptionist sees it (east to west).
   monitor(18.7,20.12,top,PI+.35)
   keyboard(18.35,19.98,top,PI)
   phone(17.85,20.15,top,PI+.2)
   fixture(room,'clipboard',17.4,top+.01,20.2,.25,.25)
   stickies(18.95,19.98,top)
   stapler(17.1,20.25,top,.3)
   penCup(16.85,20.22,top)
   fileTray(16.45,20.15,top,PI)
   sanitizer(19.0,20.48,1.05)
   fixture(room,'clipboard',16.6,.9,20.5,.25,-.15)
   rod(steel,[16.98,.9,20.42],[16.98,.93,20.42],.012,.012,6)
   rod(dark,[17.05,.906,20.45],[17.2,.906,20.5],.006,.006,6)
   item('reception desk',17.6,20.3,3.2,.75,{contents:['monitor','keyboard','phone','clipboard','sticky notes','stapler','pen cup','file tray','sanitizer','public clipboard','chained pen'],extra:{tops:[{height:1.05,length:2},{height:.9,length:1.2},{height:.74,length:3.2}]}})
   taskChair('receptionist chair',17.6,19.32,0)
   sign2('CHECK IN','CHECK IN',17.6,2.75,19.75,0,1.6,.4,'gallery slab edge')
   for(const rx of [16.98,18.22])rod(steel,[rx,2.95,19.75],[rx,CEIL,19.75],.01,.01,6)
  }
  // Status board: the plan's x 18.3 has no wall behind it (the z 19.6
  // wall ends at x 16.92), so it hangs between D5 and D6 on the lobby
  // face of the same wall. Logged for Bob.
  const board=signSurface(13.6,2.0,19.715,2.7,1.6,1024,600)
  B(accent,13.6,2.0,19.69,2.86,1.76,.025)
  audit.push({kind:'board',x:13.6,y:2.0,z:19.715,w:2.86,h:1.76,mounted:true})
  wallSign('WC',11.3,2.45,19.69,0,.5)
  wallSign('STAFF',15.9,2.45,19.69,0,.9)

  // ---- 4.2 Waiting: two rows of four linked seats on steel beams.
  function beamRow(cz,yaw){
   const xs=[11.4,12.55,13.7,14.85],s=cos(yaw)
   rod(steel,[10.98,.36,cz],[15.27,.36,cz],.025,.025,8)
   for(const lx of [11.1,15.15]){
    B(dark,lx,.18,cz,.06,.36,.06)
    B(dark,lx,.015,cz,.08,.03,.52)
   }
   for(const sx of xs){
    B(vinyl,sx,.45,cz+.02*s,.5,.06,.47,.02)
    const back=B(vinyl,sx,.74,cz-.23*s,.48,.42,.05,.02);back.rotation.x=-.1*s
    B(steel,sx,.41,cz,.3,.04,.32)
    rod(steel,[sx,.41,cz-.2*s],[sx,.62,cz-.25*s],.012,.012,6)
   }
   for(const ax of [10.98,11.975,13.125,14.275,15.27]){
    B(dark,ax,.62,cz+.02*s,.05,.03,.42)
    B(steel,ax,.52,cz+.15*s,.025,.18,.025)
   }
   item('waiting row',13.125,cz,4.4,.62,{kind:'seating',contents:['4 seats']})
  }
  beamRow(21.7,0);beamRow(23.7,PI)
  {
   B(oak,13.12,.48,22.7,.5,.03,.5,.01)
   for(const i of [-1,1])for(const j of [-1,1])B(dark,13.12+i*.21,.235,22.7+j*.21,.03,.47,.03)
   B(oak,13.12,.12,22.7,.44,.02,.44)
   const mag=(c,mx,mz,r)=>{const o=B(tone(c,.6),mx,.5,mz,.21,.008,.3);o.rotation.y=r}
   mag(0x2f6d8f,13.02,22.66,.2);mag(0xc8573a,13.1,22.72,-.35)
   B(poly,13.26,.54,22.82,.12,.09,.22,.01);B(paper,13.26,.59,22.82,.04,.02,.03)
   item('side table',13.12,22.7,.5,.5,{contents:['2 magazines','tissue box']})
  }
  {
   const cz=face-.14-.21
   B(poly,16.3,.55,cz,.42,1.1,.42,.02)
   B(dark,16.3,.92,cz+.212,.2,.12,.01)
   for(const t of [-.05,.05])rod(t<0?crash:blue,[16.3+t,.95,cz+.21],[16.3+t,.95,cz+.24],.012,.012,6)
   rod(gel,[16.3,1.1,cz],[16.3,1.55,cz],.135,.135,18)
   B(poly,16.3,.03,cz,.44,.06,.44)
   item('water cooler',16.3,cz,.44,.44)
  }
  fixture(room,'wheelchair_01',10.6,.02,21.5,.62,PI/2)
  item('wheelchair',10.6,21.5,.62,.62)
  fixture(room,'potted_plant_01',10.55,.02,24.45,.6,.4)
  item('plant',10.55,24.45,.45,.45,{collider:true})
  {
   const dz=face-.17
   B(dark,23.6,1.5,dz-.02,1.56,1.96,.04)
   const cv=document.createElement('canvas');cv.width=512;cv.height=640
   const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
   const plane=put(new T.PlaneGeometry(1.5,1.9),new T.MeshBasicMaterial({map:tex}),23.6,1.5,dz-.043);plane.rotation.y=PI
   const c=cv.getContext('2d');c.fillStyle='#12211f';c.fillRect(0,0,512,640)
   c.fillStyle='#f2e7c8';c.font='700 44px system-ui';c.fillText('MEDICAL',28,64)
   c.font='500 25px system-ui';c.fillStyle='#cfe3dd'
   const lines=['RECEPTION · WAITING','TRIAGE · TREATMENT','CONSULT 02','PHARMACY','RECOVERY — WARD 2 ↑','RADIOLOGY','CARDIOLOGY','NEUROLOGY','ORTHOPEDICS','OPHTHALMOLOGY','DERMATOLOGY','LABORATORY','PHYSICAL THERAPY','BEHAVIORAL HEALTH']
   lines.forEach((t,i)=>c.fillText(t,28,130+i*36))
   tex.needsUpdate=true
   audit.push({kind:'sign',text:'directory',x:23.6,y:1.5,z:dz,w:1.5,h:1.9,faces:1,mounted:true})
  }

  // ---- 4.3 Nurses' station: public ledge at 1.02 over the west 2.6 m,
  // staff worktop at 0.74 behind it, east 1.0 m a 0.74 charting wing.
  {
   const top=.74
   B(poly,20.8,top-.02,17.7,2.6,.04,.35,.01)
   B(laminate,20.8,.49,18.075,2.6,.98,.4)
   B(stone,20.8,1.0,18.06,2.68,.04,.46,.01)
   B(stone,22.6,top-.02,17.9,1.0,.04,.75,.01)
   B(laminate,22.6,.35,18.25,1.0,.7,.05)
   B(laminate,23.08,.36,17.9,.04,.72,.75)
   B(poly,22.85,.35,17.85,.4,.7,.5)
   B(laminate,19.52,.5,17.75,.04,1.0,.3)
   B(dark,21.3,.03,18.26,3.52,.06,.02)
   monitor(20.35,17.75,top,PI);keyboard(20.35,17.6,top,PI)
   monitor(21.55,17.75,top,PI-.2);keyboard(21.45,17.6,top,PI-.2)
   fixture(room,'classic_laptop',22.45,top+.01,17.85,.36,PI)
   fixture(room,'stationery_supplies',22.9,top+.01,18.1,.3,0)
   fixture(room,'clipboard',22.75,top+.01,17.6,.25,-.4)
   phone(21.0,17.62,top,PI+.3)
   sanitizer(21.9,18.1,1.02)
   // Chart rack: vertical file slots at the west end of the ledge.
   B(dark,19.75,1.02+.005,18.1,.35,.01,.24)
   for(const i of [-1,1])B(dark,19.75+i*.17,1.02+.15,18.1,.01,.3,.24)
   B(dark,19.75,1.02+.15,18.21,.35,.3,.01)
   for(let k=0;k<4;k++)B(tone([0x2f6d8f,0xc8573a,0x3d8a5a,0xd7b23e][k],.6),19.64+k*.075,1.02+.33,18.1,.012,.26,.21)
   item('nurses station',21.3,17.9,3.6,.75,{contents:['monitor','monitor','laptop','stationery','clipboard','phone','chart rack','sanitizer']})
   taskChair('station chair 1',20.6,16.95,0)
   taskChair('station chair 2',22.2,16.95,0)
  }

  // ---- 4.4 Triage: two stretcher bays, heads to the east wall.
  {
   const ex=E-.125
   for(const [i,bz] of [16.75,18.85].entries()){
    hospitalBed(`triage stretcher ${i+1}`,ex-1.055,bz,-PI/2,{stretcher:true})
    wallCabinet(`triage cabinet ${i+1}`,ex-.175,bz-.25,-PI/2,.7,.6,.35,1.5)
    B(dark,ex-.03,1.15,bz-.75,.04,.32,.5)
    B(display,ex-.052,1.15,bz-.75,.004,.28,.46)
    wallSign(`BAY ${i+1}`,ex-.006,2.35,bz,-PI/2,.8,.26)
   }
   fixture(room,'industrial_storage_cart',ex-.32,.02,17.8,.62,PI/2)
   item('triage supply cart',ex-.32,17.8,.66,.92)
   track(27.3,15.6,27.3,19.5);track(27.3,17.8,ex-.05,17.8)
   curtain(27.3,15.6,27.3,16.45);curtain(27.3,18.95,27.3,19.5)
   curtain(27.45,17.8,29.2,17.8)
   sign2('01 / TRIAGE','01 / TRIAGE',27.3,2.85,17.8,PI/2,1.5,.34,'curtain track')
   for(const rz of [17.3,18.3])rod(steel,[27.3,3.04,rz],[27.3,CEIL,rz],.008,.008,6)
  }

  // ---- 4.5 Recovery: the live beds, heads to the north wall.
  const beds=[],staff=[]
  for(const [i,bx] of [12.3,15.1].entries()){
   headwall(bx)
   const bed=hospitalBed(`recovery bed ${i+1}`,bx,rear+.125+.07+.035+1.1,0,{back:[PI/6,PI/12][i]})
   const scr=signSurface(bx,1.78,rear+.2,.62,.4,256,160)
   const patient=member(room,'sand',bx,0,0)
   patient.userData.plain=true
   patient.userData.pose='patient'
   patient.userData.recline=[PI/6,PI/12][i]
   // The crew models face local +z: pitch -90 lays the figure on its
   // back with the head toward the pillow at the north wall.
   patient.rotation.set(-PI/2,0,0,'YXZ')
   const [px,pz]=bed.p(bed.hz+.92)
   patient.position.set(px,bed.top+.125,pz)
   patient.visible=false
   beds.push({patient,scr})
  }
  {
   const cx=13.7,cz=rear+.125+.225
   B(poly,cx,.375,cz,.55,.75,.45,.015)
   B(dark,cx,.5,cz+.226,.5,.006,.002)
   B(steel,cx,.62,cz+.235,.12,.015,.02)
   fixture(room,'clipboard',cx-.1,.76,cz,.25,.2)
   rod(fluid,[cx+.15,.75,cz],[cx+.15,.98,cz],.06,.06,14)
   B(blue,cx+.15,.99,cz,.08,.02,.08)
   item('bedside cabinet',cx,cz,.55,.45,{contents:['clipboard','water jug']})
  }
  track(13.7,11.7,13.7,14.6);curtain(13.7,11.7,13.7,13.5)
  wallSign('RECOVERY',13.7,2.95,rear+.135,0,2.2,.4)
  {
   const cx=W+.125+.275,cz=13.8,p=(m,dx,y,dz,a,b,c,r=0)=>part(m,cx,cz,PI/2,dx,y,dz,a,b,c,r)
   p(crash,0,.52,0,.8,.92,.55,.02)
   for(let k=0;k<4;k++)p(dark,0,.25+k*.2,.277,.72,.008,.004)
   for(let k=0;k<4;k++)p(steel,0,.34+k*.2,.285,.2,.02,.02)
   p(steel,0,.99,0,.84,.02,.59)
   p(dark,-.15,1.1,0,.35,.2,.28,.02)
   for(const i of [-1,1])p(crash,-.15+i*.07,1.22,.05,.05,.04,.08,.01)
   p(display,-.15,1.12,.141,.16,.1,.004)
   for(const i of [-1,1])for(const j of [-1,1])tube(dark,cx,cz,PI/2,[i*.32-.02,.04,j*.2],[i*.32+.02,.04,j*.2],.04,10)
   item('crash cart',cx,cz,.6,.84,{contents:['defibrillator']})
  }
  fixture(room,'vintage_crutches_01',16.66,.02,12.4,.38,PI/2)
  audit.push({kind:'prop',name:'crutches',x:16.66,z:12.4,w:.2,d:.38,baseY:0,floor:0,mounted:false,collider:false})

  // ---- 4.6 WC: clinic tile floor and 1.4 m wainscot, two stalls on the
  // north wall, two sinks and a real mirror on the west wall.
  {
   const ctile=mat('clinictile',0xeef3f1),x0=W+.125,x1=13.43,z0=15.47,z1=19.525
   B(ctile,(x0+x1)/2,.04,(z0+z1)/2,x1-x0,.01,z1-z0)
   B(ctile,x0+.006,.7,(z0+z1)/2,.012,1.4,z1-z0)
   B(ctile,x1-.006,.7,(z0+z1)/2,.012,1.4,z1-z0)
   B(ctile,(x0+x1)/2,.7,z0+.006,x1-x0,1.4,.012)
   B(ctile,(x0+10.85)/2,.7,z1-.006,10.85-x0,1.4,.012)
   B(ctile,(11.75+x1)/2,.7,z1-.006,x1-11.75,1.4,.012)
   const sx=[11.53,12.48,13.43],front=z0+1.53
   for(const px of sx.slice(0,2))rb(poly,px,1.0,(z0+front)/2,.03,2.0,front-z0)
   audit.push({kind:'wall',name:'stall partitions',x:11.53,z:(z0+front)/2,collider:true})
   for(const [k,cx] of [(sx[0]+sx[1])/2,(sx[1]+sx[2])/2].entries()){
    const l0=cx-.475,l1=cx+.475
    B(poly,l0+.09,1.0,front,.15,2.0,.03);B(poly,l1-.09,1.0,front,.15,2.0,.03)
    rod(steel,[l0,1.99,front],[l1,1.99,front],.012,.012,6)
    // Toilet: wall tank, tapered pedestal, bowl and seat at 0.45.
    B(poly,cx,.98,z0+.11,.4,.36,.18,.03)
    B(steel,cx+.08,1.17,z0+.11,.06,.015,.04)
    rod(poly,[cx,0,z0+.45],[cx,.3,z0+.45],.13,.15,16)
    const bowl=put(new T.CylinderGeometry(.19,.15,.12,20),poly,cx,.36,z0+.43);bowl.scale.z=1.25
    const seat=put(new T.TorusGeometry(.15,.028,8,22),poly,cx,.435,z0+.44);seat.rotation.x=PI/2;seat.scale.y=1.25
    const lid=B(poly,cx,.68,z0+.22,.36,.46,.03,.015);lid.rotation.x=-.15
    B(steel,l0+.05,.85,z0+.6,.025,.025,.3)
    rod(paper,[l0+.06,.78,z0+.55],[l0+.06,.78,z0+.65],.055,.055,12)
    if(k===1){
     rb(poly,cx,1.03,front,.6,1.86,.03)
     B(steel,cx-.22,1.0,front+.02,.08,.02,.03)
     audit.push({kind:'leaf',id:'stall A',x:cx,z:front,w:.6,d:.03,floor:0,collider:true})
    }else{
     rb(poly,l0+.035,1.03,front-.32,.03,1.86,.6)
     audit.push({kind:'leaf',id:'stall B',x:l0+.035,z:front-.32,w:.03,d:.6,floor:0,collider:true})
    }
    item(`toilet ${k?'A':'B'}`,cx,z0+.4,.42,.62,{kind:'fixture',collider:false})
   }
   // Vanity: two inset basins on a stone top at 0.85.
   const vx=x0+.275
   B(stone,vx,.83,16.7,.55,.04,1.6,.01)
   B(laminate,vx,.71,16.7,.55,.2,1.6)
   for(const bz of [16.3,17.1]){
    B(poly,vx+.02,.86,bz,.4,.025,.46,.01)
    B(tone(0x6f7b7c,.2),vx+.02,.866,bz,.32,.016,.38,.006)
    rod(steel,[vx+.02,.874,bz],[vx+.02,.878,bz],.022,.022,10)
    rod(steel,[x0+.07,.85,bz],[x0+.07,1.06,bz],.014,.014,8)
    rod(steel,[x0+.07,1.05,bz],[x0+.2,1.03,bz],.01,.01,8)
    B(steel,x0+.07,.98,bz+.03,.02,.02,.06)
   }
   item('vanity',vx,16.7,.55,1.6,{kind:'fixture',mounted:true,y:.61})
   // The mirror reflects: one 512x512 planar reflector over both sinks.
   const mirror=new Reflector(new T.PlaneGeometry(1.5,.9),{textureWidth:512,textureHeight:512,clipBias:.003,color:0xc5cccc})
   mirror.position.set(x0+.03,1.5,16.7);mirror.rotation.y=PI/2;mirror.userData.mirror=true
   // A reflector re-renders the scene whenever it is in the view frustum,
   // walls or not. Only refresh it from inside the WC; elsewhere it keeps
   // its last image behind closed walls and costs one quad.
   const reflect=mirror.onBeforeRender
   mirror.onBeforeRender=(r,sc,c,...rest)=>{
    const p=c.position
    if(p.x>x0&&p.x<x1&&p.z>z0&&p.z<z1&&p.y<CEIL)reflect.call(mirror,r,sc,c,...rest)
   }
   room.add(mirror)
   B(steel,x0+.02,1.5,16.7-.765,.03,.96,.03);B(steel,x0+.02,1.5,16.7+.765,.03,.96,.03)
   B(steel,x0+.02,1.965,16.7,.03,.03,1.56);B(steel,x0+.02,1.035,16.7,.03,.03,1.56)
   audit.push({kind:'mirror',x:x0+.03,y:1.5,z:16.7,w:1.5,h:.9,reflector:512,mounted:true})
   B(poly,x0+.06,1.25,18.3,.12,.36,.28,.02);B(dark,x0+.121,1.15,18.3,.002,.04,.18)
   rod(dark,[x0+.2,0,18.9],[x0+.2,.6,18.9],.15,.17,14)
   item('waste bin',x0+.2,18.9,.34,.34,{collider:true})
   audit.push({kind:'prop',name:'paper dispenser',x:x0+.06,z:18.3,mounted:true})
  }

  // ---- 4.7 Break room.
  {
   const z0=15.47,cz=z0+.3
   B(laminate,14.76,.44,cz,2.38,.84,.58)
   B(stone,14.76,.88,cz,2.42,.04,.62,.01)
   for(let k=0;k<4;k++)B(dark,13.87+k*.6,.44,cz+.291,.004,.78,.004)
   for(let k=0;k<4;k++)B(steel,13.87+k*.6+.24,.75,cz+.3,.12,.015,.02)
   fixture(room,'plastic_thermos',14.0,.9,cz,.14,0)
   B(poly,15.45,1.05,cz-.02,.5,.3,.35,.015)
   B(display,15.4,1.05,cz+.152,.34,.22,.004)
   B(dark,15.65,1.05,cz+.155,.06,.22,.004)
   for(const [mx,mc] of [[14.35,0xe9e4da],[14.5,0x2f6d8f],[14.62,0xc8573a]]){
    rod(tone(mc,.6),[mx,.9,cz+.1],[mx,1.0,cz+.1],.04,.04,12)
   }
   item('break counter',14.76,cz,2.42,.62,{contents:['thermos','microwave','mug','mug','mug']})
   const fx=16.78-.325,fz=z0+.3
   B(poly,fx,.85,fz,.65,1.7,.6,.02)
   B(dark,fx,1.12,fz+.301,.6,.006,.004)
   rod(steel,[fx-.26,1.25,fz+.33],[fx-.26,1.6,fz+.33],.012,.012,8)
   rod(steel,[fx-.26,.6,fz+.33],[fx-.26,1.0,fz+.33],.012,.012,8)
   item('fridge',fx,fz,.65,.6)
   B(oak,15.2,.72,17.4,1.3,.04,.8,.01)
   for(const i of [-1,1])for(const j of [-1,1])B(dark,15.2+i*.58,.35,17.4+j*.34,.04,.7,.04)
   item('break table',15.2,17.4,1.3,.8)
   sideChair('break chair west',14.3,17.4,PI/2)
   sideChair('break chair east',16.1,17.4,-PI/2)
   sideChair('break chair north',15.2,16.6,0)
   const kx=13.57+.012
   B(oak,kx,1.55,17.6,.02,.6,.9)
   for(const [dz,dy,c] of [[-.25,.1,paper],[.05,.12,sticky],[.28,-.05,paper],[-.1,-.13,paper]])B(c,kx+.012,1.55+dy,17.6+dz,.003,.18,.15)
   audit.push({kind:'prop',name:'corkboard',x:kx,z:17.6,mounted:true})
  }

  // ---- 4.8 Treatment.
  {
   headwall(19.2)
   hospitalBed('treatment bed',19.2,rear+.125+.07+.035+1.1,0,{rails:false})
   const x0=16.92,cx=x0+.275,cz=12.5
   B(laminate,cx,.44,cz,.55,.84,1.7)
   B(stone,cx,.88,cz,.57,.04,1.72,.01)
   for(let k=0;k<3;k++)B(dark,cx+.276,.44,cz-.57+k*.57,.004,.78,.004)
   B(poly,cx+.02,.885,11.95,.34,.02,.38)
   rod(steel,[x0+.06,.9,11.95],[x0+.06,1.1,11.95],.012,.012,8)
   rod(steel,[x0+.06,1.09,11.95],[x0+.18,1.07,11.95],.009,.009,6)
   fixture(room,'medical_box',cx,.9,12.65,.45,PI/2)
   fixture(room,'medical_box',cx,.9,13.1,.35,PI/2+.2)
   item('supply counter',cx,cz,.57,1.72,{contents:['sink','faucet','medical box','medical box']})
   wallCabinet('treatment wall cabinet',x0+.175,12.5,PI/2,1.4,.7,.35,1.5,0,true)
   fixture(room,'medical_box',x0+.18,1.52,12.2,.4,PI/2)
   fixture(room,'medical_box',x0+.18,1.52,12.8,.4,PI/2)
   // Exam light on an articulated arm from the north wall.
   B(steel,19.9,2.2,rear+.16,.12,.16,.06)
   rod(steel,[19.9,2.2,rear+.18],[19.7,2.35,11.7],.02,.02,8)
   rod(steel,[19.7,2.35,11.7],[19.45,2.05,11.95],.018,.018,8)
   const lamp=rod(poly,[19.45,2.05,11.95],[19.45,1.93,11.95],.09,.14,18)
   B(lit,19.45,1.925,11.95,.15,.006,.15)
   audit.push({kind:'prop',name:'exam light',x:19.45,z:11.95,mounted:true})
   drip('treatment IV',18.42,11.9)
   rod(dark,[19.9,0,13.6],[19.9,.06,13.6],.22,.24,16)
   rod(steel,[19.9,.06,13.6],[19.9,.5,13.6],.025,.025,8)
   rod(cushion,[19.9,.5,13.6],[19.9,.58,13.6],.175,.175,18)
   item('stool',19.9,13.6,.44,.44)
   const ex=21.38
   B(dark,ex-.03,1.6,12.6,.04,.4,.66)
   B(display,ex-.052,1.6,12.6,.004,.36,.62)
   for(let j=0;j<3;j++)B(j?cool:hot,ex-.055,1.66-.07*j,12.5,.002,.012,.3-.05*j)
   audit.push({kind:'prop',name:'treatment monitor',x:ex-.03,z:12.6,mounted:true})
   wallSign('TREATMENT',18.2,2.45,15.48,0,1.6)
  }

  // ---- 4.9 Consult.
  {
   const top=.74
   B(oak,24.3,top-.02,13.2,1.6,.04,.8,.01)
   for(const ex of [23.52,25.08])B(oak,ex,.35,13.2,.04,.7,.76)
   B(oak,24.3,.45,12.83,1.52,.5,.02)
   B(poly,24.85,.33,13.2,.4,.66,.7)
   monitor(23.9,13.05,top,.35)
   keyboard(24.0,13.42,top,.25)
   fixture(room,'medical_box',24.7,top+.01,12.95,.4,.4)
   B(dark,24.95,top+.01,13.45,.12,.02,.12)
   rod(steel,[24.95,top+.02,13.45],[24.85,top+.38,13.35],.01,.01,6)
   rod(steel,[24.85,top+.38,13.35],[24.72,top+.36,13.3],.01,.01,6)
   rod(dark,[24.72,top+.37,13.3],[24.72,top+.31,13.3],.035,.05,12)
   item('consult desk',24.3,13.2,1.6,.8,{contents:['screen','keyboard','medical box','desk lamp']})
   taskChair('clinician chair',24.16,14.02,PI)
   sideChair('patient chair',24.3,12.35,0)
   const cx=25.98-.25
   B(poly,cx,.375,13.2,.5,.75,1.2,.015)
   for(let k=0;k<2;k++)B(dark,cx-.251,.375,12.9+k*.6,.004,.7,.004)
   fixture(room,'industrial_microscope',cx,.76,13.2,.2,-PI/2)
   item('credenza',cx,13.2,.5,1.2,{contents:['microscope']})
   fixture(room,'drawer_cabinet',22.6,.02,rear+.125+.22,.95,0)
   item('drawer cabinet',22.6,rear+.125+.22,.95,.42)
   {
    const cv=document.createElement('canvas');cv.width=256;cv.height=360
    const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
    put(new T.PlaneGeometry(.6,.85),new T.MeshBasicMaterial({map:tex}),25.965,1.75,14.4).rotation.y=-PI/2
    B(dark,25.975,1.75,14.4,.01,.89,.64)
    const chart={tex},c=cv.getContext('2d');c.fillStyle='#f4f0e4';c.fillRect(0,0,256,360)
    c.strokeStyle='#8a3b33';c.lineWidth=5
    c.beginPath();c.arc(128,58,30,0,PI*2);c.moveTo(128,88);c.lineTo(128,220);c.moveTo(70,120);c.lineTo(186,120);c.moveTo(128,220);c.lineTo(90,330);c.moveTo(128,220);c.lineTo(166,330);c.stroke()
    c.strokeStyle='#3a6f8f';c.lineWidth=3;for(let k=0;k<6;k++){c.beginPath();c.moveTo(104,130+k*14);c.lineTo(152,130+k*14);c.stroke()}
    c.fillStyle='#183639';c.font='700 22px system-ui';c.fillText('ANATOMY',72,352)
    chart.tex.needsUpdate=true
   }
   audit.push({kind:'prop',name:'anatomy chart',x:25.965,z:14.4,mounted:true})
   wallSign('02 / CONSULT',24.6,2.45,15.48,0,1.7)
  }

  // ---- 4.10 Pharmacy: hatch with a counter shelf and sliding panes.
  {
   rb(wall,27.3,.5,15.4,1.4,1.0,.14)
   audit.push({kind:'wall',name:'hatch sill',axis:'x',line:15.4,from:26.6,to:28.0,low:0,high:1.0,floor:0,collider:true,t:.14})
   B(stone,27.3,1.02,15.4,1.46,.04,.5,.01)
   rod(steel,[26.6,2.18,15.38],[28.0,2.18,15.38],.012,.012,6)
   B(pane,26.95,1.6,15.37,.72,1.12,.012);B(pane,27.85,1.6,15.42,.72,1.12,.012)
   for(const fx of [26.6,27.31,27.49,28.2])B(dark,Math.min(fx,27.99),1.6,fx<27.4?15.37:15.42,.02,1.12,.02)
   wallSign('PHARMACY',27.3,2.45,15.48,0,1.5)
   const nz=rear+.125
   for(const [sx,sz,yaw] of [[26.67,nz+.23,0],[29.645,12.3,-PI/2],[29.645,13.3,-PI/2]]){
    fixture(room,'steel_frame_shelves_01',sx,.02,sz,1.0,yaw)
    item('pharmacy shelving',sx,sz,yaw?.46:1.0,yaw?1.0:.46,{contents:['medical boxes']})
   }
   for(const [bx,bz,yaw] of [[26.67,nz+.23,0],[29.645,12.3,PI/2],[29.645,13.3,PI/2]])for(const y of [.55,1.05])fixture(room,'medical_box',bx,y,bz,.36,yaw+y)
   const cz=nz+.3
   B(laminate,28.35,.44,cz,2.0,.84,.58)
   B(stone,28.35,.88,cz,2.04,.04,.62,.01)
   for(let k=0;k<3;k++)B(dark,27.68+k*.66,.44,cz+.291,.004,.78,.004)
   B(poly,27.7,.95,cz,.22,.1,.18,.01);B(dark,27.7,1.01,cz+.06,.1,.02,.06)
   rod(fluid,[27.7,1.05,cz+.091],[27.7,1.05,cz+.095],.035,.035,12)
   const amber=tone(0xb06a1c,.25)
   for(let k=0;k<6;k++)rod(k<2?amber:poly,[28.2+k*.09,.9,cz+.05-(k%2)*.1],[28.2+k*.09,.98,cz+.05-(k%2)*.1],.025,.025,10)
   item('pharmacy counter',28.35,cz,2.04,.62,{contents:['scale',...Array(6).fill('pill bottle')]})
   fixture(room,'drawer_cabinet',26.12+.21,.02,13.0,.95,PI/2)
   item('pharmacy drawers',26.12+.21,13.0,.42,.95)
  }

  // Placed staff in medical dress (section 7; the receptionist, triage
  // nurse and clinician are airfield.mjs figures in the same scrubs).
  // The corpsman stands inside Recovery now that it has walls.
  function worker(id,cx,cz,yaw,opts={}){
   const o=member(room,id,cx,cz,yaw)
   Object.assign(o.userData,opts)
   staff.push(o)
   return o
  }
  worker('civ',20.6,16.95,0,{pose:'bench',dye:[3.2,3.2,3.1],skin:[.07,.055,.04],hair:[0.046,0.059,0.09],wear:['stethoscope']})
  worker('civ',22.2,16.95,0,{pose:'bench',dye:[.45,1.6,1.45],skin:[1.1,1.15,1.09],hair:[0.96,0.47,0.3],wear:['watch']})
  worker('sand',13.7,14.6,PI,{plain:true})
  worker('civ',20.5,14.2,-PI/2,{pose:'chart',dye:[.3,1.1,1.3],skin:[.6,.62,.4],hair:[0.19,0.18,0.18],wear:['glasses']})
  worker('civ',12.55,23.7,PI,{pose:'bench',skin:[1.07,1.08,1.15],hair:[2.1,2.5,2.2],wear:['watch']})
  worker('civ',28.2,12.6,PI,{pose:'chart',dye:[3.2,3.2,3.1],skin:[.85,.92,.7],hair:[0.046,0.059,0.09],wear:['glasses']})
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
  // Ward 2: four beds from the shared builder, heads to the walls, with
  // cabinets, curtains and two drips between them.
  const north=rear+.125,upbed=north+.07+.035+1.1
  for(const [i,bx] of [11.6,14.0,16.4].entries()){
   headwall(bx,FY)
   hospitalBed(`ward bed ${i+1}`,bx,upbed,0,{f:FY,back:i===1?PI/12:0})
  }
  hospitalBed('ward bed 4',W+.125+.03+1.1,14.2,PI/2,{f:FY})
  for(const cx of [12.8,15.2]){
   const cz=north+.225
   B(poly,cx,FY+.375,cz,.55,.75,.45,.015)
   B(dark,cx,FY+.5,cz+.226,.5,.006,.002)
   B(steel,cx,FY+.62,cz+.235,.12,.015,.02)
   item('ward cabinet',cx,cz,.55,.45,{floor:FY})
   track(cx,11.7,cx,14.3,FY);curtain(cx,11.7,cx,12.7,FY)
  }
  drip('ward IV 1',13.2,12.3,FY);drip('ward IV 2',15.6,12.3,FY)
  wallSign('RECOVERY WARD',14.0,FY+2.95,north+.01,0,2.7,.4)
  desk(16.8,18.9)
  fixture(room,'classic_laptop',16.8,FY+.79,18.9,.36,PI)
  phone(16.3,18.95,FY+.765,PI);penCup(17.3,18.8,FY+.765)
  fixture(room,'clipboard',17.25,FY+.775,19.05,.25,.3)
  item('ward desk',16.8,18.9,1.5,.7,{floor:FY,contents:['laptop','phone','pen cup','clipboard']})
  chair(16.8,18.2,Math.PI,FY,false)
  // Cardiology, Neurology and Radiology: walled rooms along the north
  // side, each with its own door from the gallery (D9).
  const up={f:FY,h:3.7}
  partition('Clinic gallery','x',15.4,18.68,E-.125,[[19.5,20.5,'D9 cardiology'],[23.95,24.95,'D9 neurology'],[27.5,28.5,'D9 radiology']],up)
  for(const [name,line] of [['Ward / cardiology',18.75],['Cardiology / neurology',22.55],['Neurology / radiology',26.15]])partition(name,'z',line,north,15.33,[],up)
  for(const [id,a,b,text,w] of [['D9 cardiology',19.5,20.5,'CARDIOLOGY',1.8],['D9 neurology',23.95,24.95,'NEUROLOGY',1.7],['D9 radiology',27.5,28.5,'RADIOLOGY',1.7]]){
   leaf(id,b-.03,15.33,0,-1,1.0,FY)
   wallSign(text,(a+b)/2,FY+2.45,15.48,0,w)
   audit.push({kind:'door',id,axis:'x',line:15.4,from:a,to:b,floor:FY})
  }
  function consultDesk(name,cx,extra){
   const cz=12.6,top=FY+.765
   desk(cx,cz)
   monitor(cx-.35,cz-.1,top,.2);keyboard(cx-.3,cz+.2,top,.1)
   penCup(cx+.6,cz-.2,top);extra?.(top)
   item(name,cx,cz,1.5,.7,{floor:FY,contents:['monitor','keyboard','pen cup',extra?'medical box':'file tray']})
   if(!extra)fileTray(cx+.3,cz-.1,top,0)
   taskChair(name+' chair',cx,13.35,PI,FY)
  }
  consultDesk('cardiology desk',20.3,top=>fixture(room,'medical_box',20.6,top,12.5,.4,.3))
  consultDesk('neurology desk',23.9)
  consultDesk('radiology desk',27.9)
  {
   // ECG cart against Cardiology's west wall: screen, recorder, leads.
   const cx=18.82+.24,cz=14.1,p=(m,dx,y,dz,a,b,c,r=0)=>part(m,cx,cz,PI/2,dx,FY+y,dz,a,b,c,r)
   for(const y of [.22,.86])p(poly,0,y,0,.55,.03,.44,.01)
   for(const i of [-1,1])for(const j of [-1,1]){p(steel,i*.25,.47,j*.19,.025,.8,.025);tube(dark,cx,cz,PI/2,[i*.25-.02,FY+.04,j*.19],[i*.25+.02,FY+.04,j*.19],.04,10)}
   p(poly,.1,.93,.04,.28,.1,.26,.015);p(paper,.1,.984,.08,.2,.004,.14)
   monitor(cx-.06,cz+.12,FY+.875,PI/2,.34)
   for(const k of [0,1,2])tube(dark,cx,cz,PI/2,[.2-k*.03,FY+.9,.17],[.24-k*.03,FY+.5,.23],.004,5)
   item('ECG cart',cx,cz,.48,.56,{floor:FY,contents:['screen','recorder','leads']})
  }
  {
   // Radiology lightbox on a backing panel, and the lead apron by the door.
   const z0=north,film=dark
   B(poly,27.9,FY+1.65,z0+.03,1.34,.66,.06,.015)
   B(lit,27.9,FY+1.65,z0+.063,1.2,.5,.008)
   for(const i of [-1,1]){
    B(film,27.9+i*.29,FY+1.65,z0+.069,.4,.42,.003)
    B(paper,27.9+i*.29,FY+1.65,z0+.072,.018,.32,.002)
    for(let k=0;k<5;k++)B(paper,27.9+i*.29,FY+1.76-k*.055,z0+.072,.24-k*.018,.01,.002)
   }
   item('lightbox',27.9,z0+.03,1.34,.06,{floor:FY,y:FY+1.32,mounted:true})
   rod(steel,[29.2,FY+1.72,15.33],[29.2,FY+1.72,15.24],.01,.01,6)
   B(laminate,29.2,FY+1.2,15.285,.5,.85,.05)
   for(const i of [-1,1])B(laminate,29.2+i*.13,FY+1.67,15.285,.11,.14,.05)
   item('lead apron',29.2,15.285,.5,.05,{floor:FY,y:FY+.78,mounted:true})
  }
  B(wall,27.5,FY+1.7,20.72,.14,3.4,2.14)
  B(wall,27.5,FY+1.7,23.88,.14,3.4,2.14)
  B(wall,28.7,FY+1.7,19.65,2.5,3.4,.14)
  B(dark,27.5,FY+1.05,22.3,.06,2.1,.95)
  mark('STAIRS / WARD 2',27.42,FY+2.5,22.3,1.7,.32,'#183639','#fbfaf3',-Math.PI/2)
  for(let k=0;k<8;k++)B(slabMat,29.25,FY+3.32-k*.415,20.2+k*.56,1.15,.16,.58)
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
  upstairs('civ',14.4,18.55,0,{pose:'chart',dye:[.45,1.6,1.45],skin:[.22,.19,.13],hair:[0.19,0.18,0.18],wear:['watch']})
  upstairs('civ',21.6,12.8,-Math.PI/2,{pose:'chart',dye:[3.2,3.2,3.1],skin:[.03,.025,.02],hair:[1.35,2.06,3.5],wear:['stethoscope']})
  upstairs('civ',26.5,22.6,Math.PI,{pose:'chart',skin:[.72,.7,.42],hair:[0.65,0.6,0.5],wear:['glasses']})
  shade.finish()
  // Thin pieces follow their material: where a finish already casts, all of
  // it does, so campus batches it into one draw instead of two.
  const casts=new Set(room.children.filter(o=>o.isMesh&&o.castShadow).map(o=>o.material))
  for(const o of room.children)if(o.isMesh&&casts.has(o.material))o.castShadow=true
  let shown=''
  let last=0
  return (t,cam)=>{
   const dt=last?Math.min(.1,(t-last)/1000):0;last=t
   if(cam)moveDoors(dt,[cam.position,...staff.map(o=>o.position)])
   if(!room.visible)return
   const state=recovery(s),lines=['MEDICAL STATUS']
   // recovery() lists patients by name.
   if(state.patients.length)state.patients.forEach((p,i)=>lines.push(`${['BED 1','BED 2'][i]}  ${String(p).toUpperCase()}  ${state.percent}%`))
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
     cc.fillText(p?String(p).toUpperCase():'VACANT',14,38)
     cc.fillStyle='#d7e8e2';cc.font='600 22px system-ui'
     cc.fillText(p?`RECOVERY ${state.percent}%`:'READY',14,76)
     cc.fillText(p?'REST · FLUIDS · OBSERVE':'',14,112,228)
     b.scr.tex.needsUpdate=true
     b.patient.userData.status=p?'patient':null
     b.patient.visible=!!p
    }
   }
   for(const o of staff)o.animate(t,.033,base)
   for(const {patient} of beds)if(patient.visible)patient.animate(t,.033,base)
  }
 }
 return {shell,interior,audit}
}
