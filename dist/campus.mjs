import {traffic} from './traffic.mjs'
import {plates,radius} from './plates.mjs'
import {plaza} from './plaza.mjs'
import {honorsGarden} from './service.mjs'
import {motorPool} from './logistics.mjs'
import {trainingWing} from './training.mjs'
import {quarters} from './quarters.mjs'
import {medical} from './medical.mjs'
import {operations} from './operations.mjs'
import {galley} from './galley.mjs'
import {adminWing} from './admin.mjs'
// Room centres, spans and signs share the same coordinate system as navigation.
export const rooms=[
 ['Operations',-14.35,-4.4,16,12,'02'],
 ['Briefing',14.2,-3.9,15,11,'03'],
 ['Armory',27,-28,12,16,'06'],
 ['Lockers',41,-28,12,16,'07'],
 ['Barracks',42,-5,17,16,'08'],
 ['Gym',58.3,-5,14.4,16,'09'],
 ['Mess hall',40,18,18,14,'10'],
 ['Medical',20,18,20,14,'11'],
 ['Motor pool',-42,19,19,12,'12']
]
export function buildCampus({hq,s,T,base,cam,group,B,barrier,blocks,rod,decal,put,flare,prop,mat,glass,wood,oak,concrete,cement,soot,steel,dark,hot,cool,yellow,blue,white,red,clad,roof,canvas,brick,block,plaster,deck,batch,select}){
 const pi=Math.PI,posts=[],shell=group(0,0,0,base),always=group(0,0,0,base)
 // Soft radial falloff for the lamp ground pools below, the same
 // halo falloff station.mjs builds for its floodlight pools.
 const poolCv=document.createElement('canvas');poolCv.width=poolCv.height=128
 const poolCtx=poolCv.getContext('2d'),poolGrad=poolCtx.createRadialGradient(64,64,0,64,64,64)
 for(const [k,v] of [[0,1],[.053,.74],[.18,.32],[.43,.097],[1,0]])poolGrad.addColorStop(k,'rgba(255,255,255,'+v+')')
 poolCtx.fillStyle=poolGrad;poolCtx.fillRect(0,0,128,128)
 const poolTex=new T.CanvasTexture(poolCv)
 const rug=mat('painted_plaster_wall',0x545d5b),linen=mat('painted_plaster_wall',0xdad6ba),green=mat('@grey_plaster',0x556449),rust=mat('@green_metal_rust',0xc6bba6)
 const rb=(m,x,y,z,w,h,d)=>{barrier(x,z,w,d);return B(m,x,y,z,w,h,d)}
 function mark(text,x,y,z,width,height,bg='#19292c',fg='#f8d795',ang=0){
  return decal(text,x,y,z,width,height,fg,bg,ang)
 }
 function lamp(x,y,z,warm=true){
  B(dark,x,y,z,.87,.115,.25);B(warm?hot:cool,x,y-.052,z+.051,.73,.042,.19)
  flare(x,y-.09,z+.16,2.67,1.08,warm?0xffac61:0xa4d6ff,.5)
 }
 function table(x,z,w,d,m=wood,h=.79){
  rb(m,x,h,z,w,.075,d)
  for(let i of [-1,1])for(let j of [-1,1])B(dark,x+i*(w*.5-.103),h/2,z+j*(d*.5-.104),.061,h,.061)
 }
 function bench(x,z,w){table(x,z,w,.38,wood,.445)}
 function seat(x,z){
  const briefing=x>7&&x<18&&z<0
  barrier(x,z,.47,.48)
  B(blue,x,.462,z,.47,.091,.48,briefing?.031:0)
  B(blue,x,.753,z+.21,.46,.54,.058,briefing?.022:0).rotation.x=.1
  for(let i of [-1,1])for(let j of [-1,1])B(dark,x+i*.18,.208,z+j*.172,.04,.42,.04)
 }
 function screen(x,z,w=1.04,y=1.23){
  B(dark,x,y,z,w,w*.55,.067);B(glass,x,y,z+.036,w*.963,w*.505,.012)
  B(steel,x,y-w*.33,z,.069,.24,.066);B(steel,x,y-w*.4,z,.33,.032,.22)
  for(let j=0;j<4;j++)B(j?cool:hot,x-w*.16,y+w*(.14-.057*j),z+.047,w*(.27-.025*j),.009,.004)
 }
 const roomUpdates=[],interiors=[]
 let refreshBoard,refreshMeal
 for(const [name,x,z,w,d,id]of rooms){
  select(shell)
  const c=name==='Motor pool',cmd=name==='Briefing',face=z+d*.5,rear=z-d*.5,h=3.69
  const garage=c&&motorPool({T,s,B,rb,rod,mark,mat,steel,dark,blue,hot,cool,deck,clad,roof,yellow,white,put,barrier,prop})
  const wing=cmd&&adminWing({T,s,x,z,w,d,face,rear,name,id,B,put,barrier,mark,mat,steel,dark,blue,hot,cool,white,table,screen,seat,rb})
  const mess=name==='Mess hall'&&galley({batch,s,T,B,put,rod,barrier,rb,mark,mat,steel,dark,hot,blue,white,roof,soot})
  const quiet=name==='Barracks'&&quarters({T,s,x,z,w,d,name,face,rear,base,mat,rb,B,barrier,put,rod,mark,steel,dark,blue,white,hot,cool,linen,green,canvas,table,seat,screen})
  const med=name==='Medical'&&medical({T,s,x,z,w,d,face,rear,base,mat,rb,B,barrier,blocks,put,rod,mark,steel,dark,blue,white,hot,cool,linen,green,canvas,table,screen})
  const ops=name==='Operations'&&operations({T,s,x,z,w,d,face,rear,base,mat,rb,B,barrier,put,rod,mark,steel,dark,blue,white,hot,cool,linen,green,canvas,table,screen,seat})
  const training=['Armory','Lockers','Gym'].includes(name)&&trainingWing({base,s,batch,T,x,z,w,d,name,id,rear,face,B,rb,mat,steel,blue,dark,white,hot,cool,yellow,mark,barrier,rod,put,green,bench,red,glass,wood,group})
  if(training)training.shell()
  else if(med)med.shell()
  else if(ops)ops.shell()
  else if(quiet)quiet.shell()
  else if(mess)mess.shell()
  else if(wing)wing.shell()
  else if(garage)garage.shell()
  const room=group(0,0,0,base);interiors.push(room)
  select(room)
  if(!mess&&!training&&!garage&&!med&&!ops&&!quiet&&!wing){
  if(!quiet)B(rug,x,.016,z,w,.036,d)
  B(plaster,x,h-.084,z,w,.13,d)
  for(let side of [-1,1]){
   B(dark,x+side*(w*.5-.16),.153,z,.063,.24,d)
   B(dark,x+side*(w*.5-.16),h-.26,z,.065,.145,d)
   for(let k of [-.27,.02,.31]){
    B(steel,x+side*w*.231,h-.214,z+k*d,.38,.127,1.95)
    B(cool,x+side*w*.231,h-.285,z+k*d,.289,.033,1.81)
   }
  }
  }
  if(wing){
   const refresh=wing.interior(room)
   if(refresh)refreshBoard=refresh
  }else if(ops){
   const built=ops.interior(room)
   if(built?.refresh)refreshBoard=built.refresh
   if(built?.update)roomUpdates.push(built.update)
  }else if(mess){
   refreshMeal=mess.interior(room)
   for(let i of [-1,1])for(let j of [0,1,2]){
    let a=x+i*4.54,b=z-2.1+j*3.36
    table(a,b,4.65,1.013)
    for(let k=0;k<4;k++){
     let sx=a-1.5+k,sz=b+(k%2?.218:-.218)
     B(steel,sx,.844,sz,.368,.024,.249); B(linen,sx,.862,sz,.212,.024,.148)
     rod(white,[sx+.218,.843,sz],[sx+.218,.963,sz],.046,.052,10)
    }
   }
   rb(steel,x,.535,rear+2.62,13.3,1.06,1.15)
   for(let j=-2;j<=2;j++){
    let a=x+j*1.55;B(dark,a,1.074,rear+2.66,1.38,.056,.78)
    B(steel,a-.69,1.25,rear+2.94,.043,.41,.042)
    B(steel,a,1.108,rear+2.71,1.24,.059,.466)
    B(hot,a,1.451,rear+2.941,1.51,.046,.117)
   }
   for(let j of [-1,1]){
    let a=x+6.77*j
    rb(steel,a,1.211,rear+.83,1.44,2.33,1.014)
    barrier(a,rear+1.39,1.28,.148)
    for(let i of [-1,1]){
     B(dark,a+.303*i,1.36,rear+1.351,.572,1.642,.058)
     B(glass,a+.303*i,1.36,rear+1.39,.497,1.53,.036)
     B(steel,a+.096*i,1.292,rear+1.44,.042,.564,.055)
    }
    B(blue,a,.356,rear+1.362,1.334,.181,.067)
   }
  }else if(training){
   training.interior(room)
  }else if(quiet){
   roomUpdates.push(quiet.interior(room))
  }else if(med){
   // Shift 7 wired med.shell() but never this call, so the rebuilt
   // hospital rendered as an empty shell (owner: "Medical did not
   // change", Dec 21). Register the interior and its update like
   // every other dedicated module.
   roomUpdates.push(med.interior(room))
  }else if(garage){
   roomUpdates.push(garage.interior(room))
  }
  batch(room)
 }
 select(always)
 traffic(T,put)
 plaza({T,B,barrier,mat,put,rod,steel,dark,hot,wood,cement})
 // First grass treatment (correction 28): lawns on the memorial ground
 // and along the living quarters, kept off roads, aprons and the range.
 const lawn=mat('@gravelly_sand',0x6d7a44,.97,0)
 B(lawn,-13,.012,16.5,15,.024,11)
 B(lawn,50,.012,7,26,.024,5.5)
 // Planting variety on the lawns (plan s.7): grass tufts and shrubs
 // at working angles, kept a metre inside the panel edges and off
 // every path. New lawn panels between buildings wait for a device
 // pass: placing them blind risks covering a road, the failure the
 // owner flagged three times in the Dec 21 walk-around.
 // Second planting pass (FOB exteriors): the two panels read as
 // bare tinted slabs from any distance. More tufts and shrubs on
 // the same panels, same margins; still no new panels blind.
 for(const [lx,lz,s,a] of [[-19,12.3,.8,.4],[-7,20.8,.7,2.2],[-18.5,20.5,.9,1.1],[39,8.9,.75,.9],[46,5.2,.85,2.6],[53,9.1,.7,.2],[60,5.4,.9,1.7],[-13,14,.85,1.5],[-10,19,.75,.8],[-16,17.5,.8,2.9],[-8.5,13.2,.7,1.9],[41.5,6,.8,2.4],[49,8.6,.75,1.2],[56,6.2,.85,.5],[62,8.8,.7,2.0]])
  prop(base,'grass_medium_01',lx,0,lz,s,a)
 for(const [lx,lz,s,a] of [[-6.3,12.2,1.2,.5],[-19.8,16.8,1.35,2.8],[43,8.8,1.1,1.9],[57,8.9,1.25,.7],[61.5,5.1,1.05,2.4],[-13.5,21,1.15,1.3],[50.5,5.3,1.2,2.2]])
  prop(base,'shrub_03',lx,-.25,lz,s,a)
 // Staff parking, memorial garden, sheltered firing line and walkway.
 for(let i=0;i<3;i++){B(cement,25+3.5*i,.12,-7.51,2.36,.24,.29);B(yellow,25+3.5*i,.248,-7.51,2.36,.027,.29)}
 for(let x of [23.47,26.52])B(steel,x,.867,-8.1,.068,1.72,.072)
 B(blue,25,1.654,-8.1,3.39,.72,.17)
 mark('RESERVED    /    CO',25,1.67,-7.99,2.9,.31)
 roomUpdates.push(honorsGarden({T,s,B,rb,put,mat,steel,hot,dark,rod,mark,bench}))
 for(let j of [-1,1]){
  rb(block,55+j*7,1.98,-75,.36,3.97,108)
  for(let i=0;i<15;i++)B(soot,55+j*6.78,2.11,-126+i*7.4,.17,4.22,.29)
 }
 rb(soot,55,2.25,-129,14.5,4.5,.56)
 B(roof,55,3.45,-24.5,14.4,.244,7.5)
 B(blue,55,3.11,-20.75,8.22,.72,.18)
 mark('RANGE   /   100 M',55,3.14,-20.649,5.2,.42)
 // Covered link from the Armory east door to the range deck (rebuild
 // plan s.4): a roofed crossing over the door gap, then a walkway
 // along the training row face landing behind the firing line at the
 // deck's north-west corner, so issue to zero to shoot is one path.
 B(roof,34,3.52,-21.6,2.3,.14,3.4)
 rb(dark,33.25,1.72,-20.15,.18,3.45,.18)
 rb(dark,34.75,1.72,-20.15,.18,3.45,.18)
 B(cement,40.8,.025,-18.8,15.6,.05,2.2)
 B(roof,40.8,3.32,-18.8,15.6,.13,2.4)
 B(dark,40.8,3.32,-17.58,15.6,.34,.07)
 mark('ARMORY  >  RANGE',41,3.32,-17.53,4.2,.26)
 for(const px of [34.5,38.5,42.5,46.5,48.4])rb(dark,px,1.63,-17.85,.16,3.26,.16)
 B(cool,40.8,3.24,-18.8,15.2,.03,.18)
 B(cement,48.3,.025,-19.9,2.6,.05,2.6)
 for(const v of [-21.26,-27.82]){
  B(steel,55,3.24,v,14.21,.24,.16)
  for(const a of [48.37,61.63])rb(dark,a,1.63,v,.22,3.26,.22)
 }
 for(const a of [50.5,55,59.5]){
  B(steel,a,3.07,-24.41,.36,.11,3.8)
  B(cool,a,3,-24.41,.23,.04,3.53)
  B(dark,a,2.69,-27.26,1.13,.47,.13)
  mark(a===55?'02':a<55?'01':'03',a,2.69,-27.181,.49,.28)
 }
 for(const a of [52,58]){
  B(blue,a,1.11,-26,.17,2.18,2)
  B(yellow,a,2.21,-26,.19,.068,2.03)
 }
 const gravel=mat('@gravelly_sand',0xc5b9a7,.95)
 B(gravel,55,.011,-78.25,13.62,.023,100.9)
 B(deck,55,.013,-24.41,13.62,.028,7.05)
 B(yellow,55,.038,-24.27,13.23,.012,.085)
 for(const side of [-1,1]){
  for(const distance of [10,25,50,75,100]){
   const v=-25.6-distance,a=55+side*6.74
   B(white,a,.37,v,.12,.71,.11)
   B(yellow,a,.83,v,.14,.19,.13)
   mark(distance+' M',a-side*.092,1.24,v,1.51,.41,'#1c2830','#e9e7d8',-side*Math.PI/2)
  }
 }
 for(const a of [50.5,55,59.5]){
  B(dark,a,.033,-25.59,2.06,.019,2.21)
  for(const j of [-1,1])B(white,a+j*.91,.046,-25.59,.045,.009,2.04)
 }
 for(let i=0;i<9;i++)B(dark,55,.32+i*.49,-128.58,13.47,.42,.31).rotation.x=-.21
 // Covered catch gallery beyond the perimeter cut. Baffles continue
 // across the full run so the bare hillside isn't the backdrop.
 B(roof,55,4.16,-91,14.35,.26,76)
 for(let i=0;i<20;i++){
  B(steel,55,4.27,-31-i*4.9,14.42,.18,.28)
  B(dark,55,3.98,-31-i*4.9,13.98,.52,.14).rotation.x=.36
 }
 for(let x of [49,52,58,61])rb(steel,x,1.133,-26,.182,2.27,2)
 const bull=red.clone()
 bull.polygonOffset=true;bull.polygonOffsetFactor=-1;bull.polygonOffsetUnits=-3
 const rack=base.userData.plates=plates()
 for(const a of rack.targets){
  const x=49.8+a.i*2.6,z=a.z
  B(steel,x,.113,z,2.32,.19,.34)
  const carriage=group(x,0,z,base),pivot=group(0,.9,0,carriage)
  select(carriage)
  // The post runs up BEHIND the disc and overlaps it (correction 14):
  // the old post stopped level with the pivot and the face floated.
  B(steel,0,.68,-.095,.109,1.32,.1)
  B(dark,0,.227,0,.48,.105,.39)
  select(pivot)
  B(steel,0,.42,-.05,.17,.34,.06)
  const face=put(new T.CylinderGeometry(radius,radius,.056,32),white,0,a.y-.9,0)
  const center=put(new T.CylinderGeometry(.322,.322,.008,32),bull,0,a.y-.9,.032)
  center.rotation.x=face.rotation.x=pi/2
  posts.push({a,carriage,pivot})
  select(always)
 }
 // Static closer plates at 10 m and 25 m in each lane (correction 13),
 // built the same connected way: base, post behind the disc, overlap.
 for(const d of [10,25])for(const a of [50.5,55,59.5]){
  const z=-25.6-d
  rb(steel,a,.07,z,1.1,.14,.5)
  B(steel,a,.62,z-.1,.11,1.24,.1)
  const disc=put(new T.CylinderGeometry(.45,.45,.05,24),white,a,1.3,z)
  disc.rotation.x=pi/2
  const dot=put(new T.CylinderGeometry(.19,.19,.056,24),bull,a,1.3,z)
  dot.rotation.x=pi/2
 }
 for(let [x,z]of [[-7,9.5],[7,9.5],[-7,23],[7,23],[-28,31],[12,32],[30,6],[30,34.8],[48,34.8],[32,-17],[-23,-15],[17,-13]]){
  B(soot,x,.29,z,.411,.58,.41);rod(dark,[x,0,z],[x,4.1,z],.081,.054);B(dark,x,4,z,.87,.12,.27)
  lamp(x,3.94,z);barrier(x,z,.33,.33)
  // The lamp lit nothing below it: a soft warm pool now lands on
  // the ground under each post, the treatment the station yard
  // floodlights got in the correction 8 pass. Additive falloff
  // plane only; no new light, so nothing bleeds through walls.
  const pool=put(new T.PlaneGeometry(7.6,7.6),new T.MeshBasicMaterial({map:poolTex,color:0xffbe78,transparent:true,opacity:.12,blending:T.AdditiveBlending,depthWrite:false}),x,.028,z)
  pool.rotation.x=-pi/2
 }
 for(let [x,z,label,sub] of [[5.12,13.51,'HEADQUARTERS','← AIRFIELD     /     LIVING →'],[-19.8,12.8,'AIR OPERATIONS','← LIFT     /     CARGO ↑'],[29,8.32,'EAST CAMPUS','↑ TRAINING    /    MESS →'],[12,30.55,'MEDICAL','↑ CLINIC    /    MESS →']]){
  B(dark,x,1,z,.13,2,.12);B(blue,x,1.72,z,3.44,.889,.114)
  mark(label,x,1.88,z+.071,2.89,.281);mark(sub,x,1.52,z+.071,2.848,.174,'#162328','#e1eee7')
  barrier(x,z,.21,.19)
 }
 // South Gate sandbag walls, built bag by bag (correction 26): staggered
 // courses of individual sacks replace the melted one-piece fort shell.
 const sack=mat('@gravelly_sand',0x9c8b66,.98,0),sackGeo=new T.SphereGeometry(.5,9,6)
 let sackSeed=4211
 const sackRnd=()=>((sackSeed=sackSeed*16807%2147483647)/2147483647)
 for(const wx of [-6.48,6.48]){
  barrier(wx,44.1,2.9,.95)
  for(let row=0;row<7;row++){
   const along=row%2?.34:0
   for(let i=0;i<4;i++)for(let k=0;k<2;k++){
    const bag=put(sackGeo,sack,wx-1.02+along+i*.68,.085+row*.148,44.1-.19+k*.38)
    bag.scale.set(.64,.17,.36);bag.rotation.y=(sackRnd()-.5)*.24;bag.rotation.z=(sackRnd()-.5)*.07
   }
  }
  for(let i=0;i<4;i++){const bag=put(sackGeo,sack,wx-.77+i*.51,1.13,44.1);bag.scale.set(.36,.16,.6);bag.rotation.y=(sackRnd()-.5)*.2}
 }
 // Covered pedestrian arcade connecting the office and admin wings.
 const fascia=mat('smooth_concrete_floor',0xfffcf2,.76)
 fascia.color.multiplyScalar(1.8)
 const slat=hq.trim
 B(dark,0,3.755,3.18,36.75,.2,3.43)
 for(const s of [-1,1])B(fascia,s*10.835,3.86,4.919,15.07,.39,.18)
 B(hq.stone,0,3.86,4.919,6.6,.39,.18)
 B(dark,0,4.08,4.921,36.8,.055,.24)
 for(let j=-5;j<=5;j++)B(dark,j*3.25,3.86,5.014,.018,.39,.012)
 for(let j of [-17,-8,-3,3,8,17]){
  rb(Math.abs(j)===3?hq.stone:fascia,j,1.83,4.59,.31,3.66,.31)
  B(dark,j,.12,4.59,.33,.24,.33)
  B(steel,j,3.52,3.14,.21,.25,3.29)
 }
 for(let i=0;i<23;i++)B(slat,0,3.59,1.94+i*.13,5.74,.12,.077)
 B(hq.alloy,0,3.47,4.92,5.99,.91,.22)
 B(hot,0,3.012,4.98,5.93,.024,.04)
 // Folded edge trim, mounting hardware and a drip above the HQ lightbox.
 B(hq.alloy,0,3.956,4.989,6.12,.069,.262)
 B(steel,0,3.898,5.042,5.988,.019,.037)
 B(steel,0,3.053,5.042,5.988,.019,.037)
 for(const s of [-1,1]){
  B(steel,2.977*s,3.473,5.042,.022,.869,.038)
  for(const y of [3.121,3.816])rod(steel,[2.898*s,y,5.031],[2.898*s,y,5.056],.024)
  for(const y of [.33,1.84,3.22])B(hq.alloy,s*3,y,4.59,.317,.009,.317)
 }
 decal('01',-2.27,3.48,5.039,.69,.51,'#ffca72')
 B(steel,-1.62,3.47,5.04,.021,.58,.023)
 decal('C O M M A N D',.56,3.48,5.039,3.56,.35,'#fff9e9')
 for(const x of [-1.94,1.94])B(hot,x,3.514,3.12,.055,.033,2.49)
 for(let k of [-1,1])for(let j of [0,1,2]){
  let x=k*(4.72+j*4.881);B(hot,x,3.57,3.413,2.39,.067,.159)
 }
 batch(shell);batch(always)
 base.userData.range=()=>rack.reset()
 roomUpdates.push(t=>{
  rack.update(t)
  for(const {a,carriage,pivot} of posts){
   carriage.position.x=a.x
   pivot.rotation.x=a.angle
  }
 })
 // Stationary overhead fixtures, including the hangar and all range lanes.
 for(const [,x,z,w] of rooms){
  const wide=w>=16
  // Fixture-level containment (corrections 19, 20, 25, 27): these room
  // lights cast no shadows, so at the old 12-16 m radius they shone
  // straight through walls onto exterior trim and fascias. Radius now
  // ends near the room's own walls and decay is steeper; intensity is
  // raised to hold interior levels. Sun, exposure and Golden Hour are
  // untouched.
  const light=new T.PointLight(0xfff1dd,wide?64:33,wide?11.5:8.5,1.6)
  light.position.set(x,wide?3.45:2.72,z);base.add(light)
 }
 const bay=new T.PointLight(0xfff1dd,182,21,1.56)
 bay.position.set(-8.7,6.11,-30.12);base.add(bay)
 for(const x of [50.5,55,59.5]){
  const light=new T.PointLight(0xe4f1ff,15,6,1.15)
  light.position.set(x,2.91,-25.68);base.add(light)
 }
 const refreshAll=t=>{
  for(const refresh of roomUpdates)refresh(t,cam)
  refreshBoard?.();refreshMeal?.()
 }
 // Fixed geometry for the draw-call passes in station.mjs.
 return Object.assign(refreshAll,{outer:[shell,always],interiors})
}
