import {plazaGround} from './plaza-ground.mjs'
// One atlas, one draw. Decals stop at the boundary of each floor slab.
export function traffic(T,put){
 plazaGround(T,put)
 const c=document.createElement('canvas')
 c.width=c.height=1024
 const ctx=c.getContext('2d')
 let seed=3613
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 function mark(x,y,w,h,theta,alpha,color='#271d12'){
  ctx.save();ctx.translate(x,y);ctx.rotate(theta);ctx.scale(w,h)
  const fade=ctx.createRadialGradient(0,0,0,0,0,1)
  fade.addColorStop(0,color);fade.addColorStop(.65,color+'99');fade.addColorStop(1,color+'00')
  ctx.fillStyle=fade;ctx.globalAlpha=alpha;ctx.fillRect(-1,-1,2,2);ctx.restore()
 }
 // Heel swipes follow the entrance lanes, with a few cross-traffic marks.
 mark(245,256,207,248,0,.115)
 for(let i=0;i<67;i++){
  const x=82+rand()*338,y=40+rand()*432,a=rand()*2.4-.98
  for(let j=0;j<4;j++)mark(x+j*1.6,y,1+rand(),3+rand()*12,a,.07+rand()*.14)
 }
 // Accumulated fines at the edges of walking routes.
 for(let i=0;i<230;i++)mark(564+rand()*410,247+rand()**2*132,10+rand()*38,2+rand()*47,rand()*.3-.15,rand()*.11)
 // Feathered parallel tracks from turning off the apron.
 for(const x of [75,363])for(let j=0;j<27;j++){
  ctx.beginPath();ctx.moveTo(x+j,540);ctx.bezierCurveTo(x+j,740,x+j,862,x+j+94,991)
  ctx.lineWidth=1.6;ctx.strokeStyle='rgba(19,16,14,'+(.045+.15*rand())+')';ctx.stroke()
 }
 // Irregular drips with a diffuse older stain below the darkest spots.
 mark(758,750,167,149,0,.23)
 for(let i=0;i<62;i++){
  const r=3+rand()**3*51,a=rand()*6.28,d=rand()**2*173
  mark(763+d*Math.cos(a),764+d*Math.sin(a),r,r*.76,a,.11+rand()*.24,'#19150f')
 }
 const pixels=ctx.getImageData(0,0,1024,1024)
 for(let i=3;i<pixels.data.length;i+=4){
  const x=(i>>2)%1024,y=i>>12
  // Let wheel marks fade as the driver straightens out.
  const fade=x<512&&y>512?Math.max(0,Math.min(1,(y-540)/118,(991-y)/83)):1
  pixels.data[i]*=(.51+rand()*.97)*fade
 }
 ctx.putImageData(pixels,0,0)
 const map=new T.CanvasTexture(c)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const xyz=[],uv=[]
 function patch(tile,x,y,z,w,h,angle=0){
  const a=Math.cos(angle),b=Math.sin(angle)
  for(const [s,t] of [[0,0],[0,1],[1,1],[1,1],[1,0],[0,0]]){
   const u=w*(s-.5),v=h*(t-.5)
   xyz.push(x+a*u-b*v,y+.0006,z+b*u+a*v)
   uv.push((tile%2)*.5+.01+s*.48,1-(tile>>1)*.5-.01-t*.48)
  }
 }
 for(const [x,z] of [[43,3],[40,25]]){
  patch(0,x,.034,z-2.6,2.44,5.19)
  patch(0,x-.27,.034,z-7.77,2.17,5.1,Math.PI)
  patch(1,x,0,z+.15,2.66,.89,Math.PI)
  for(const s of [-1,1]){
   patch(1,x+s*3.6,.034,z-.31,4.8,.63,Math.PI)
   patch(1,x+s*3.6,0,z+.29,4.8,.63)
  }
 }
 patch(2,-41.84,0,29.65,3.41,9.23)
 patch(3,-41.86,0,26.74,1.48,1.24)
 patch(3,-41.76,0,31.44,1.12,.82)
 patch(3,-40.73,0,28.65,.62,.84,1)
 patch(2,-41.77,.038,22.96,3.38,4.07)
 patch(3,-41.87,.038,19.1,1.39,1.05)
 patch(3,-42.18,.038,21.36,.78,.74)
 for(const [x,z,angle] of [[24.5,.81,Math.PI],[31.65,.43,0]])patch(2,x,0,z,2.69,5.91,angle)
 patch(3,25,0,-2.51,1.08,.81)
 patch(3,28.71,0,-2,.83,.93,1)
 patch(0,23.3,0,3.32,2.7,5.62,.46)
 for(const [x,z,w,a] of [[8.6,6.84,6,.02],[16.5,6.29,8,0],[20.8,9.92,5,3.14],[22.4,5.36,5,-.38]])patch(1,x,0,z,w,1.2,a)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 const m=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})
 put(g,m,0,0,0)
}
