// Full-width pressed rubber sections. Reuse the chip sheet, rotating the
// sample origin on each section without moving the distance markings.
export function track(T,put,cx=57,cz=-4,sections=8){
 const c=document.createElement('canvas')
 c.width=c.height=1024
 const ctx=c.getContext('2d')
 let seed=45823
 const random=()=>((seed=seed*16807%2147483647)/2147483647)
 const im=ctx.createImageData(1024,1024)
 for(let i=0;i<im.data.length;i+=4){
  const v=43+random()*18
  im.data.set([v-8,v+4,v+13,255],i)
 }
 ctx.putImageData(im,0,0)
 for(const chip of ['#838c90','#23323b','#638290','#adc0bb']){
  ctx.fillStyle=chip
  for(let j=0;j<4700;j++){
   const a=random()*1024,b=random()*1024,r=.45+random()*(chip==='#adc0bb'?1:2)
   ctx.beginPath();ctx.moveTo(a-r,b);ctx.lineTo(a+r*.6,b-r);ctx.lineTo(a+r,b+r*.75);ctx.lineTo(a,b+r*.5);ctx.fill()
  }
 }
 const map=new T.CanvasTexture(c)
 map.wrapS=map.wrapT=T.RepeatWrapping
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const m=new T.MeshStandardMaterial({map,color:0x9ba2a8,envMapIntensity:.18,roughness:.96,metalness:0,bumpMap:map,bumpScale:.00065,vertexColors:true})
 for(let i=0;i<sections;i++){
  const g=new T.PlaneGeometry(2.02,1.554,1,4)
  const {position:p,uv}=g.attributes
  const col=new T.BufferAttribute(new Float32Array(p.count*3),3)
  for(let k=0;k<p.count;k++){
   const row=k>>1,v=[.33,.68,1,.77,.33][row]
   p.setY(k,[.777,.773,0,-.773,-.777][row])
   p.setZ(k,row===0||row===4?-.003:0)
   uv.setXY(k,p.getX(k)/1.53+i*.31,p.getY(k)/1.53+i*.283)
   col.setXYZ(k,v,v,v)
  }
  g.computeVertexNormals();g.setAttribute('color',col)
  const o=put(g,m,cx,.048,cz-(sections-1)*1.555/2+i*1.555)
  o.rotation.x=-Math.PI/2;o.castShadow=false
 }
}
