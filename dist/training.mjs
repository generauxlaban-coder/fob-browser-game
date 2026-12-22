import {trainingProps} from './training5.mjs'
import {member} from './crew.mjs'
import {armoryProps} from './armory5.mjs'
import {names} from './roster.mjs'
import {fixture} from './fixtures.mjs'
import {nudge} from './placement.mjs'

export const stations=[
 ['TREADMILL',54.6,.55,'Endurance',20],
 ['CYCLE',60.3,1.61,'Intervals',15],
 ['WEIGHTS',53.47,-4.25,'Free weights',25],
 ['CABLES',54.11,-7.64,'Cable circuit',20],
 ['RACK',60.39,-6.27,'Strength',30],
 ['BAG',61.36,-2.24,'Heavy bag',10]
]
export function lockerPosition(i){return [41+(i<6?-1:1)*5.28,-31.3+i%6*1.76]}
export function trainingWing(api){
 const {T,x,z,w,d,name,id,rear,face,B,rb,mat,steel,blue,dark,white,hot,cool,yellow,mark,barrier,rod,put,green,bench,red}=api
 const gym=name==='Gym',issue=name==='Armory',lock=name==='Lockers',h=gym?5.1:lock?4.4:3.69
 const panel=mat('smooth_concrete_floor',0xf4f3ed)
 panel.color.multiplyScalar(1.78)
 // Exterior plinth course (FOB exteriors pass): darker cast band at
 // the foot of the rear and side walls, as on the other buildings.
 // The face keeps its sill band under the glass.
 const plinth=mat('smooth_concrete_floor',0x8e8a7d,.85)
 const glass=new T.MeshStandardMaterial({transparent:true,opacity:.28,color:0x7799ab,depthWrite:false,metalness:.5,roughness:.12})
 const pane=(...args)=>{B(glass,...args).castShadow=false}
 const oak=mat('oak_veneer_01',0xebc39a)
 function shell(){
  rb(panel,x,h/2,rear,w,h,.29)
  B(plinth,x,.21,rear,w+.12,.42,.36)
  for(const j of [-1,1]){
   const a=x+j*w/2,b=x+j*(w/4+.65),span=w/2-1.3
   const sill=gym?.48:issue?2.16:1.46
   rb(panel,b,sill/2,face,span,sill,.32)
   B(dark,b,sill,face,span,.075,.4)
   pane(b,(sill+2.82)/2,face,span,2.82-sill,.023)
   for(let i=0;i<=4;i++)B(steel,x+j*(1.3+i*span/4),(sill+2.82)/2,face,.066,2.82-sill,.14)
   B(blue,b,3.25,face,span,.9,.31)
   B(panel,a-j*.32,1.85,face,.63,3.7,.45)
   B(dark,x+j*1.28,1.84,face,.17,3.67,.47)
   B(steel,a-j*.22,1.84,rear-.22,.13,3.67,.12)
   if(issue&&j===1){
    // East wall carries the range door: two solid segments, a header,
    // dark frame posts and the opened leaf flat on the inner wall.
    // The plinth follows the same two segments so the door span
    // stays clear at grade.
    B(plinth,a,.21,-29.3,.36,.42,13.4)
    B(plinth,a,.21,-20.7,.36,.42,1.4)
    rb(panel,a,1.85,-29.3,.27,3.7,13.4)
    rb(panel,a,1.85,-20.7,.27,3.7,1.4)
    B(panel,a,2.98,-22,.27,1.44,1.2)
    B(dark,a,1.13,-22.62,.34,2.26,.14)
    B(dark,a,1.13,-21.38,.34,2.26,.14)
    B(dark,32.8,1.12,-23.35,.05,2.24,1.1)
    B(steel,a,.03,-22,.44,.06,1.34)
   }else{
    B(plinth,a,.21,z,.36,.42,d+.12)
    rb(panel,a,1.85,z,.27,3.7,d)
   }
   if(gym){
    pane(a,4.35,z,.024,1.3,d)
    for(let i=0;i<=7;i++)B(steel,a,4.35,rear+i*2,.12,1.37,.076)
    B(blue,a,4.99,z,.31,.25,d)
   }else{
    for(let i=0;i<4;i++)B(dark,a,1.85,rear+1.5+3*i,.285,3.7,.016)
    B(steel,b,2.46,rear-.25,2.42,1.13,.31)
    for(let i=0;i<10;i++)B(dark,b,2.03+.1*i,rear-.42,2.23,.044,.051)
   }
   if(lock){
    pane(a,4.02,z,.024,.6,d)
    for(let i=0;i<=7;i++)B(steel,a,4.02,rear+1+i*(d-2)/7,.12,.66,.076)
    B(blue,a,4.29,z,.31,.25,d)
   }
  }
  B(blue,x,3.25,face,2.6,.9,.31)
  B(panel,x,h+.12,z,w+.75,.25,d+.77)
  B(dark,x,h+.29,z,w+.82,.11,d+.79)
  if(gym){
   pane(x,4.35,face,w,1.3,.025)
   for(let i=-4;i<=4;i++)B(dark,x+1.46*i,4.35,face,.078,1.39,.18)
   for(let i=0;i<4;i++)B(steel,x,3.81+i*.33,face+.22,w,.065,.38).rotation.x=-.21
  }
  if(lock){
   pane(x,4.02,face,w,.6,.025)
   for(let i=-4;i<=4;i++)B(dark,x+1.46*i,4.02,face,.078,.68,.18)
  }
  const len=gym?8.8:5.46
  B(dark,x,2.83,face+.81,len,.15,1.83)
  B(hot,x,2.743,face+1.19,2.64,.05,.083)
  B(blue,x,3.27,face+1.66,len,.83,.17)
  mark(id+'    /    '+(gym?'HUMAN PERFORMANCE':issue?'ARMORY':'TEAM LOCKERS'),x,3.28,face+1.76,len*.77,.34)
  for(const j of [-1,1]){
   const u=x+j*(len/2-.33)
   rod(steel,[u,2.91,face+1.42],[u,3.6,face+.19],.032)
   B(steel,x+j*2.46,h+.68,rear+1.82,2.24,.68,1.66)
   for(let k=0;k<7;k++)B(dark,x+j*2.46,h+.41+.09*k,rear+2.66,2,.043,.066)
  }
 }
 function interior(room){
  B(mat(gym?'rubber_tiles':'smooth_concrete_floor',gym?0x7d7d7d:0xcdd2d6),x,.02,z,w,.04,d)
  for(let i=0;i<5;i++){
   const v=rear+1.1+i*(d-2.2)/4
   B(dark,x,h-.15,v,w,.3,.14)
   for(const j of [-1,1]){
    B(steel,x+j*w*.23,h-.33,v,2.84,.13,.32)
    B(cool,x+j*w*.23,h-.411,v,2.67,.046,.24)
    if(gym)rod(steel,[x+j*(w/2-.16),3.25,v],[x+j*4,h-.23,v],.065)
   }
  }
  if(gym){
   trainingProps(api)
   mark('STRENGTH     /     CONDITIONING',x,3.44,rear+.16,6.71,.37)
   for(const j of [-1,1])B(blue,x+j*(w/2-.17),1.82,z,.09,3.62,d-.31)
   fixture(room,'plastic_thermos',58.29,.041,-3.12,.11)
   // Instructor at the WOD board and one operator working the plate
   // rack: PT kit (plain working dress), no operator gear in the gym.
   const coach=member(room,'sand',64.45,-4.6,Math.PI/2)
   Object.assign(coach.userData,{plain:true,pose:'chart'})
   const lifter=member(room,'sand',62.4,-11.45,Math.PI)
   Object.assign(lifter.userData,{plain:true})
   return
  }
  if(issue){
   armoryProps({...api,room,wood:oak})
   for(const j of [-1,1]){
    const a=x+j*4.97
    for(let i=0;i<4;i++){
     const v=rear+2.07+i*3.2
     rb(dark,a,.62,v,1.18,1.15,2.72)
     B(steel,a,1.23,v,1.28,.086,2.81)
     for(let k=0;k<4;k++){
      B(green,a,1.51,v-1.02+k*.68,.95,.46,.57)
      for(const n of [-1,1])B(dark,a,1.51,v-1.02+k*.68+n*.18,.97,.48,.048)
      B(white,a-j*.49,1.51,v-1.02+k*.68,.013,.104,.217)
     }
    }
   }
   fixture(room,'clipboard',x-1.57,1.03,rear+5.59,.25,-.14)
   B(steel,x+4.6,3.265,rear+2.73,.043,.536,.043)
   B(dark,x+4.6,3.518,rear+2.73,.177,.04,.177)
   fixture(room,'security_camera_01',x+4.6,2.84,rear+2.73,.136,-.63)
   return
  }
  // Door plates and bench positions match the kit selection triggers.
  const {base,batch,s}=api
  const doors=base.userData.lockers=[],templates=new Map()
  const canvas=mat('painted_plaster_wall',0x79816b),khaki=mat('painted_plaster_wall',0xac9467)
  const gray=mat('painted_plaster_wall',0x384453)
  // Expanded-metal cage fronts: one shared canvas lattice, team-room
  // style, so the twelve cages read as mesh instead of solid doors.
  const meshC=document.createElement('canvas');meshC.width=meshC.height=128
  const mc=meshC.getContext('2d')
  mc.fillStyle='#22292d';mc.fillRect(0,0,128,128)
  mc.strokeStyle='#8d99a0';mc.lineWidth=3
  for(let n=-8;n<16;n++){
   mc.beginPath();mc.moveTo(n*16,0);mc.lineTo(n*16+128,128);mc.stroke()
   mc.beginPath();mc.moveTo(n*16+128,0);mc.lineTo(n*16,128);mc.stroke()
  }
  const meshT=new T.CanvasTexture(meshC);meshT.wrapS=meshT.wrapT=T.RepeatWrapping;meshT.repeat.set(3,4);meshT.colorSpace=T.SRGBColorSpace
  const meshM=new T.MeshStandardMaterial({map:meshT,roughness:.62,metalness:.55})
  for(let i=0;i<12;i++){
   const [a,v]=lockerPosition(i),j=i<6?-1:1
   barrier(a,v,1.14,1.68)
   B(dark,a+j*.53,1.23,v,.06,2.38,1.68)
   for(const k of [-1,1])B(blue,a,1.23,v+k*.81,1.14,2.38,.06)
   for(const y of [.11,.47,1.91,2.36])B(steel,a,y,v,1.14,.057,1.56)
   B(blue,a-j*.56,2.15,v,.085,.46,1.58)
   mark(String(i+1).padStart(2,'0')+'  /  '+names[i].toUpperCase(),a-j*.61,2.14,v,1.14,.16,'#172632','#f0dfbb',-j*Math.PI/2)
   const gear=new T.Group()
   room.add(gear)
   const swatches=[gray,khaki,canvas],cloth=swatches[s.uniforms?.[i]??i%3].clone()
   // Folded kit, field bag, hanging vest and boots behind split doors.
   // Every cage is dressed differently: stack height, helmet, photo
   // cards, vest patch and name-board tape all vary per operator, and
   // all of it lives in the gear group so a loss empties the cage.
   const stack=2+i%3
   for(let k=0;k<stack;k++)gear.add(B(k===1?gray:cloth,a-j*.19,.55+k*.109,v-.37,.54,.109,.58,.022))
   if(i%3===0){const helm=put(new T.SphereGeometry(.145,12,8),dark,a-j*.19,.55+stack*.109+.08,v-.37);helm.scale.y=.78;gear.add(helm)}
   if(i%3===1)gear.add(rod(dark,[a-j*.22,.15,v+.5],[a-j*.22,.15,v-.02],.13))
   const patch=[yellow,red,white,hot][i%4]
   gear.add(B(patch,a-j*.27,1.44,v,.02,.09,.13,.05))
   gear.add(B(patch,a-j*.615,2.15+((i%3)-1)*.11,v+.3-((i*17)%5)*.15,.02,.07,.42,.06))
   for(let n=0;n<1+(i*7)%3;n++)gear.add(B(white,a-j*.47,1.18+((i*13+n*7)%5)*.13,v-.32+((i*29+n*11)%7)*.1,.012,.13,.1,(n-.5)*.14))
   gear.add(B(canvas,a-j*.16,.76,v+.34,.51,.51,.56,.061))
   for(const k of [-1,1]){
    gear.add(B(dark,a-j*.43,.74,v+.34+k*.17,.04,.48,.055))
    gear.add(B(dark,a-j*.21,.226,v+k*.15,.42,.16,.18,.04))
    gear.add(B(dark,a-j*.12,.342,v+k*.15,.21,.18,.17,.026))
   }
   gear.add(rod(steel,[a,1.81,v-.77],[a,1.81,v+.77],.022))
   gear.add(B(cloth,a-j*.14,1.37,v,.24,.53,.58,.042))
   for(const k of [-1,1])gear.add(B(cloth,a-j*.12,1.71,v+k*.195,.22,.23,.117,.03))
   for(let k=-1;k<=1;k++)gear.add(B(canvas,a-j*.31,1.26,v+k*.17,.12,.23,.152,.016))
   batch(gear)
   const leaves=[]
   for(const k of [-1,1]){
    const leaf=new T.Group()
    leaf.position.set(a-j*.588,0,v+k*.772)
    const key=j+','+k
    if(!templates.has(key)){
      leaf.add(B(blue,0,.45,-k*.382,.05,.66,.753))
      leaf.add(B(meshM,0,1.33,-k*.382,.03,1.04,.72))
      leaf.add(B(blue,0,1.9,-k*.382,.05,.08,.753))
      leaf.add(B(dark,-j*.055,1.02,-k*.68,.076,.264,.045,.01))
      for(const y of [.34,1.67])leaf.add(B(steel,-j*.033,y,0,.054,.11,.047))
      batch(leaf)
      const copies=leaf.children.map(part=>{
       const mesh=new T.InstancedMesh(part.geometry,part.material,6)
       mesh.userData.lockerFront=part.material===blue
       mesh.castShadow=part.castShadow
       mesh.receiveShadow=true
       mesh.frustumCulled=false
       room.add(mesh)
       part.updateMatrix()
       return {mesh,offset:part.matrix}
      })
      templates.set(key,copies)
      leaf.clear()
    }
    const transform=new T.Matrix4()
    function place(){
     leaf.updateMatrix()
     for(const {mesh,offset} of templates.get(key)){
      mesh.setMatrixAt(i%6,transform.multiplyMatrices(leaf.matrix,offset))
      mesh.instanceMatrix.needsUpdate=true
     }
    }
    place()
    leaves.push({leaf,sign:j*k,place})
   }
   gear.visible=false
   doors.push({leaves,gear,open:0,x:a-j*.56,z:v,swatches,cloth})
  }
  // Bathroom and shower annex across the rear (standing rule), behind
  // a partition with a west-end door gap. The duty roster whiteboard
  // and the kit preview live on the partition face.
  const tileM=mat('long_white_tiles',0xdfe9e6),wallM=mat('painted_plaster_wall',0xeceade)
  const mirror=new T.MeshStandardMaterial({color:0xcfe0e6,metalness:.9,roughness:.08})
  B(tileM,x,.033,-34.4,w-.4,.016,3.1)
  rb(wallM,35.72,1.5,-32.8,1.18,3,.14)
  rb(wallM,42.19,1.5,-32.8,9.36,3,.14)
  B(wallM,36.9,2.6,-32.8,1.2,.8,.14)
  B(dark,41,1.72,-32.7,3.54,1.39,.03)
  B(white,41,1.72,-32.66,3.4,1.25,.04)
  mark('DUTY ROSTER',41,2.28,-32.62,1.7,.19,'#f4f6f4','#223140')
  const roles=['LEAD','POINT','BREACHER','MEDIC','TECH','SUPPORT']
  for(let r=0;r<4;r++)mark(names[r*3].toUpperCase()+' - '+roles[r%6]+'    '+names[r*3+1].toUpperCase()+' - '+roles[(r+1)%6]+'    '+names[r*3+2].toUpperCase()+' - '+roles[(r+2)%6],41,1.98-r*.24,-32.62,3.2,.16,'#f4f6f4','#3a4652')
  mark('SHOWERS / WC',36.9,2.62,-32.62,1.5,.24)
  for(const sx of [36.55,38.15]){
   B(tileM,sx+.85,1.05,-34.9,.06,2.1,1.9)
   rod(steel,[sx,2.02,-35.82],[sx,2.02,-35.34],.02)
   B(steel,sx,1.96,-35.3,.17,.05,.17)
   B(dark,sx,.045,-34.9,.3,.012,.3)
  }
  B(tileM,37.35,.25,-33.6,1.7,.5,.5)
  for(const sx of [43.9,45.3]){
   B(white,sx,.84,-35.5,.56,.09,.46)
   B(white,sx,.42,-35.55,.34,.76,.3)
   rod(steel,[sx,1.02,-35.72],[sx,1.02,-35.6],.016)
   B(mirror,sx,1.62,-35.83,.62,.8,.03)
  }
  B(tileM,45.5,1.05,-34.9,.06,2.1,1.9)
  B(dark,46.18,1.05,-33.95,1.34,2.1,.05)
  B(white,46.2,.44,-35.35,.42,.5,.55)
  B(white,46.2,.78,-35.68,.42,.52,.15)
  B(white,46.2,.53,-35.3,.44,.06,.5)
  // Coffee point on the face wall and kit bags at working angles.
  bench(44.6,-21.2,1.6)
  fixture(room,'plastic_thermos',44.25,.49,-21.2,.096)
  B(white,44.85,.5,-21.08,.07,.06,.07)
  B(white,45,.5,-21.32,.07,.06,.07)
  const bagM=mat('painted_plaster_wall',0x4a5548)
  for(const [bx,bz,dx,dz] of [[37.4,-27.6,.78,.22],[44.2,-28.8,-.8,.18],[38.7,-24.1,.3,-.8],[43.6,-31.5,-.25,.8]]){
   room.add(rod(bagM,[bx,.19,bz],[bx+dx,.19,bz+dz],.185))
   B(dark,bx+dx/2,.38,bz+dz/2,.34,.04,.2)
  }
  for(const j of [-1,1]){
   const u=x+j*2.48
   for(const v of [z-1.6,z+3.4])bench(u,v,1.87)
   B(yellow,u,.042,z+.9,.048,.003,4.6)
  }
  fixture(room,'rubber_boots',38.3,.042,-23.4,.327,nudge(5000).yaw)
  fixture(room,'plastic_thermos',43.3,.49,-24.6,.096)
  mark('PERSONAL   EQUIPMENT',41,2.78,-32.62,4.6,.3)
  B(blue,44.7,.063,-31.8,1.6,.047,1.44)
  mark('KIT PREVIEW',44.7,2.5,-32.62,1.83,.2)
 }
 return {shell,interior}
}
