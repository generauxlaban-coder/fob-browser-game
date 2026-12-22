import {fixture} from './fixtures.mjs'
import {mealAt,staffed} from './meals.mjs'
import {nudge} from './placement.mjs'

// Sloped glulam frames span the full dining floor. The ridge strip is glazed,
// without an opaque roof or ceiling behind it.
export function galley({batch,s,T,B,put,rod,barrier,rb,mark,mat,steel,dark,hot,blue,white,roof,soot}){
 const pale=mat('smooth_concrete_floor',0xf9f9f5)
 pale.color.multiplyScalar(1.73)
 // Exterior plinth course (FOB exteriors pass): the sides already
 // carry their .98 m base band; the rear wall ran bare to the
 // ground. Darker cast band along the rear, split around the
 // receiving bay so freight still reaches the shutter at grade.
 const plinth=mat('smooth_concrete_floor',0x8e8a7d,.85)
 const timber=mat('oak_veneer_01',0xffdbac,.59)
 const glazing=new T.MeshStandardMaterial({color:0x76abc6,metalness:.5,roughness:.12,transparent:true,opacity:.28,depthWrite:false})
 const pane=(...args)=>{const mesh=B(glazing,...args);mesh.castShadow=false;return mesh}
 const slope=.37,angle=Math.atan(slope),run=Math.hypot(1,slope)
 const height=x=>7.36-Math.abs(x-40)*slope
 function pitch(m,j,from,to,z,d,t,offset){
  const mid=40+j*(from+to)/2
  const o=m===glazing?pane(mid,height(mid)+offset,z,(to-from)*run,t,d):B(m,mid,height(mid)+offset,z,(to-from)*run,t,d)
  o.rotation.z=-j*angle
 }
 function shell(){
  for(const j of [-1,1]){
   const side=40+j*9
   rb(pale,side,.49,18,.29,.98,14)
   B(pale,side,3.7,18,.29,.58,14)
   B(steel,side,1,18,.41,.069,14)
   B(dark,side,3.42,18,.34,.09,14)
   B(pale,side,2.21,12.4,.29,2.48,2.8)
   for(let i=0;i<4;i++){
    const z=15.2+2.8*i
    pane(side,2.2,z,.018,2.4,2.8)
    B(steel,side,2.2,z,.095,2.4,.057)
   }
   B(steel,side,2.87,19.4,.11,.059,11.2)
   pitch(roof,j,1.65,9.57,18,15.36,.18,.1)
   pitch(timber,j,1.65,9.57,18,15.36,.07,-.02)
   pitch(glazing,j,0,1.65,18,14.24,.028,.12)
   for(const v of [10.62,25.38])pitch(dark,j,0,1.65,v,.53,.13,.09)
   for(const u of [0.84,1.65,9.54])B(steel,40+j*u,height(40+j*u)+.13,18,.092,.22,15.34)
   for(let i=0;i<=5;i++){
    const v=11+i*2.8
    B(timber,side-j*.15,2.03,v,.32,4.06,.21)
    B(steel,side-j*.15,.19,v,.36,.37,.25)
    pitch(timber,j,0,9.14,v,.21,.32,-.2)
    pitch(dark,j,0,1.7,v,.077,.12,.16)
    rod(steel,[side-j*.18,2.98,v],[side-j*1.9,4.4,v],.058)
    if(i<5)pitch(steel,j,0,1.65,v+1.4,.055,.085,.16)
   }
   for(const v of [11,25]){
    pitch(pale,j,0,9.55,v,.48,.34,-.08)
    // Cut a triangular clerestory to the actual rafter pitch.
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute([40,4,v,side,4,v,40,7.33,v],3))
    g.computeVertexNormals()
    const m=glazing.clone();m.side=T.DoubleSide
    put(g,m,0,0,0).castShadow=false
    for(let k=0;k<6;k++){
     const u=40+j*k*1.5,h=height(u)-4
     B(dark,u,4+h/2,v,.071,h,.14)
    }
   }
   const a=40+5.25*j
   rb(pale,a,.48,25,7.5,.96,.3)
   B(pale,a,3.71,25,7.5,.58,.31)
   pane(a,2.2,25,7.5,2.46,.018)
   for(let k=0;k<=5;k++)B(dark,40+(1.5+1.5*k)*j,2.18,25,.091,2.51,.16)
   B(pale,40+j*1.59,2,25,.24,4,.38)
   B(steel,side+j*.24,1.97,11.42,.11,3.94,.13)
   B(dark,side+j*.48,3.77,18,.24,.2,15.38)
  }
  B(dark,40,7.51,18,.26,.15,15.32)
  rb(pale,40,2,11,18,4,.28)
  B(plinth,32.05,.21,11,2.1,.42,.36)
  B(plinth,42.95,.21,11,12.1,.42,.36)
  B(blue,40,3.41,25,3,1.2,.3)
  B(steel,40,2.88,25.85,5.76,.15,2.23)
  B(hot,40,2.79,26.52,3.41,.028,.076)
  B(blue,40,3.37,26.91,5.78,.95,.13)
  mark('10   /   MESS HALL',40,3.36,26.99,4.41,.374)
  for(const j of [-1,1])rod(steel,[40+j*2.39,2.95,26.67],[40+j*2.39,3.89,25.08],.027)
  // Receiving bay and service utilities on the north elevation.
  B(dark,35,1.48,10.81,3.72,2.96,.13)
  for(let i=0;i<23;i++)B(steel,35,.07+i*.12,10.73,3.51,.104,.068)
  B(steel,35,3.13,10.24,4.49,.11,1.62)
  mark('RECEIVING',35,3.59,10.84,2.71,.27,'#162330','#ffdfae',Math.PI)
  for(const x of [32.81,37.19])rb(soot,x,.49,10,.19,.98,.19)
  for(const x of [43.5,46.1]){
   B(steel,x,2.76,10.65,2.27,1.21,.48)
   for(let i=0;i<10;i++)B(dark,x,2.25+i*.11,10.392,2.12,.064,.078)
  }
 }
 function interior(room){
  B(mat('large_floor_tiles_02',0xc9d0d1),40,.017,18,18,.034,14)
  B(mat('long_white_tiles',0xffffff),40,1.68,11.17,17.7,3.29,.048)
  for(const j of [-1,1])for(const z of [15.9,19.26,22.62]){
   const x=40+j*4.54
   for(const n of [-1,1]){
    rod(dark,[x+n*.88,3.22,z],[x+n*.88,height(x+n*.88)-.04,z],.013)
    const bz=z+n*.876
    rb(timber,x,.44,bz,4.39,.098,.42)
    for(const k of [-1,1])B(dark,x+k*1.63,.22,bz,.11,.42,.33)
   }
   B(dark,x,3.2,z,2.47,.126,.34)
   B(hot,x,3.129,z,2.29,.04,.24)
   B(blue,x,3.2,z,2.54,.13,.1)
  }
  // The coffee counter remains open between hot meals.
  rb(blue,32.15,.512,21.03,.84,.97,3.63)
  B(pale,32.15,1.02,21.03,.94,.073,3.7)
  for(const v of [20.11,20.77]){
   B(steel,32.08,1.13,v,.54,.13,.48)
   rod(steel,[32,1.19,v],[32,1.86,v],.192,.192,16)
   rod(dark,[32,1.86,v],[32,1.91,v],.208,.208,16)
   rod(dark,[32.17,1.44,v],[32.32,1.44,v],.029)
   rod(steel,[32.32,1.44,v],[32.32,1.38,v],.024)
   B(hot,32.195,1.16,v,.034,.026,.048)
  }
  for(let k=0;k<4;k++){
   const v=21.44+k*.184
   rod(white,[32.17,1.06,v],[32.17,1.36,v],.053,.064,12)
   for(let n=0;n<6;n++)rod(white,[32.17,1.21+.03*n,v],[32.17,1.22+.03*n,v],.071,.071,12)
  }
  mark('COFFEE',32.578,.67,21.01,1.47,.22,'#17242a','#fff0c5',Math.PI/2)
  // Cooking and wash-up stations, a stainless hood and tray return.
  rb(steel,40,.46,11.66,10.67,.84,.83)
  B(white,40,.909,11.66,10.75,.063,.9)
  for(const x of [36.36,37.31,42.69,43.64]){
   B(dark,x,.95,11.67,.85,.055,.72)
   for(const j of [-1,1])rod(steel,[x+j*.2,.978,11.68],[x+j*.2,.999,11.68],.15,.15,16)
  }
  fixture(room,'pot_enamel_01',37.1,1,11.68,.37)
  fixture(room,'pot_enamel_01',43.44,1,11.68,.31)
  fixture(room,'industrial_storage_cart',48.12,.039,12.9,.84,nudge(4000).yaw)
  barrier(48.12,12.9,.86,1.15)
  fixture(room,'korean_fire_extinguisher_01',31.5,.034,14.4,.24,nudge(4001).yaw)
  for(const x of [36.38,43.62]){
   B(steel,x,2.13,11.71,2.13,.33,1.06)
   for(let k=0;k<12;k++)B(dark,x-.935+k*.17,1.958,11.7,.069,.027,.74)
  }
  for(const x of [34.8,45.2]){
   B(steel,x,1.11,13.7,1.07,.06,.65)
   for(let i=0;i<7;i++)B(white,x,1.15+i*.027,13.69,.49,.024,.34)
  }
  fixture(room,'bananas',39.44,.95,11.7,.15)
  fixture(room,'food_apple_01',39.94,.95,11.7,.078)
  fixture(room,'plastic_thermos',44.54,.834,19.26,.103)
  const greens=mat('@grey_plaster',0x6e833c)
  const food=new T.Group()
  room.add(food)
  for(let i=-2;i<=2;i++){
   const x=40+i*1.55
   pane(x,1.308,13.953,1.51,.245,.023)
   const tray=put(new T.BoxGeometry(1.061,.023,.403),i%2?timber:greens,x,1.148,13.71)
   food.add(tray)
   const lid=put(new T.BoxGeometry(1.12,.035,.42),steel,x,1.162,13.71)
   lid.name='lid'
   food.add(lid)
   for(let j=0;j<3;j++)for(let n=0;n<4;n++){
    const piece=put(new T.SphereGeometry(.062,6,4),i===0?white:i%2?timber:greens,x-.35+n*.23,1.17,13.58+j*.13)
    piece.scale.set(1.19,.46,.76)
    food.add(piece)
   }
  }
  const lids=new T.Group()
  room.add(lids)
  for(const piece of [...food.children])if(piece.name==='lid')lids.add(piece)
  batch(food);batch(lids)
  const cv=document.createElement('canvas')
  cv.width=1024;cv.height=256
  const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
  B(dark,40,2.89,11.27,5.42,1.43,.13)
  put(new T.PlaneGeometry(5.26,1.315),new T.MeshBasicMaterial({map:tex}),40,2.89,11.343)
  const ctx=cv.getContext('2d')
  let last
  return ()=>{
   const meal=mealAt(s.sec)
   if(meal===last)return
   last=meal
   food.visible=staffed(s.sec);lids.visible=!food.visible
   ctx.fillStyle='#122129';ctx.fillRect(0,0,1024,256)
   ctx.fillStyle='#ffcb7d';ctx.font='bold 33px monospace'
   ctx.fillText('GALLEY   /   '+meal.hours,36,51)
   ctx.fillStyle='#f2f6ee';ctx.font='bold 80px Arial';ctx.fillText(meal.name.toUpperCase(),32,146)
   ctx.font='40px Arial';ctx.fillText(meal.food.toUpperCase(),36,218)
   tex.needsUpdate=true
  }
 }
 return {shell,interior}
}
