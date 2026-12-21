import {carbine} from './carbine.mjs'
// BLACKLINE | custom furniture and decorative, non-interactive display models.
export function armoryProps({base,T,group,mat,B,rod,put,steel,dark,wood,blue,white,yellow,green,glass,mark,barrier,x,rear}){
 const pi=Math.PI,z=rear+.2
 const ink=mat('@grey_plaster',0x212a30,.46,.44),tan=mat('@grey_plaster',0xb39970,.54,.27)
 const foam=mat('@fabric_leather_01',0x26323a,.96,.02)
 const lamp=new T.MeshBasicMaterial({color:0xf1faff})
 // One texture for the punched back panel, edge falloff, service tags and contact shadows.
 const canvas=document.createElement('canvas')
 canvas.width=2048;canvas.height=512
 const c=canvas.getContext('2d')
 const gradient=c.createLinearGradient(0,0,0,512)
 for(let [p,col] of [[0,'#f3fcff'],[.097,'#afc2c9'],[.58,'#93a1a8'],[1,'#61747b']])gradient.addColorStop(p,col)
 c.fillStyle=gradient;c.fillRect(0,0,2048,512)
 let random=11250
 for(let i=0;i<8200;i++){
  random=Math.imul(random,48271)>>>0
  c.fillStyle=i%2?'#fff1':'#1111';c.fillRect(random%2048,random>>>21,1+(i%3),1)
 }
 for(let i=0;i<5;i++){
  let a=i*409.6
  let shade=c.createLinearGradient(a,0,a+409.6,0)
  for(let [p,col]of [[0,'#132126ad'],[.16,'#0000'],[.85,'#0000'],[1,'#132126ad']])shade.addColorStop(p,col)
  c.fillStyle=shade;c.fillRect(a,0,410,512)
  for(let j=0;j<29;j++)for(let k=0;k<17;k++){
   let u=a+14+k*23.7,v=14+j*17.34
   c.fillStyle='#e1eaf07a';c.fillRect(u,v+1,8,4)
   c.fillStyle='#202c34';c.fillRect(u,v,8,3)
  }
  for(let j=0;j<3;j++){
   let u=a+28,v=149+j*161
   c.fillStyle='#142631';c.fillRect(u,v,94,17)
   c.fillStyle='#f9bd55';c.fillRect(u,v,4,17)
   c.fillStyle='#e6f1f8';c.font='bold 12px monospace';c.fillText('BLK   0'+(i+1)+'-'+(j+1),u+10,v+13)
   for(let k=0;k<27;k++)c.fillRect(u+311+k*1.5,v+2,(k*13)%3*.61,11)
  }
 }
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 const board=new T.MeshStandardMaterial({map:tex,emissiveMap:tex,emissive:0xadbacc,emissiveIntensity:.68,roughness:.7,metalness:.13})
 put(new T.PlaneGeometry(7.7,1.925),board,x,1.85,z+.108)
 B(ink,x,1.89,z+.048,7.85,2.254,.108)
 B(blue,x,3.065,z+.107,7.856,.417,.211)
 B(steel,x,3.288,z+.142,7.86,.044,.271)
 B(ink,x,2.826,z+.25,7.896,.074,.536)
 B(lamp,x,2.782,z+.476,7.78,.021,.033)
 mark('ARMORY',24.23,3.084,z+.222,1.397,.195,'#16232b','#f3f6fa')
 mark('EQUIPMENT  ISSUE',29.81,3.084,z+.222,1.636,.113,'#16232b','#d4e4eb')
 for(let i=0;i<=5;i++)B(steel,23.15+i*1.54,1.83,z+.138,.037,1.947,.066)
 for(let i=-2;i<=2;i++){
  let a=x+i*1.54
  B(ink,a,.421,z+.226,1.531,.749,.414)
  B(steel,a,.823,z+.269,1.538,.075,.538)
  B(blue,a,.111,z+.214,1.514,.112,.37)
  for(let j=0;j<3;j++){
   let y=.267+j*.208
   B(blue,a,y,z+.44,1.493,.192,.034)
   B(dark,a,y+.042,z+.46,1.391,.063,.012)
   B(steel,a,y+.068,z+.478,1.354,.021,.045)
   B(white,a-.602,y-.036,z+.465,.121,.043,.012)
   B(yellow,a-.69,y-.036,z+.465,.025,.043,.012)
  }
 }
 barrier(x,z+.27,7.84,.53)
 // Coordinate frame lets the same sculpt lie flat on the padded bench.
 function model(cx,cy,cz,style,tint,flat=false,supp=false){
  const transform=flat?new T.Quaternion().setFromEuler(new T.Euler(-pi/2,-.15,0,'YXZ')):new T.Quaternion()
  const center=new T.Vector3(cx,cy,cz)
  const pos=(u,v,w)=>new T.Vector3(u,v,w).applyQuaternion(transform).add(center)
  function orient(o){if(flat)o.quaternion.premultiply(transform);o.castShadow=false;return o}
  function b(m,u,v,w,width,height,depth,rot=0){
   let p=pos(u,v,w)
   const o=B(m,p.x,p.y,p.z,width,height,depth);o.rotation.z=rot;return orient(o)
  }
  function tube(m,u,v,h,r,r2=r,w=0){
   rod(m,pos(u,v,w).toArray(),pos(h,v,w).toArray(),r,r2,9)
  }
  function form(m,path,d,w=0){
   let s=new T.Shape()
   for(let i=0;i<path.length;i+=2)s[i?'lineTo':'moveTo'](path[i],path[i+1])
   s.closePath()
   const g=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false,steps:1})
   g.translate(0,0,-d*.5)
   let uv=g.attributes.uv
   for(let j=0;j<uv.count;j++)uv.setXY(j,.43+uv.getX(j),.47+uv.getY(j))
   let p=pos(0,0,w)
   orient(put(g,m,p.x,p.y,p.z))
  }
  const long=style===2,compact=style===1,short=style===3,guard=style===4,launcher=style===5
  const length=short?.15:compact?.243:long?.456:guard?.327:launcher?.42:.375
  const tail=short?-.121:compact?-.336:long?-.535:guard?-.418:launcher?-.5:-.473
  const tip=short?.144:compact?.416:long?.656:guard?.479:launcher?.44:.548
  if(!flat){
   const px=(cx-23.15)*266,py=(2.8125-cy)*266
   c.save();c.translate(px+4,py+9)
   c.shadowColor='rgba(12,19,21,.8)';c.shadowBlur=9;c.shadowOffsetY=8
   c.fillStyle='#08171c88';c.fillRect(tail*266,-7,(tip-tail)*266,18)
   c.fillRect(-25,3,12,31);if(!short&&!guard&&!launcher)c.fillRect(9,4,20,43)
   if(long)c.fillRect(-38,-37,96,17)
   c.restore()
   for(let side of [-1,1]){
    let u=short?side*.069:side<0?tail*.65:length*.69
    b(steel,u,-.049,-.068,.025,.023,.216)
    b(ink,u,-.026,.044,.032,.056,.015)
   }
  }
  if(short){
   form(tint,[-.13,.034,-.112,.055,.133,.055,.149,.04,.149,.003,.064,-.019,-.058,-.014,-.085,-.115,-.144,-.128,-.112,-.017],.037)
   b(ink,.012,.037,0,.274,.042,.043)
   b(dark,-.103,-.073,.022,.048,.088,.012,-.275)
   b(ink,-.111,-.123,0,.074,.017,.049,-.136)
   for(let i=0;i<5;i++)b(steel,-.095+i*.01,.037,.023,.004,.03,.004,-.32)
   b(ink,-.026,-.044,0,.064,.01,.02);b(ink,.01,-.025,0,.01,.047,.017,.21)
   b(ink,-.109,.065,0,.019,.012,.023);b(steel,.129,.064,0,.013,.012,.016)
   return
  }
  if(launcher){
   // Shoulder launcher: fat tube, back-blast cone, grip, sight box.
   tube(ink,-.5,.03,.34,.056)
   tube(ink,-.62,.03,-.5,.018,.056)
   tube(steel,.34,.03,.42,.062)
   b(ink,-.08,-.1,0,.06,.15,.07)
   b(ink,.02,.11,0,.17,.06,.055)
   b(dark,.1,-.05,0,.05,.1,.06)
   b(steel,-.3,.075,0,.1,.03,.05)
   return
  }
  tube(ink,tail+.045,.004,-.1,.021)
  form(guard?wood:tint,[tail,.052,tail+.079,.048,-.17,.024,-.144,-.018,tail+.115,-.063,tail+.026,-.123,tail,-.132],.063)
  b(ink,tail,-.032,0,.022,.19,.069,.076)
  b(dark,tail+.085,.048,0,.153,.019,.061,-.045)
  if(!guard)b(ink,tail+.07,-.041,.031,.062,.031,.009,.21)
  form(tint,[-.165,.035,-.128,.06,.096,.052,.125,.029,.097,-.038,.035,-.072,-.002,-.051,-.107,-.043,-.168,-.02],.066)
  b(dark,-.06,.041,.034,.157,.023,.008)
  b(steel,.014,.015,.038,.068,.026,.009)
  b(ink,.017,.014,.044,.05,.014,.005)
  if(!guard){
   form(ink,[-.121,-.018,-.072,-.037,-.089,-.083,-.113,-.171,-.175,-.145,-.134,-.067],.047)
   for(let l=0;l<4;l++)b(blue,-.125-l*.006,-.084-l*.016,.025,.041,.005,.004,-.39)
   let bottom=compact?-.207:long?-.134:-.22
   form(dark,[.006,-.046,.084,-.019,.097,-.127,.118,bottom+.009,.048,bottom,.022,-.135],.048)
   b(ink,.079,bottom,.001,.082,.013,.056,.153)
   b(steel,-.041,-.082,0,.118,.009,.016);b(steel,-.044,-.046,0,.014,.044,.013,.29)
   for(let l=0;l<3;l++)b(ink,.03+l*.015,(bottom-.044)/2,.026,.007,-bottom-.071,.006,.201)
  }else tube(steel,.04,-.041,.401,.014)
  tube(ink,.059,.018,tip,.016)
  if(supp)tube(dark,tip-.17,.018,tip+.02,.043)
  else{
   tube(dark,tip-(compact?.136:long?.098:.049),.018,tip,.026)
   tube(steel,tip-.024,.018,tip-.016,.027)
  }
  form(guard?wood:tint,[.069,.059,length-.015,.055,length,.04,length,-.018,length-.022,-.041,.093,-.042],.065)
  b(ink,(length-.145)/2,.066,0,length+.145,.016,.043)
  for(let j=0;j<9;j++){
   const u=.096+j*(length-.113)/9
   b(ink,u,.027,.034,(length-.116)/13,.013,.004)
   b(ink,u,.076,0,.008,.011,.039)
  }
  b(steel,-.118,.008,.037,.012,.012,.009)
  if(long){
   tube(dark,-.181,.132,.209,.025)
   tube(ink,-.21,.132,-.124,.041,.029)
   tube(ink,.092,.132,.188,.026,.052)
   tube(dark,.188,.132,.232,.052)
   for(let u of [-.069,.068]){b(ink,u,.095,0,.033,.051,.043);tube(steel,u-.011,.132,u+.011,.03)}
   b(ink,.005,.163,0,.044,.041,.042)
  }else if(!guard){
   b(ink,-.021,.088,0,.102,.017,.049)
   form(dark,[-.064,.089,-.046,.153,-.013,.158,.016,.082],.048)
   b(glass,-.031,.12,.026,.029,.047,.011,-.16)
   b(steel,-.016,.097,.028,.016,.015,.005)
   if(!compact)b(dark,.214,-.087,0,.044,.107,.043,.23)
  }
 }
 const trainer=new T.Group(),modelInUse=carbine()
 modelInUse.rotation.y=-Math.PI/2
 trainer.add(modelInUse)
 base.userData.trainer=trainer
 for(let col=0;col<5;col++){
  const a=23.92+col*1.54
  for(let row=0;row<3;row++){
   const y=2.474-row*.604
   if(col===3)for(let j=-1;j<=1;j++)model(a+j*.405,y,z+.255,3,[ink,tan,steel][(j+1+row)%3])
   else model(a,y,z+.255,[[2,2,0],[0,0,1],[1,1,0],[],[5,4,2]][col][row],[ink,tan,green,dark][(col+row*3)%4],false,(col+row)%3===0)
  }
 }
 // Bench with deep tool drawers, field case and hinged inspection light.
 const front=rear+5.5
 barrier(x,front,4,1.1)
 B(wood,x,.98,front,4,.094,1.1)
 B(steel,x,.916,front,3.954,.048,1.045)
 B(ink,x,.863,front,3.93,.079,1.012)
 B(foam,x+.013,1.035,front,1.696,.015,.798)
 model(x,1.101,front,0,tan,true)
 for(let j of [-1,1]){
  let a=x+1.443*j
  B(dark,a,.491,front,.874,.82,.94)
  for(let i=0;i<4;i++){
   let y=.215+i*.173
   B(j<0?blue:green,a,y,front+.479,.843,.161,.04)
   B(steel,a,y+.041,front+.516,.773,.029,.042)
   B(white,a-.289,y-.027,front+.501,.135,.038,.008)
  }
  B(ink,a,.103,front,.744,.122,.78)
 }
 mark('ISSUE    06',x,.857,front+.511,.362,.061,'#101a1f','#f7c567')
 const a=x-1.37
 B(green,a,1.161,front,.848,.252,.563)
 B(ink,a,1.226,front,.865,.019,.596)
 for(let i=-3;i<=3;i++)B(dark,a+i*.116,1.292,front,.025,.029,.541)
 for(let j of [-1,1]){
  B(ink,a+.296*j,1.202,front+.292,.088,.128,.046)
  B(steel,a+.296*j,1.238,front+.32,.065,.018,.017)
  B(dark,a+j*.089,1.147,front+.315,.022,.025,.082)
 }
 B(ink,a,1.147,front+.355,.196,.037,.039)
 B(yellow,a+.17,1.12,front+.283,.079,.04,.012)
 const b=x+1.674
 rod(dark,[b,1.028,front+.303],[b,1.082,front+.303],.13,.117,16)
 rod(steel,[b,1.07,front+.303],[b+.093,1.514,front+.167],.019)
 rod(dark,[b+.093,1.514,front+.167],[b-.407,1.701,front],.027)
 rod(steel,[b-.407,1.579,front],[b-.407,1.721,front],.156,.055,16)
 rod(lamp,[b-.407,1.563,front],[b-.407,1.585,front],.138,.138,16)
 B(foam,b-.324,1.037,front-.109,.703,.018,.495)
 model(b-.36,1.076,front-.11,3,dark,true)
 // Gunsmith work in progress: vise gripping a barrel, parts bins along
 // the back edge, a loose suppressor, magazine boxes, cleaning rod.
 B(dark,x-.58,1.06,front,.24,.17,.2)
 B(steel,x-.58,1.17,front,.22,.05,.22)
 rod(ink,[x-.72,1.19,front],[x-.3,1.19,front],.021)
 for(let i=0;i<3;i++){
  B(ink,x+.28+i*.3,1.05,front-.36,.26,.13,.22)
  B(dark,x+.28+i*.3,1.1,front-.36,.2,.05,.16)
 }
 B(steel,x+.42,1.06,front+.28,.05,.03,.05)
 B(steel,x+.55,1.06,front+.24,.04,.025,.07)
 rod(dark,[x+.78,1.06,front+.3],[x+1.02,1.06,front+.3],.043)
 for(let i=0;i<2;i++)B(dark,x-.95+i*.17,1.06,front+.3,.13,.09,.06)
 rod(steel,[x+1.15,.99,front+.32],[x+1.3,1.52,front+.44],.008)
}
