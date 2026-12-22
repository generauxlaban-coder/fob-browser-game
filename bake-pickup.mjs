// Run with node bake-pickup.mjs. Metres, nose +Z. Original crew-cab short bed.
import * as T from './dist/three.module.min.js'
import {RoundedBoxGeometry} from './dist/round.js'
import {writeFileSync} from 'node:fs'
const {PI,sin,cos}=Math,batches={}
function finish(name,rough,metal){
 return batches[name]={rough,metal,positions:[],normals:[],colors:[],ids:[]}
}
const enamel=finish('Marine blue',.255,.59),trim=finish('Polymer',.78,.02),
 glass=finish('Solar glass',.14,.38),alloy=finish('Satin aluminium',.188,.88),
 tire=finish('Rubber',.92,0)
const blue=[enamel,0x064359],lip=[enamel,0x13607a],black=[trim,0x191e23],
 grey=[trim,0x333941],dark=[trim,0x090d11],rubber=[tire,0x202328],
 rim=[alloy,0xdce1e6],brushed=[alloy,0x59626c],pane=[glass,0x132233],
 red=[glass,0xc61c27],white=[glass,0xe5eff7],amber=[glass,0xef8d17]
function add([b,hex],g,x=0,y=0,z=0,rx=0,ry=0,rz=0){
 g.rotateX(rx).rotateY(ry).rotateZ(rz).translate(x,y,z)
 const c=new T.Color(hex),start=b.positions.length/3
 const {position,normal}=g.attributes
 b.positions.push(...position.array);b.normals.push(...normal.array)
 for(let i=0;i<position.count;i++){
  // Deep tint at the belt line. Soft variation across the clear coat.
  const y=position.getY(i),x=position.getX(i)
  const gain=hex===pane[1]?.27+2.04*(y-1.2):
   b===enamel?.78+.22*y+.073*x:1
  b.colors.push(gain*c.r,gain*c.g,gain*c.b)
 }
 for(let i=0;i<(g.index?.count??position.count);i++)b.ids.push(start+(g.index?.getX(i)??i))
}
function box(m,x,y,z,w,h,d,r=0,...angles){
 add(m,r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d),x,y,z,...angles)
}
function strip(m,a,b,r=.013){
 const v=new T.Vector3(...a),w=new T.Vector3(...b),dir=w.clone().sub(v)
 const g=new T.CylinderGeometry(r,r,dir.length(),7)
 g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize()))
 add(m,g,...v.lerp(w,.5).toArray())
}
function quad(m,...points){
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(points.flat(),3))
 g.setIndex([0,1,2,0,2,3]);g.computeVertexNormals()
 add(m,g)
}
// Solid lower body with true circular wheel openings in both quarter panels.
const outline=new T.Shape()
outline.moveTo(-2.68,.42)
for(const z of [-1.75926,1.75926]){
 outline.lineTo(z-.448,.42);outline.absarc(z,.42,.448,PI,0,true)
}
for(const [z,y] of [[2.68,.42],[2.68,1.06],[2.53,1.17],[1.24,1.21],
 [-.94,1.21],[-.96,.72],[-2.68,.72]])outline.lineTo(z,y)
