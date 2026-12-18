// The archive, duty desk and captain all draw from the same save.
export function unclaimed(s,capacity=12){
 return Math.max(0,Math.min(capacity,s.earned.length)-s.medals)
}
export function collect(s,capacity=12){
 const count=unclaimed(s,capacity)
 s.medals+=count
 return count
}
export function serviceSummary(s){
 const last=s.runs.at(-1)
 if(!last)return 'No deployments logged.'
 const outcome=last.win?'Civilian recovered':'Rescue incomplete'
 const loss=last.lost?' · Casualties recorded':''
 return outcome+loss+' · '+s.runs.filter(r=>r.win).length+' successful rescues'
}

function display(T,put,x,y,z,w,h,angle=0,res=1024){
 const cv=document.createElement('canvas')
 cv.width=res;cv.height=Math.round(res*h/w)
 const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 const material=new T.MeshBasicMaterial({map:tex})
 const panel=put(new T.PlaneGeometry(w,h),material,x,y,z)
 panel.rotation.y=angle
 return {cv,tex,c:cv.getContext('2d')}
}

export function honorsGarden({T,s,B,rb,put,mat,steel,hot,dark,rod,mark,bench}){
 const stone=mat('smooth_concrete_floor',0xb9b7ae)
 const brass=mat('@grey_plaster',0xe1b26b,.36,.47)
 rb(stone,-13,1.47,13.3,9.31,2.94,.65)
 B(dark,-13,1.54,13.672,8.89,2.57,.112)
 B(brass,-13,2.22,13.741,7.94,.015,.033)
 mark('IN   HONORED   MEMORY',-13,2.56,13.745,5.74,.283,'#142024','#e8d7ad')
 B(stone,-13,3.01,13.36,9.62,.17,1.01)
 B(hot,-13,2.913,13.813,8.62,.017,.044)
 rb(stone,-13,.19,13.92,9.32,.38,.72)
 for(const j of [-1,1]){
  const x=-13+j*4.35
  B(brass,x,1.65,13.75,.034,2.31,.031)
  for(let k=0;k<3;k++){
   const u=x-j*(.31+k*.22)
   rod(brass,[u,.382,14.05],[u,.61,14.05],.062)
   rod(hot,[u,.611,14.05],[u,.676,14.05],.047,.013)
  }
  bench(-13+j*2.55,17.5,3.34)
 }
 for(let k=-3;k<=3;k++)B(steel,-13+k*1.17,.442,13.92,1.12,.051,.51)
 const {cv,c,tex}=display(T,put,-13,1.344,13.742,7.99,1.47,0,2048)
 let stamp=-1
 return ()=>{
  const roll=s.roll||[]
  if(stamp===roll.length)return
  stamp=roll.length
  c.fillStyle='#142024';c.fillRect(0,0,cv.width,cv.height)
  c.textAlign='center';c.fillStyle='#e8d7ad'
  if(!roll.length){
   c.font='38px Georgia'
   c.fillText('In remembrance of those who gave their lives in service.',1024,202)
  }else{
   const entries=roll.slice(-12),cols=Math.min(entries.length,4),rows=Math.ceil(entries.length/4)
   entries.forEach(({name,day},i)=>{
    const count=Math.min(cols,entries.length-Math.floor(i/4)*4)
    const x=1024+(i%4-(count-1)/2)*492,y=182+(Math.floor(i/4)-(rows-1)/2)*112
    c.fillStyle='#efe3c7';c.font='bold 50px Georgia'
    c.fillText(name.toUpperCase(),x,y)
    c.fillStyle='#d0aa6f';c.font='26px monospace'
    c.fillText('DAY '+String(day).padStart(2,'0'),x,y+40)
   })
  }
  tex.needsUpdate=true
 }
}

