// Run with node bake-pickup.mjs. Metres, nose +Z. Original crew-cab short bed.
import * as T from './dist/three.module.min.js'
import {RoundedBoxGeometry} from './dist/round.js'
import {writeFileSync} from 'node:fs'
const {PI,sin,cos}=Math,batches={}
function finish(name,rough,metal){
 return batches[name]={rough,metal,positions:[],normals:[],colors:[],ids:[]}
}
const enamel=finish('Marine blue',.29,.41),trim=finish('Polymer',.78,.02),
 glass=finish('Solar glass',.14,.38),alloy=finish('Satin aluminium',.39,.62),
 tire=finish('Rubber',.92,0)
const blue=[enamel,0x114687],lip=[enamel,0x1f60af],black=[trim,0x191e23],
 grey=[trim,0x333941],dark=[trim,0x090d11],rubber=[tire,0x202328],
 rim=[alloy,0xa9b0b6],brushed=[alloy,0x59626c],pane=[glass,0x253a50],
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
for(const z of [-1.7,1.7]){
 outline.lineTo(z-.448,.42);outline.absarc(z,.42,.448,PI,0,true)
}
for(const [z,y] of [[2.68,.42],[2.68,1.06],[2.53,1.17],[1.24,1.21],
 [-.94,1.21],[-.96,.72],[-2.68,.72]])outline.lineTo(z,y)
outline.closePath()
add(blue,new T.ExtrudeGeometry(outline,{depth:1.91,bevelThickness:.03,bevelSize:.025,bevelSegments:2,curveSegments:14}),.955,0,0,0,-PI/2)
box(black,0,.385,0,1.64,.19,2.45,.04)
box(blue,0,1.19,1.89,1.86,.117,1.48,.05,.044)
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
 box(blue,s*1.103,1.39,.957,.222,.093,.1,.034)
 box(rim,s*1.103,1.36,.841,.19,.111,.013,.006)
 for(const z of [-1,-.112,1.132])box(black,s*.986,.817,z,.006,.784,.012)
 for(const z of [-.743,.087]){
  box(black,s*.99,1.075,z,.02,.059,.204,.01)
  box(brushed,s*1.011,1.082,z,.046,.031,.172,.014)
 }
 box(black,s*.993,.393,0,.171,.075,2.46,.026)
 box(brushed,s*1.08,.398,0,.006,.018,2.357)
 box(lip,s*.987,.62,0,.019,.028,2.24,.008)
 box(blue,s*.902,.947,-1.86,.166,.505,1.68,.036)
 box(black,s*.901,1.202,-1.864,.173,.032,1.698,.012)
 box(black,s*.816,.965,-1.86,.018,.46,1.66)
 for(const z of [-1.7,1.7]){
  add(blue,new T.TorusGeometry(.438,.036,6,28,PI),s*.976,.42,z,0,PI/2)
  add(black,new T.TorusGeometry(.413,.015,5,28,PI),s*.98,.42,z,0,PI/2)
  const axle=(m,r,d,x,n=32)=>add(m,new T.CylinderGeometry(r,r,d,n),s*x,.378,z,0,0,PI/2)
  axle(black,.364,.24,.872)
  axle(brushed,.213,.248,.885)
  axle(black,.196,.016,1.012)
  for(const [radius,width,x,m] of [[.298,.082,.935,rubber],[.33,.006,1.01,black],[.219,.012,1.014,rim],[.18,.006,1.024,brushed]]){
   add(m,new T.TorusGeometry(radius,width,8,36),s*x,.378,z,0,PI/2)
  }
  for(let j=0;j<40;j++){
   const a=j*PI/20
   box(rubber,s*.88,.378+.369*cos(a),z+.369*sin(a),.197,.019,.046,0,a)
  }
  axle(rim,.083,.042,1.023)
  axle(brushed,.042,.046,1.026)
  for(let j=0;j<6;j++){
   const a=j*PI/3
   for(const k of [-1,1])box(rim,s*1.027,.378+.139*cos(a+k*.12),z+.139*sin(a+k*.12),.021,.15,.032,0,a+k*.237)
   add(brushed,new T.CylinderGeometry(.012,.012,.015,6),s*1.05,.378+.059*cos(a),z+.059*sin(a),0,0,PI/2)
  }
 }
}
// Bed liner, pressed ribs, recessed gate and step.
box(black,0,.75,-1.822,1.65,.042,1.64)
for(let i=-7;i<=7;i++)box(grey,.102*i,.773,-1.824,.045,.017,1.52)
box(black,0,.975,-1.02,1.64,.462,.04)
box(blue,0,.956,-2.651,1.626,.484,.115,.022)
box(black,0,1.204,-2.662,1.656,.025,.13)
box(black,0,1.105,-2.719,.293,.078,.041,.013)
box(lip,0,.789,-2.714,1.44,.028,.019,.008)
box(black,0,.449,-2.697,2,.174,.186,.042)
box(brushed,0,.421,-2.771,1.94,.091,.064,.027)
box(blue,0,.566,2.687,1.963,.257,.16,.055)
box(black,0,.415,2.698,1.926,.083,.133,.031)
box(black,0,.556,2.761,1.15,.142,.042,.021)
box(black,0,.918,2.711,1.959,.443,.098,.048)
for(let i=-3;i<=3;i++)box(i===1||i===-1?rim:grey,0,.913+i*.053,2.769,1.15,.019,.022)
box(rim,0,.915,2.787,.249,.111,.023,.01)
box(blue,0,.915,2.802,.217,.087,.017,.008)
for(const s of [-1,1]){
 box(brushed,s*.788,.917,2.759,.335,.267,.042,.018)
 for(let i of [-1,1]){
  box(white,s*.778,.917+i*.102,2.784,.27,.022,.021)
  add(rim,new T.CylinderGeometry(.069,.069,.025,16),s*(.774+i*.073),.917,2.785,PI/2)
  add(pane,new T.CylinderGeometry(.047,.047,.018,16),s*(.774+i*.073),.917,2.794,PI/2)
 }
 box(amber,s*.942,.919,2.789,.023,.239,.018)
 box(dark,s*.788,.55,2.759,.237,.111,.043,.018)
 box(white,s*.788,.55,2.782,.151,.035,.014)
 box(red,s*.913,.936,-2.674,.159,.466,.132,.027)
 box(white,s*.913,.858,-2.742,.125,.062,.01)
 box(red,s*.781,.421,-2.804,.195,.028,.012)
 const z=s*2.804
 box(rim,0,.526,z,.324,.163,.016,.007)
 // Stamped fleet number 040-217 on the plate, readable from both ends.
 ;[63,102,63,91,6,7].forEach((bits,i)=>{
  for(let j=0;j<7;j++)if(bits&(1<<j)){
   const u=[0,1,1,0,-1,-1,0][j],v=[2,1,-1,-2,-1,1,0][j]
   box(dark,s*((i-2.5)*.046+u*.014),.526+v*.019,z+s*.009,u?.007:.032,u?.039:.007,.005)
  }
 })
}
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
