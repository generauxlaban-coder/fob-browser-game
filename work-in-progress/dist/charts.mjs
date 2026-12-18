// Cedar House. One metre-based drawing shared by the order screen, the
// physical plotting table and the live command overlay. No hostile positions.
let plan
export function chart(){
 if(plan)return plan
 let t=document.createElement('canvas');t.width=1728;t.height=1040
 const c=t.getContext('2d'),pi=Math.PI
 let seed=27914
 const rand=()=>((seed=seed*48271%2147483647)/2147483647)
 c.setTransform(40,0,0,40,864,520)
 function box(x,y,w,h,color){c.fillStyle=color;c.fillRect(x-w/2,y-h/2,w,h)}
 function line(points,color='#82afbb',width=.03){
  c.beginPath();points.forEach(([x,y],i)=>i===0?c.moveTo(x,y):c.lineTo(x,y));c.strokeStyle=color;c.lineWidth=width;c.stroke()
 }
 function disc(x,y,r,color){c.beginPath();c.arc(x,y,r,0,2*pi);c.fillStyle=color;c.fill()}
 box(0,0,44,26,'#1c333c')
 for(let i=0;i<27000;i++){
  let x=rand()*44-22,y=rand()*26-13
  box(x,y,.34*rand(),.16*rand(),rand()<.55?'#88afb112':'#081a2239')
 }
 box(0,10,44,4.4,'#425058');box(0,7.92,44,.31,'#637078');box(0,12.13,44,.08,'#67747b')
 for(let i=-21;i<22;i+=3.5)box(i,10.32,2,.075,'#838f93')
 for(let j=-9;j<10;j++)for(let k=-3;k<=2;k++)box(j*1.06,k+3.9,1.03,.978,'#536267')
 for(let s of [-1,1]){
  line([[s*3.9,7.78],[s*10.32,7.78],[s*10.32,-10.57],[0,-10.57]],'#859597',.118)
  for(let u=0;u<9;u++)box(s*10.32,7.7-2.27*u,.205,.23,'#b3bfc1')
 }
 // Layered tree crowns along the perimeter.
 for(let j=0;j<204;j++){
  let x=(rand()<.5?-1:1)*(9.93+rand()*13),y=rand()*20-13.4
  if(j<36){x=rand()*24-12;y=-11.7-rand()*1.8}
  const r=.46+1.08*rand()
  disc(x+.42,y+.63,r*1.06,'#04101790')
  for(let i=0;i<80;i++){
   let a=rand()*pi*2,b=rand()**.5*r
   let v=Math.floor(46+(rand()-.5)*24-15*Math.sin(a+.63)*b/r)
   disc(x+b*Math.cos(a),y+b*Math.sin(a),r*(.11+rand()*.21),'rgb('+(v-20)+','+(v+14)+','+(v+18)+')')
  }
 }
 for(let i=0;i<100;i++)box(-22+rand()*44,rand()*26-13,rand()*2,.01,'#ffffff11')
 box(.4,-.31,16.68,14.64,'#020b11bb');box(0,-1,16,14,'#788384')
 for(let n=0;n<70;n++){
  let j=n*.2-7.9
  box(0,j,16,.189,n%2?'#607480':'#627782')
  for(let k=0;k<6;k++)box(-8+rand()*16,j,.016,.19,'#223b4955')
 }
 for(const i of [-1,1]){
  box(i*5.55,-4.46,5,6.84,'#495f6d')
  for(let j=0;j<19;j++)box(i*5.55,-7.85+j*.373,5,.01,'#3d505c')
  for(let j=0;j<4;j++){
   const x=(3.85+j%2*2.34)*i,z=j<2?-1:6
   box(x,z-1.43,1.9,2.88,'#cbe7e918')
   for(let k=-2;k<=2;k++)box(x+k*.331,z-1.4,.047,2.8,'#a8c8cb24')
  }
  for(let [x,z,w,d] of [[6,1.5,1.82,1],[5,-6,1.72,1.12],[5.65,5.34,2.9,1.1]]){
   box(i*x+.14,z+.14,w+.22,d+.23,'#12252caf');box(i*x,z,w,d,'#89989a');box(i*x,z,w-.13,d-.12,'#4f6168')
   if(z>4){for(let u=-1;u<2;u++)box(i*x+u*.79,z,.74,.67,'#768487')}
   else {box(i*x,z,w-.24,d-.21,'#768385');box(i*x+.3,z-.11,.36,.24,'#94a5a7')}
  }
 }
 // Hard-edged occlusion under each exterior and interior wall.
 const walls=[[0,-8,16.38,.34]]
 for(const i of [-1,1])walls.push([8*i,-1,.38,14.36],[5*i,6,6.03,.38],[5*i,-1,6.03,.32],[3*i,-5.55,.29,4.93])
 for(const [x,y,w,d]of walls){
  for(let l=13;l>=0;l--)box(x+l*.021,y+l*.033,w+l*.054,d+l*.054,'#06111820')
 }
 for(const [x,y,w,d]of walls){box(x,y+.095,w,d+.07,'#182835');box(x,y,w,d,'#e1edef')}
 for(const s of [-1,1]){
  for(let z of [6,-1])for(let x of [3.85,6.19]){box(s*x,z,1.73,.186,'#173545');box(s*x,z,1.72,.057,'#63d5ed')}
  for(let z of [-1,6]){
   c.save();c.translate(1.99*s,z);c.scale(s,1)
   line([[0,0],[0,-1.85]],'#ebf1e5',.077)
   c.beginPath();c.setLineDash([.13,.08]);c.arc(0,0,1.85,pi,pi*1.5);c.strokeStyle='#d9f1efb8';c.lineWidth=.04;c.stroke();c.restore()
  }
 }
 for(let j=-4;j<=4;j++){c.save();c.translate(j*.64,9);c.rotate(.36);box(0,0,.29,1.38,'#ffc068ab');c.restore()}
 for(let k=-20;k<=20;k+=2)line([[k,-13],[k,13]],'#abcbd62c',.019)
 for(let j=-12;j<=12;j+=2)line([[-22,j],[22,j]],'#abcbd62c',.019)
 for(let j=-12;j<=12;j+=4)for(let k=-20;k<=20;k+=4){
  line([[k-.11,j],[k+.11,j]],'#bdd6df77',.022);line([[k,j-.11],[k,j+.11]],'#bdd6df77',.022)
 }
 const noise=c.getImageData(0,0,t.width,t.height)
 for(let k=0;k<noise.data.length;k+=4){
  let a=(rand()-.5)*17
  noise.data[k]+=a;noise.data[k+1]+=a;noise.data[k+2]+=a
 }
 c.putImageData(noise,0,0);plan=t;return t
}
export function missionPlot(canvas){
 if(!canvas?.getContext)return
 const map=chart()
 canvas.width=map.width;canvas.height=map.height
 const c=canvas.getContext('2d')
 c.drawImage(map,0,0)
 c.translate(864,520)
 c.strokeStyle='#fabe65';c.lineWidth=3
 c.setLineDash([12,10]);c.strokeRect(-352,-352,704,623);c.setLineDash([])
 function tag(x,y,t,color){
  c.font='bold 40px monospace';c.textAlign='center';c.fillStyle='#05141df5'
  const w=c.measureText(t).width+49
  c.fillRect(x-w/2,y-32,w,64);c.fillStyle=color;c.fillText(t,x,y+14)
 }
 tag(0,-350,'SEARCH AREA','#ffd08d')
 tag(0,438,'SOUTH GATE','#87eddf')
 c.lineWidth=4;c.strokeStyle='#87eddf'
 c.beginPath();c.moveTo(0,402);c.lineTo(0,270);c.stroke()
 c.beginPath();c.moveTo(-18,289);c.lineTo(0,267);c.lineTo(18,289);c.stroke()
}