export function officeDetails({T,s,put,B,barrier,decal,wood,dark,blue,steel,white,hot}){
 // Duty staff face the glass entrance, leaving the central route to the CO clear.
 barrier(3.73,-.84,2.7,.88)
 B(wood,3.73,.92,-.84,2.72,.097,.88)
 B(blue,3.73,.45,-.55,2.59,.91,.16)
 for(const j of [-1,1])B(dark,3.73+j*1.21,.44,-.84,.11,.88,.79)
 B(hot,3.73,.856,-.45,2.41,.019,.028)
 decal('DUTY   DESK',3.73,.61,-.455,1.69,.163,'#ffe7ac')
 B(dark,4.46,1.29,-.86,.83,.47,.076)
 B(steel,4.46,1.06,-.86,.064,.19,.047)
 B(steel,4.46,.988,-.86,.33,.024,.23)
 B(white,3.01,.984,-.83,.37,.021,.46)
 B(blue,3.2,1.002,-.83,.014,.018,.36)
 const board=display(T,put,4.46,1.29,-.816,.78,.42,0,512)
 // An in-engine portrait of the original team, using the supplied operator meshes.
 B(wood,5.66,2.49,-4.33,.116,1.09,1.86)
 B(white,5.593,2.49,-4.33,.022,1.008,1.76)
 const image=new T.TextureLoader().load('naval/original-six.jpg')
 image.colorSpace=T.SRGBColorSpace;image.anisotropy=4
 put(new T.PlaneGeometry(1.62,.911),new T.MeshBasicMaterial({map:image}),5.572,2.49,-4.33).rotation.y=-Math.PI/2
 decal('ORIGINAL   SIX',5.57,1.86,-4.33,1.26,.11,'#ffdfa4','',-Math.PI/2)
 // Framed vintage motorcycle print above the sofa.
 B(wood,-5.668,1.97,-1.52,.11,1.14,1.63)
 const {c,cv,tex}=display(T,put,-5.607,1.97,-1.52,1.52,1.035,Math.PI/2)
 c.fillStyle='#eddfba';c.fillRect(0,0,cv.width,cv.height)
 c.fillStyle='#263c43';c.font='bold 62px Georgia';c.textAlign='center'
 c.fillText('OKLAHOMA',512,112)
 c.fillStyle='#aa5633';c.beginPath();c.arc(510,345,180,0,2*Math.PI);c.fill()
 c.strokeStyle='#192a32';c.fillStyle='#192a32'
 for(const x of [266,745]){
  c.lineWidth=32;c.beginPath();c.arc(x,444,115,0,Math.PI*2);c.stroke()
  c.lineWidth=4
  for(let i=0;i<22;i++){
   const a=i*Math.PI/11
   c.beginPath();c.moveTo(x,444);c.lineTo(x+104*Math.sin(a),444+104*Math.cos(a));c.stroke()
  }
 }
 c.lineJoin='round';c.lineCap='round';c.lineWidth=22
 c.stroke(new Path2D('M266 444 L428 305 L490 444 Z M428 305 L648 284 L541 444 H490 M745 444 L611 210 H561 M278 296 L438 306'))
 c.fill(new Path2D('M427 302 Q518 200 633 266 Q609 350 427 302 M408 344 L540 345 L504 426 L437 418 Z'))
 c.font='bold 35px monospace';c.fillText('ROUTE  66     /     TULSA',512,644);tex.needsUpdate=true
 let stamp=''
 return ()=>{
  const key=[s.runs.length,s.medals,s.earned.length,Math.floor(s.sec/3600)].join()
  if(key===stamp)return
  stamp=key
  const {c,cv,tex}=board
  c.fillStyle='#132631';c.fillRect(0,0,cv.width,cv.height)
  c.font='bold 35px monospace';c.fillStyle='#f3bd76';c.fillText('WATCH  /  '+String(1+Math.floor(s.sec/86400)).padStart(2,'0'),25,56)
  c.fillStyle='#eef7fb';c.font='bold 32px monospace'
  c.fillText('DEPLOYMENTS   '+s.runs.length,25,128)
  c.fillText('AWARDS        '+s.earned.length,25,180)
  c.fillText('COINS DUE     '+unclaimed(s),25,232)
  tex.needsUpdate=true
 }
}