outline.closePath()
add(blue,new T.ExtrudeGeometry(outline,{depth:1.91,bevelThickness:.03,bevelSize:.025,bevelSegments:2,curveSegments:14}),.955,0,0,0,-PI/2)
box(black,0,.385,0,1.64,.19,2.45,.04)
box(blue,0,1.19,1.89,1.86,.117,1.48,.05,.044)
box(blue,0,1.262,1.86,1.04,.072,1.52,.032,.044)
box(blue,0,1.846,-.245,1.69,.104,1.46,.05)
box(black,0,1.803,-.25,1.59,.052,1.33)
quad(pane,[-.914,1.209,1.23],[.914,1.209,1.23],[.805,1.83,.469],[-.805,1.83,.469])
quad(pane,[.78,1.258,-1.013],[-.78,1.258,-1.013],[-.75,1.79,-.983],[.75,1.79,-.983])
box(red,0,1.842,-.98,.46,.044,.025,.01)
for(const s of [-1,1]){
 const A=[s*.93,1.21,1.22],B=[s*.805,1.832,.46],C=[s*.805,1.832,-.93],D=[s*.93,1.21,-1]
 for(const [v,w,r] of [[A,B,.047],[B,C,.042],[C,D,.087],[D,A,.032]])strip(blue,v,w,r)
 const pt=(y,z)=>[s*(.94-.201*(y-1.21)),y,z]
 const points=[pt(1.212,1.215),pt(1.828,.46),pt(1.828,-.94),pt(1.212,-1)]
 quad(pane,...(s<0?points:points.reverse()))
 box(black,s*.891,1.513,-.11,.064,.617,.124,.009,0,0,s*.198)
 strip(black,[s*.897,1.225,1.221],[s*.79,1.833,.491],.024)
 strip(black,[s*.015,1.25,1.205],[s*.79,1.249,1.205],.018)
 strip(black,[s*.133,1.277,1.183],[s*.636,1.293,1.169],.012)
 box(lip,s*.707,1.249,1.851,.074,.029,1.256,.014,.044)
 box(lip,s*.985,1.157,.821,.024,.018,3.536,.008)
 box(black,s*.986,1.079,1.514,.021,.081,.26,.009)
 box(rim,s*.997,1.079,1.503,.012,.028,.192)
 for(const z of [-.884,-.153,-.067,.95])strip(black,pt(1.214,z),pt(z>.5?1.392:1.812,z),.027)
 strip(black,pt(1.237,-.97),pt(1.237,1.193),.024)
 strip(black,pt(1.79,-.94),pt(1.79,.49),.023)
 strip(black,pt(1.79,.49),pt(1.233,1.182),.023)
 strip(brushed,[s*.07,1.26,1.186],[s*.78,1.26,1.186],.012)
 box(black,s*1.015,1.29,.896,.27,.058,.082,.023)
 box(black,s*1.103,1.36,.917,.224,.153,.154,.045)
 box(rim,s*1.103,1.385,.925,.226,.115,.165,.034)
 box(rim,s*1.103,1.36,.841,.19,.111,.013,.006)
 for(const z of [-1,-.112,1.132])box(black,s*.986,.817,z,.006,.784,.012)
 for(const z of [-.743,.087]){
  box(black,s*.99,1.075,z,.02,.059,.204,.01)
  box(rim,s*1.016,1.082,z,.052,.036,.19,.016)
 }
 box(black,s*.993,.393,0,.171,.075,2.46,.026)
 box(rim,s*.995,.62,.063,.024,.042,2.09,.008)
 // Chrome tube running board with a flat step plate and pads (photo 01);
 // the old .033 tube at the rocker line did not read at all.
 box(rim,s*1.05,.433,0,.11,.014,2.30,.006)
 for(const z of [-.65,.59])box(grey,s*1.05,.444,z,.11,.012,.62,.006)
 // Pressed shoulder and rocker relief terminate at the bed joint.
 box(blue,s*.983,1.119,.064,.026,.054,2.095,.012)
 box(lip,s*.984,.51,.064,.017,.027,2.095,.008)
 for(const z of [-.86,.15,.88])box(black,s*.92,.374,z,.27,.061,.073,.01)
 box(black,s*.698,.371,0,.146,.175,3.93,.018)
 if(s<0){
  add(black,new T.CylinderGeometry(.086,.086,.012,28),-.989,.98,-1.245,0,0,PI/2)
  add(blue,new T.CylinderGeometry(.079,.079,.013,28),-.991,.98,-1.245,0,0,PI/2)
 }
 box(blue,s*.902,.947,-1.86,.166,.505,1.68,.036)
 box(black,s*.901,1.202,-1.864,.173,.032,1.698,.012)
 box(black,s*.816,.965,-1.86,.018,.46,1.66)
 for(const z of [-1.75926,1.75926]){
  add(black,new T.CircleGeometry(.421,28,0,PI).rotateY(s*PI/2),s*.68,.42,z)
  add(blue,new T.TorusGeometry(.438,.036,6,28,PI),s*.976,.42,z,0,PI/2)
  add(black,new T.TorusGeometry(.413,.015,5,28,PI),s*.98,.42,z,0,PI/2)
 }
 strip(rim,[s*1.066,.386,-1.19],[s*1.066,.386,1.19],.040)
 // SILVERADO block lettering low on the front door (photos 01/02/03),
 // spelled in a 3x5 pixel font, S toward the nose on both sides.
 const FONT={S:[7,4,7,1,7],I:[7,2,2,2,7],L:[4,4,4,4,7],V:[5,5,5,5,2],E:[7,4,7,4,7],R:[6,5,6,5,5],A:[2,5,7,5,5],D:[6,5,5,5,6],O:[7,5,5,5,7]}
 ;[...'SILVERADO'].forEach((ch,li)=>FONT[ch].forEach((row,ri)=>{
  for(let ci=0;ci<3;ci++)if(row&(4>>ci)){
   const t=li*.074+ci*.018
   box(rim,s*.966,.885-ri*.021,s>0?.763-t:.117+t,.008,.019,.016,.002)
  }
 }))
 // Slanted Z71 on the rear of each bed side, inlaid red Z and silver numerals.
 const badge=(a,b,m)=>strip(m,[s*.99,1.116+a[1],-2.28+s*a[0]],[s*.99,1.116+b[1],-2.28+s*b[0]],.011)
 const ink=[trim,0xe9231c]
 for(const [m,pts] of [[ink,[[.16,.035],[.043,.035],[.168,-.043],[.04,-.043]]],
  [rim,[[.016,.035],[-.078,.035],[-.04,-.043]]],[rim,[[-.11,.035],[-.14,.035],[-.12,-.043]]]]){
  for(let j=1;j<pts.length;j++)badge(pts[j-1],pts[j],m)
 }
}
// Bed liner, pressed ribs, recessed gate and step.
box(black,0,.75,-1.822,1.65,.042,1.64)
for(let i=-7;i<=7;i++)box(grey,.102*i,.773,-1.824,.045,.017,1.52)
box(black,0,.975,-1.02,1.64,.462,.04)
box(blue,0,.956,-2.651,1.626,.484,.115,.022)
box(black,0,1.204,-2.662,1.656,.025,.13)
box(black,0,1.105,-2.719,.293,.078,.041,.013)
box(rim,0,.789,-2.714,1.44,.028,.019,.008)
box(black,0,.449,-2.697,2,.174,.186,.042)
box(brushed,0,.421,-2.771,1.94,.091,.064,.027)
box(blue,0,.598,2.768,1.97,.315,.088,.05)
box(black,0,.415,2.698,1.926,.083,.133,.031)
box(black,0,.452,2.730,1.15,.10,.05,.021)
box(black,0,.918,2.711,1.959,.443,.098,.048)
// 2016-18 LTZ fascia (reference photos 03/07): a 1.34 m grille between the
// lamps, black openings with two chrome bars each, split by a wide chrome
// centre bar carrying the bowtie, inside a body-colour surround. The old
// full-width vertical-slat grille read as a square-body C10.
for(const j of [-1,1]){
 box(dark,0,.913+.119*j,2.756,1.30,.196,.026)
 for(const h of [-.052,.052])box(rim,0,.913+.119*j+h,2.772,1.28,.030,.020,.006)
 for(let k=-4;k<=4;k++)box(grey,.144*k,.913+.119*j,2.766,.014,.170,.014)
 box(lip,j*.56,1.25,1.91,.112,.019,1.14,.008,.044)
}
for(const j of [-1,1])box(blue,0,.913+j*.250,2.744,1.44,.066,.055,.012)
for(const s of [-1,1])box(blue,s*.688,.913,2.744,.075,.566,.055,.012)
box(rim,0,.913,2.774,1.36,.088,.034,.009)
for(const [m,z,k] of [[rim,2.798,1],[ [alloy,0xf3ac31],2.808,.8]]){
 box(m,0,.914,z,.277*k,.047*k,.012)
 box(m,0,.914,z,.127*k,.106*k,.013,0,0,-.19)
}
// Small Z71 low in the grille on the driver side (photo 07): red Z,
// silver numerals, same 3x5 pixel font as the door lettering.
const INK=[trim,0xe9231c],BADGE={Z:[7,1,2,4,7],'7':[7,1,1,2,2],'1':[2,2,2,2,7]}
;[...'Z71'].forEach((ch,li)=>BADGE[ch].forEach((row,ri)=>{
 for(let ci=0;ci<3;ci++)if(row&(4>>ci))
  box(li?rim:INK,.44+li*.052+ci*.0135,.8225-ri*.0105,2.786,.0115,.0095,.006,.001)
}))
for(const s of [-1,1]){
 // One wide housing per side, projector lens with the LED daytime strip
 // along its lower edge and amber at the top-outer corner (photos 03/07).
 // The stacked pair it replaces read as sealed beams.
 box(brushed,s*.825,1.045,2.760,.30,.21,.040,.016,0,s*-.10)
 box(pane,s*.825,1.045,2.783,.268,.172,.012,.008,0,s*-.10)
 box(white,s*.825,.958,2.790,.268,.017,.008,0,0,s*-.10)
 box(amber,s*.952,1.098,2.742,.055,.062,.030,.010,0,s*-.35)
 box(dark,s*.80,.60,2.778,.15,.175,.048,.016)
 box(white,s*.80,.60,2.806,.062,.125,.012,.005)
 box(red,s*.913,.936,-2.674,.159,.466,.132,.027)
 for(const y of [.766,1.039,1.126])box(red,s*.913,y,-2.747,.128,.053,.012,.005)
 box(black,s*.867,.5,-2.741,.22,.091,.112,.02)
 box(white,s*.913,.858,-2.742,.125,.062,.01)
 box(red,s*.781,.421,-2.804,.195,.028,.012)
 const z=s<0?-2.804:2.806,py=s<0?.526:.60
 box(rim,0,py,z,.324,.163,.016,.007)
 // Stamped fleet number 040-217 on the plate, readable from both ends.
 ;[63,102,63,91,6,7].forEach((bits,i)=>{
  for(let j=0;j<7;j++)if(bits&(1<<j)){
   const u=[0,1,1,0,-1,-1,0][j],v=[2,1,-1,-2,-1,1,0][j]
   box(dark,s*((i-2.5)*.046+u*.014),py+v*.019,z+(s<0?-.009:.007),u?.007:.032,u?.039:.007,.005)
  }
 })
}
// 2018 Chevrolet US brochure p.44, crew short bed. Body lift and tire
// radius delta are separate. The rolling assemblies are in final metres.
const scaleZ=230*.0254/5.6395,halfTrack=1.05,halfBase=143.5*.0254/2
const radius=35*.0254/2,cy=radius-.008,rise=8.5*.0254+cy-.378
for(const b of Object.values(batches))for(let i=0;i<b.positions.length;i+=3){
 b.positions[i]*=1.03;b.positions[i+1]+=rise;b.positions[i+2]*=scaleZ
}
const forged=[alloy,0x24272b],edge=[alloy,0x4a4b4f]
for(const z of [-halfBase,halfBase]){
 strip(grey,[-1,cy,z],[1,cy,z],.063)
 add(grey,new T.SphereGeometry(.13,12,8),0,cy,z)
 for(const s of [-1,1]){
  strip(black,[s*.46,.68,z-.48],[s*(halfTrack-.097),cy,z],.043)
  strip(rim,[s*(halfTrack-.179),.51,z],[s*(halfTrack-.237),.95,z],.025)
  for(let j=0;j<6;j++)add(grey,new T.TorusGeometry(.072,.011,4,12),s*(halfTrack-.217),.61+j*.043,z,PI/2)
  const axle=(m,r,d,x,n=40)=>add(m,new T.CylinderGeometry(r,r,d,n),s*x,cy,z,0,0,PI/2)
  const ring=(m,r,w,x)=>add(m,new T.TorusGeometry(r,w,6,48),s*x,cy,z,0,PI/2)
  // Section through a squared shoulder, bead and recessed 26 x 14 barrel.
  // Face fittings are offset from the wheel centre so the whole assembly
  // moves with halfTrack; the reference wheels poke well out of the arches.
  const profile=[[.32,-.169],[.39,-.17145],[.423,-.152],[.429,-.121],[.429,.121],[.423,.152],[.39,.17145],[.32,.169],[.32,-.169]]
  add(rubber,new T.LatheGeometry(profile.map(([r,x])=>new T.Vector2(r,x)),48),s*halfTrack,cy,z,0,0,PI/2)
  for(let j=0;j<56;j++)for(const side of [-1,1]){
   const a=(j+side*.23)*PI/28
   add(rubber,new T.BoxGeometry(.125,.020,.040).rotateY(side*.24).rotateX(a),s*halfTrack+side*.079,cy+.434*cos(a),z+.434*sin(a))
  }
  ring(rubber,.397,.004,halfTrack+.170);ring(rubber,.356,.004,halfTrack+.170)
  axle(forged,.329,.136,halfTrack-.108);axle(brushed,.211,.019,halfTrack-.027)
  add(forged,new T.CylinderGeometry(.328,.328,.3556,48,1,true,0,2*PI).scale(1,-1,1),s*halfTrack,cy,z,0,0,PI/2)
  ring(edge,.33,.009,halfTrack+.178);ring(forged,.321,.006,halfTrack+.167)
  axle(forged,.1,.119,halfTrack+.018);axle(edge,.052,.019,halfTrack+.086)
  // 24 thin turbine spokes reaching nearly to the lip (photos 01/03/07);
  // the old 16 read as plain dark wheels at any distance.
  for(let i=0;i<24;i++){
   const a=i*PI/12
   const at=(x,r,da)=>[s*x,cy+r*cos(a+da),z+r*sin(a+da)]
   const tip=at(halfTrack+.101,.320,s*.185)
   strip(forged,at(halfTrack+.056,.084,0),tip,.0105)
   strip(edge,at(halfTrack+.063,.088,.035),at(halfTrack+.109,.324,s*.185+.023),.004)
   add(edge,new T.CylinderGeometry(.005,.005,.008,6),...at(halfTrack+.173,.324,0),0,0,PI/2)
  }
  for(let i=0;i<6;i++)add(brushed,new T.CylinderGeometry(.01,.01,.022,6),s*(halfTrack+.080),cy+.073*cos(i*PI/3),z+.073*sin(i*PI/3),0,0,PI/2)
 }
}
for(let i=1;i<tire.positions.length;i+=3)tire.positions[i]=Math.max(0,tire.positions[i])
// Pack a single self-contained glTF mesh, batched by finish. Vertex colours
// preserve detail without a separate texture upload or a second load path.
const chunks=[],bufferViews=[],accessors=[],primitives=[],materials=[]
let byteLength=0
function stream(values,type,componentType=5126,extra={}){
 const data=Buffer.from(values.buffer)
 bufferViews.push({buffer:0,byteOffset:byteLength,byteLength:data.length})
 accessors.push({bufferView:bufferViews.length-1,componentType,type,count:values.length/(type==='SCALAR'?1:3),...extra})
 const pad=Buffer.alloc((-data.length)&3)
 chunks.push(data,pad);byteLength+=data.length+pad.length
 return accessors.length-1
}
for(const [name,{rough,metal,positions,normals,colors,ids}] of Object.entries(batches)){
 if(![positions,normals,colors].every(values=>values.every(Number.isFinite)))throw Error('Invalid '+name)
 const bbox=new T.Box3().setFromArray(positions)
 materials.push({name,pbrMetallicRoughness:{metallicFactor:metal,roughnessFactor:rough}})
 const attributes={POSITION:stream(new Float32Array(positions),'VEC3',5126,{min:bbox.min.toArray(),max:bbox.max.toArray()}),
  NORMAL:stream(new Float32Array(normals),'VEC3'),COLOR_0:stream(new Float32Array(colors),'VEC3')}
 primitives.push({attributes,indices:stream(new Uint32Array(ids),'SCALAR',5125),material:materials.length-1})
 console.log(name,ids.length/3,'triangles')
}
const json=Buffer.from(JSON.stringify({asset:{version:'2.0'},scene:0,scenes:[{nodes:[0]}],nodes:[{mesh:0,name:'StaffBlue'}],meshes:[{primitives}],materials,accessors,bufferViews,buffers:[{byteLength}]}))
const size=(json.length+3)&~3
const header=(...a)=>Buffer.from(new Uint32Array(a).buffer)
writeFileSync('dist/field/pickup.glb',Buffer.concat([header(0x46546c67,2,28+size+byteLength,size,0x4e4f534a),json,Buffer.alloc(size-json.length,32),header(byteLength,0x004e4942),...chunks]))
