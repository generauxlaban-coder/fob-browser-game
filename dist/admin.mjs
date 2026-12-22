import {fins} from './slats.mjs'
import {fixture} from './fixtures.mjs'
import {board} from './dossier.mjs'
import {chart} from './charts.mjs'

export function adminWing({T,s,x,z,w,d,face,rear,name,id,B,put,barrier,mark,mat,steel,dark,blue,hot,cool,white,table,screen,seat,rb}){
 const ops=name==='Operations',side=ops?-1:1
 const stone=mat('smooth_concrete_floor',0xf5f3ef,.73)
 stone.color.multiplyScalar(1.75)
 // Exterior plinth course (FOB exteriors pass): darker cast band at
 // the foot of the side and rear walls, as on Operations/Barracks.
 // The face keeps its stone base segments.
 const plinth=mat('smooth_concrete_floor',0x8e8a7d,.85)
 const oak=mat('oak_veneer_01',0xeac596,.56)
 const slat=fins(T,B,oak)
 const pane=new T.MeshStandardMaterial({transparent:true,depthWrite:false,opacity:.27,color:0x77a6b7,roughness:.18,metalness:.45})
 const glaze=(...args)=>{B(pane,...args).castShadow=false}
 function shell(){
  rb(stone,x,2.3,rear,w,4.6,.26)
  B(plinth,x,.21,rear,w+.12,.42,.36)
  for(const j of [-1,1]){
   const mid=x+j*3.95
   B(plinth,x+j*w/2,.21,z,.36,.42,d+.12)
   rb(stone,x+j*w/2,2.3,z,.26,4.6,d)
   rb(stone,mid,.35,face,5.6,.7,.28)
   B(blue,mid,3.72,face,5.6,1.13,.24)
   B(stone,x+j*(w/2-.43),2.3,face,.86,4.6,.33)
   B(dark,x+j*1.27,2.3,face,.14,4.6,.4)
   glaze(mid,1.62,face,3.74,1.84,.016)
   B(dark,mid,.73,face,5.63,.08,.42)
   for(let k=0;k<4;k++)B(steel,mid+[-1.85,-.62,.62,1.85][k],1.62,face,.065,1.86,.15)
   for(let k=0;k<(ops?9:5);k++){
    const xx=x+j*(w/2-.96-.26*k)
    slat(xx,1.63,face+.21,.06,1.78,.28,j*.44)
   }
   for(let k=0;k<4;k++)B(dark,x+j*(1.5+k*1.22),2.29,rear-.136,.015,4.58,.02)
   B(steel,x+j*(w/2-.25),2.29,rear-.23,.09,4.58,.11)
   B(dark,x+j*(w/2-.19),4.86,z,.1,.25,d+.4)
  }
  B(blue,x,3.72,face,2.46,1.13,.24)
  B(hot,x,2.54,face+.16,2.4,.037,.065)
  mark(name.toUpperCase(),x,3.67,face+.136,3.19,.31,'#19292c','#ffefd4')
  mark(id,x+side*(w/2-.45),3.66,face+.182,.59,.44)
  B(stone,x,4.66,z,w+.34,.22,d+.3)
  B(dark,x,4.8,z,w+.36,.07,d+.31)
  // Raised acoustic plant screen above the lecture room, two air handlers above signals.
  for(const j of ops?[-1,1]:[0]){
   const u=x+j*2.19,v=rear+2.29,len=ops?2.47:6.4
   B(blue,u,5.29,v,len,.94,2.32)
   for(let k=0;k<8;k++)for(const sign of [-1,1])
    B(steel,u,4.94+k*.102,v+sign*1.19,len,.036,.105).rotation.x=sign*.36
   for(const sign of [-1,1])B(stone,u+sign*len*.5,5.32,v,.13,1.05,2.5)
  }
 }
 function interior(room){
  const texture=new T.CanvasTexture(chart())
  texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4
  const display=new T.MeshBasicMaterial({map:texture})
  if(ops){
   const refresh=board({T,put,B,dark,steel,hot,s})
   // Offset the plotting table to leave a clear approach to the evidence board.
   table(x-1.75,-4.32,2.95,1.84,dark,.92)
   put(new T.PlaneGeometry(2.78,1.67),display,x-1.75,.963,-4.32).rotation.x=-Math.PI/2
   for(const j of [-1,1])B(steel,x-1.75,.963,-4.32+j*.9,2.95,.033,.05)
   // Glazed communications suite with an open return facing the work floor.
   const u=x+3.02
   barrier(u,-7.7,.1,3.1)
   glaze(u,1.79,-7.7,.018,3.46,3.1)
   for(const v of [-9.18,-7.64,-6.14])B(dark,u,1.8,v,.085,3.59,.085)
   for(const y of [.13,1.21,2.53])B(steel,u,y,-7.67,.09,.061,3.09)
   rb(blue,u+1.34,1.82,-4.9,2.76,3.64,.15)
   mark('SIGNALS',u+1.35,2.28,-4.81,1.77,.23)
   for(let j=0;j<3;j++){
    const a=u+.54+j*.79
    rb(dark,a,1.19,-8.55,.74,2.35,.92)
    for(let k=0;k<14;k++){
     B(steel,a,.22+k*.142,-8.07,.65,.107,.05)
     B(dark,a-.05,.22+k*.142,-8.035,.42,.073,.03)
     B(k%5?cool:hot,a+.23,.22+k*.142,-8.03,.043,.027,.036)
    }
   }
   table(x+3.66,-2.73,3.2,1.02,oak)
   screen(x+3.05,-2.9,1.26);screen(x+4.38,-2.9,.91)
   seat(x+3.18,-1.88)
   for(let j=0;j<5;j++)B(white,x+4.58,.847+.006*j,-2.53,.3,.005,.24).rotation.y=.13*j
   table(x-4.4,-7.83,2.17,.86,oak);screen(x-4.46,-7.96)
   seat(x-4.37,-7.1)
   fixture(room,'plastic_thermos',x-2.97,.97,-3.6,.085)
   fixture(room,'clipboard',x-1,.97,-4.73,.24,.2)
   fixture(room,'stationery_supplies',x+2.32,.831,-2.68,.26)
   fixture(room,'drawer_cabinet',x-5.23,.036,-5.32,.67,Math.PI/2)
   barrier(x-5.23,-5.32,.74,.72)
   // Enclose the translation desk while keeping the evidence wall accessible.
   barrier(x-4.95,-6.39,1.5,.09)
   glaze(x-4.95,1.8,-6.39,1.5,3.53,.025)
   for(const a of [x-5.69,x-4.21])B(steel,a,1.8,-6.39,.055,3.53,.06)
   B(blue,x-4.95,1.56,-6.39,1.5,.36,.05)
   mark('LINGUIST',x-4.95,1.56,-6.355,1.15,.147)
   return refresh
  }
  // The rug the generic campus block used to lay lives here now that
  // the wing is excluded from that block (its 3.69 m ceiling and trim
  // would cut through the raised 4.6 m room).
  B(mat('painted_plaster_wall',0x545d5b),x,.016,z,w,.036,d)
  // Acoustic wall around the projection surface. Keep the aisle clear for twelve seats.
  for(const j of [-1,1])for(let k=0;k<15;k++)
   B(oak,x+j*(3.95+k*.21),2.2,rear+.21,.096,4.3,.13)
  B(dark,x,2,rear+.24,7.9,3.4,.19)
  for(const j of [-1,1]){
   B(steel,x,2+j*1.62,rear+.351,7.7,.036,.031)
   B(steel,x+j*3.87,2,rear+.351,.038,3.3,.031)
   B(dark,x+j*4.35,2.55,rear+.428,.264,.784,.279,.026)
   for(let i=0;i<10;i++)B(steel,x+j*4.35,2.27+.062*i,rear+.57,.195,.012,.01)
  }
  B(steel,x,.34,rear+.382,1.96,.036,.174)
  B(white,x-.44,.382,rear+.401,.159,.042,.025)
  put(new T.PlaneGeometry(7.6,3.1),display,x,2,rear+.343)
  // Angled side chart boards over the acoustic slats, turned toward
  // the seats, on a second chart texture so they differ from the main
  // display. The map table carries the main chart flat.
  const sideTexture=new T.CanvasTexture(chart())
  sideTexture.colorSpace=T.SRGBColorSpace;sideTexture.anisotropy=4
  const side=new T.MeshBasicMaterial({map:sideTexture})
  for(const j of [-1,1]){
   B(dark,x+j*5.9,2,rear+.5,2.1,2.5,.1).rotation.y=-j*.35
   put(new T.PlaneGeometry(1.94,2.34),side,x+j*5.88,2,rear+.56).rotation.y=-j*.35
  }
  rb(blue,x-3.89,.58,-7.18,.98,1.16,.76)
  B(oak,x-3.89,1.18,-7.18,1.09,.074,.86)
  fixture(room,'classic_laptop',x-3.87,1.22,-7.14,.369,Math.PI)
  table(x+1.35,-7.45,2.6,1.05,oak)
  put(new T.PlaneGeometry(2.42,.9),display,x+1.35,.833,-7.45).rotation.x=-Math.PI/2
  for(const j of [-1,1]){
   for(let k=0;k<3;k++){
    const a=x+j*3.1,b=-5.46+1.79*k
    table(a,b,3.32,.66,oak)
    for(const n of [-1,1]){
     const chair=a+n*.79
     seat(chair,b+.64)
     B(dark,chair,.759,b+.892,.212,.079,.014)
     B(steel,chair,.767,b+.901,.127,.023,.009)
     for(const j of [-1,1])B(dark,chair+j*.181,.555,b+.843,.026,.378,.027)
     B(blue,chair,.86,b-.086,.287,.003,.019)
     for(let q=0;q<4+k;q++)B(dark,chair-.05,.86,b-.039+q*.018,.165+.014*q,.003,.004)
     B(dark,a+n*.79,.84,b,.43,.022,.31)
     B(white,a+n*.79,.854,b,.37,.009,.27)
     B(steel,a+n*.79+.2,.865,b,.016,.016,.21)
    }
   }
   for(let k=0;k<8;k++)B(blue,x+j*(w/2-.35),2.2,rear+1+k*1.18,.12,3.4,1.07)
  }
  B(white,x,4.13,-2.6,.72,.23,.53)
  B(dark,x,4.44,-2.6,.1,.23,.1)
  B(cool,x,4.11,-2.88,.15,.1,.04)
  for(const j of [-1,1]){
   B(steel,x+j*3.45,4.52,z,.38,.06,6.5)
   B(cool,x+j*3.45,4.47,z,.29,.03,6.3)
  }
 }
 return {shell,interior}
}
