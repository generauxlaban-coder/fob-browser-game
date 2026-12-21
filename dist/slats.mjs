import {roughMean} from './finishes.mjs'
// Exterior brise-soleil only. Cut two lengths from different parts of the
// shared oak sheet, with a recessed joint and a slightly sun-bleached nose.
export function fins(T,B,oak){
 const m=oak.clone()
 m.vertexColors=true
 m.normalScale.setScalar(.76)
 m.roughness=.66/roughMean
 return (x,y,z,w,h,d,angle)=>{
  let state=Math.round((x+40)*10000)
  const rand=()=>((state=Math.imul(state,16807)>>>0)/4294967296)
  state=Math.imul(state^(state>>>8),0x45d9f3b) // Scramble regularly spaced coordinates.
  const joint=h*(.22+.56*rand()),tone=.68+.54*rand()
  for(const [low,high] of [[0,joint-.002],[joint+.002,h]]){
   const length=high-low,offset=rand(),start=rand(),flip=rand()<.5?-1:1,value=tone*(.91+.17*rand())
   const o=B(m,x,y-h/2+low+length/2,z,w,length,d,.003)
   o.rotation.y=angle
   const g=o.geometry=o.geometry.clone(),{position:p,uv}=g.attributes
   const rgb=new T.BufferAttribute(new Float32Array(p.count*3),3)
   for(let i=0;i<p.count;i++){
    const a=p.getX(i),b=p.getY(i),c=p.getZ(i)
    uv.setXY(i,offset+flip*(a+c)/.58,start+b/2.74)
    const salt=Math.max(0,1-(low+b+length/2)/.4)
    const edge=c>d/2-.003?.07:0
    const v=value*(Math.abs(b)>length/2-.002?.62:1)
    rgb.setXYZ(i,v*(1-.21*salt)+edge,v*(.93-.12*salt)+edge,v*(.82+.11*salt)+edge)
   }
   g.setAttribute('color',rgb)
  }
 }
}
