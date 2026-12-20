import * as T from './three.module.min.js'

// Ankle centres measured in the nine exported bind poses, not in the
// symmetric animation rig. Aircrew in particular has an asymmetric stance.
const lasts={
 aircrew:[-.221,.141,-.046],civ:[-.113,.122,-.055],
 generaux:[-.142,.14,-.063],guard:[-.086,.095,-.044],
 jump:[-.174,.175,.006],marshaller:[-.145,.145,-.056],
 pilot:[-.169,.17,-.032],raven:[-.163,.164,-.057],sand:[-.174,.17,-.052]
}
export function footwear(g,id,sides){
 const [left,right,heel]=lasts[id]
 const pos=g.attributes.position
 // Tuck the low-resolution feet into the new uppers. Keep the cuffs and
 // all existing leg weights, stance targets and bone transforms intact.
 for(let i=0;i<pos.count;i++){
  const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i)
  if(y>=.192)continue
  const u=T.MathUtils.smoothstep(y,.107,.192),center=x<0?left:right
  pos.setXYZ(i,center+(x-center)*(.37+.63*u),Math.max(y,.045),heel+(z-heel)*(.33+.67*u))
 }
 const leather=id==='generaux'?0x262628:id==='civ'?0x45372b:id==='sand'?0x66533d:0x303537
 const foxing=0x202223,welt=0x4c4c47,sole=0x17191b
 const points=[],indices=[],tones=[],joints=[],weights=[]
 function vertex(x,y,z,c,bone){
  points.push(x,y,z);tones.push(...new T.Color(c).toArray())
  joints.push(bone,0,0,0);weights.push(1,0,0,0)
 }
 for(const {dir,boot} of sides){
  const cx=dir<0?left:right,n=16
  // Cross sections run from the tread through the toe and instep to
  // the padded collar. Give the outsole a small amount of toe spring.
  let last=-1
  for(const [h,w,back,front,color] of [
   [.003,.065,-.089,.216,sole],[.013,.071,-.094,.223,sole],
   [.032,.071,-.094,.223,foxing],[.036,.071,-.094,.222,welt],
   [.041,.069,-.092,.219,welt],[.045,.068,-.091,.218,foxing],
   [.075,.067,-.089,.213,leather],[.098,.063,-.085,.192,leather],
   [.109,.061,-.082,.134,leather],[.149,.062,-.078,.092,leather],
   [.17,.067,-.078,.079,foxing],[.182,.069,-.078,.075,leather],
   [.19,.061,-.073,.07,foxing]
  ]){
   const start=points.length/3
   for(let i=0;i<n;i++){
    const a=2*Math.PI*i/n,t=Math.cos(a),u=Math.sin(a)
    const z=(front+back+(front-back)*t)/2
    const x=w*Math.sign(u)*Math.pow(Math.abs(u),.68)*(1+.064*t)
    vertex(cx+x+dir*Math.max(z,0)*.14,h+(h<.08?.012*Math.max(0,t)**5:0),heel+z,color,boot.idx)
    const j=(i+1)%n
    if(last>=0)indices.push(last+i,last+j,start+i,last+j,start+j,start+i)
    else if(i>0&&i<n-1)indices.push(start,start+i+1,start+i)
   }
   last=start
  }
  for(let i=1;i<n-1;i++)indices.push(last,last+i,last+i+1)
  for(let i=0;i<4;i++){
   const z=.132-i*.015,y=.113+i*.013
   const start=points.length/3
   for(const s of [-1,1])for(const j of [-1,1]){
    vertex(cx+dir*z*.14+s*.033,y+j*.003+s*(i%2?.004:-.004),heel+z+j*.003,0x868176,boot.idx)
   }
   indices.push(start,start+2,start+1,start+1,start+2,start+3)
  }
 }
 // Pack the new sections into the existing skinned draw per character.
 const extra=new T.BufferGeometry()
 extra.setAttribute('position',new T.Float32BufferAttribute(points,3))
 extra.setIndex(indices);extra.computeVertexNormals()
 const count=pos.count
 const additions={position:points,normal:extra.attributes.normal.array,skinIndex:joints,skinWeight:weights}
 for(const [name,a] of Object.entries(g.attributes)){
  const array=new a.array.constructor((count+points.length/3)*a.itemSize)
  array.set(a.array)
  if(additions[name])array.set(additions[name],a.array.length)
  g.setAttribute(name,new T.BufferAttribute(array,a.itemSize,a.normalized))
 }
 const dye=new Float32Array((count+points.length/3)*3)
 dye.set(tones,count*3)
 g.setAttribute('bootDye',new T.BufferAttribute(dye,3))
 g.setIndex([...g.index.array,...indices.map(i=>count+i)])
}
