// Surface wear in metres. Keep the concrete recipe and the lighting path
// intact. Generate the maintenance bay's stain field once, never per frame.
export function serviceFloor(T,deck){
 const m=deck.clone(),original=deck.onBeforeCompile
 const c=document.createElement('canvas');c.width=1024;c.height=640
 const ctx=c.getContext('2d')
 let seed=21891
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 ctx.fillStyle='#fff';ctx.fillRect(0,0,1024,640)
 ctx.scale(1024/19,640/12);ctx.translate(51.5,-13)
 function smudge(x,z,w,d,alpha,angle=0){
  ctx.save();ctx.translate(x,z);ctx.rotate(angle);ctx.scale(w,d)
  const g=ctx.createRadialGradient(0,0,0,0,0,1)
  g.addColorStop(0,'#21170c');g.addColorStop(.61,'#342616b5');g.addColorStop(1,'#34261600')
  ctx.globalAlpha=alpha;ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore()
 }
 // Rubber tracked inward from the doors. Interrupted, with a shallow turn.
 for(const lane of [-47,-42,-37]){
  for(const i of [-1,1]){
   for(let j=0;j<290;j++){
    const z=16+rand()*10
    smudge(lane+i*.91+.17*Math.sin(z*.81)+(rand()-.5)*.17,z,.038+rand()*.07,.2+rand()*.32,
     rand()*(z>22?.11:.064),-.12*Math.cos(z*.81))
   }
  }
 }
 // Oil around the sump and lift, smaller isolated drips near a workbench.
 for(const [x,z,r] of [[-42.1,17.66,.43],[-41.64,19.22,.17],[-42.18,21.5,.23],[-46.9,15.1,.14],[-40.44,18.42,.13]]){
  smudge(x,z,r*1.6,r*1.3,.3)
  for(let k=0;k<44;k++){
   const a=rand()*6.28,l=rand()**2*r*1.67,w=.018+rand()**2*r*.52
   smudge(x+Math.cos(a)*l,z+Math.sin(a)*l,w*1.42,w,.16+rand()*.34,a)
  }
 }
 for(let k=0;k<340;k++)smudge(-50+16*rand(),14+rand()*11,.025,.07+.21*rand(),rand()*.23,rand()*3.14)
 const texture=new T.CanvasTexture(c);texture.anisotropy=4
 m.customProgramCacheKey=()=>'lift-floor'
 m.onBeforeCompile=sh=>{
  original.call(m,sh)
  sh.uniforms.serviceWear={value:texture}
  sh.fragmentShader='uniform sampler2D serviceWear;\n'+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec2 uvService=vec2((pour.x+51.5)/19.,(25.-pour.z)/12.);
   diffuseColor.rgb*=texture2D(serviceWear,uvService).rgb;
  `)
 }
 return m
}
