import {member} from './crew.mjs'
import {fixture} from './fixtures.mjs'
import {names,recovery,loss} from './roster.mjs'
import {nudge} from './placement.mjs'

// The public side faces south. Glazing stays above eye level along the wards.
export function quarters({T,s,x,z,w,d,name,face,rear,mat,rb,B,barrier,put,rod,mark,steel,dark,blue,white,hot,cool,linen,green,canvas,table,seat,screen}){
 const medical=name==='Medical'
 const wall=mat('painted_plaster_wall',0xf5f4eb),oak=mat('oak_veneer_01',0xe7bc87,.56)
 const accent=mat('@grey_plaster',medical?0x287b7c:0x475a65)
 const pane=new T.MeshStandardMaterial({color:0x80bac5,metalness:.5,roughness:.12,opacity:.28,transparent:true,depthWrite:false})
 const glass=(...args)=>{B(pane,...args).castShadow=false}
 function shell(){
  rb(wall,x,1.84,rear,w,3.68,.25)
  for(const j of [-1,1]){
   const u=x+j*w/2,span=w/2-1.32,mid=x+j*(1.32+span/2)
   rb(wall,u,1.24,z,.26,2.48,d)
   glass(u,2.81,z,.02,.66,d)
   B(steel,u,2.47,z,.33,.07,d)
   B(wall,u,3.41,z,.26,.54,d)
   for(let k=0;k<=6;k++)B(dark,u,2.8,rear+d*k/6,.14,.67,.056)
   rb(wall,mid,.39,face,span,.78,.28)
   B(steel,mid,.8,face,span,.063,.38)
   glass(mid,1.8,face,span,2,.02)
   for(let k=0;k<=4;k++)B(dark,x+j*(1.32+span*k/4),1.79,face,.079,2.13,.14)
   B(accent,mid,3.2,face,span,.95,.29)
   B(wall,u-j*.26,1.84,face,.56,3.68,.39)
   B(wall,x+j*1.4,1.84,face,.22,3.68,.4)
   if(!medical)for(let k=0;k<9;k++)B(oak,u-j*(.68+k*.25),1.8,face+.25,.065,2,.4).rotation.y=.45*j
   B(steel,u-j*.32,1.82,rear-.24,.13,3.62,.13)
   for(let i=0;i<3;i++)B(dark,x+j*(1+i*1.85),1.82,rear-.134,.017,3.63,.015)
  }
  B(accent,x,3.21,face,2.66,.96,.28)
  B(wall,x,3.79,z,w+.73,.25,d+.64)
  B(dark,x,3.95,z,w+.76,.077,d+.67)
  const depth=medical?2.86:1.34
  B(accent,x,2.83,face+depth/2,medical?10:5,.17,depth)
  B(hot,x,2.73,face+depth-.24,3.74,.04,.08)
  B(blue,x,3.29,face+depth-.09,5.04,.76,.16)
  mark(medical?'11   /   MEDICAL':'08   /   QUARTERS',x,3.29,face+depth,4.04,.35)
  if(medical){
   for(const j of [-1,1]){
    rb(wall,x+j*4.72,1.4,face+2.55,.31,2.8,.33)
    B(cool,x+j*4.72,1.85,face+2.73,.041,1.49,.035)
   }
  }else{
   B(accent,x+4,4.39,z,5,.84,d-.26)
   for(let k=0;k<6;k++)B(steel,x+4,4.1+k*.115,face-.11,4.7,.044,.09)
   B(dark,x+4,4.86,z,5.36,.11,d)
  }
  for(const j of [-1,1]){
   const a=x+j*2.47
   B(steel,a,4.34,rear+1.44,1.79,.71,1.68)
   for(let i=0;i<6;i++)B(dark,a,4.08+i*.092,rear+.57,1.59,.044,.074)
   B(steel,a,2.2,rear-.24,1.45,.94,.34)
   for(let i=0;i<7;i++)B(dark,a,1.86+i*.11,rear-.42,1.33,.051,.064)
  }
 }
 function signSurface(a,y,b,width,height,W,H){
  const cv=document.createElement('canvas');cv.width=W;cv.height=H
  const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
  put(new T.PlaneGeometry(width,height),new T.MeshBasicMaterial({map:tex}),a,y,b)
  return {ctx:cv.getContext('2d'),tex}
 }
 function clinic(room){
  // Reception and accessible lower return.
  rb(accent,17.47,.58,19.56,3.86,1.1,.79)
  B(wall,17.47,1.159,19.56,3.98,.065,.86)
  for(let k=0;k<24;k++)B(oak,15.68+.155*k,.49,19.971,.047,.88,.048)
  rb(oak,15.02,.404,19.56,1.02,.76,.77)
  B(wall,15.02,.82,19.56,1.07,.069,.84)
  screen(16.4,19.42,.76,1.48)
  fixture(room,'clipboard',18.42,1.197,19.73,.25,.31)
  mark('CHECK IN',17.47,.65,20.017,1.86,.23,'#183639','#fbfaf3')
  // Privacy partition and glazed recovery status board.
  rb(wall,16.43,1.78,17.51,5.65,3.55,.155)
  B(accent,16.43,1.94,17.616,5.42,2.24,.08)
  const status=signSurface(16.43,2,17.667,4.98,1.87,1024,384)
  for(let k=0;k<3;k++)seat(22.91+k*1.06,22.94)
  fixture(room,'wheelchair_01',25.51,.034,21.22,.76,-1.42+nudge(3000).yaw)
  barrier(25.51,21.22,1.12,.78)
  fixture(room,'potted_plant_01',14.25+nudge(3001).dx,.034,22.94+nudge(3001).dz,.79,nudge(3001).yaw)
  // Consultation room and triage bay share a supply wall.
  rb(wall,24.19,1.77,19.61,4.38,3.54,.15)
  rb(wall,24.16,1.77,16.19,4.42,3.54,.15)
  for(const [v,label] of [[19.61,'01    /    TRIAGE'],[16.19,'02    /    CONSULT']]){
   mark(label,23.92,2.36,v+.091,2.83,.24,'#174548','#f0fffb')
   rb(accent,22,.59,v-.85,.14,1.17,1.73)
   glass(22,2.37,v-.85,.025,2.38,1.73)
   B(steel,22,2.33,v-1.68,.055,2.48,.063)
  }
  table(24.55,13.18,2.97,.97,white)
  seat(24.16,14.02);screen(23.77,12.99)
  fixture(room,'industrial_microscope',25.5,.83,13.26,.23)
  fixture(room,'medical_box',24.57,.83,13.17,.46)
  rb(white,25.1,.44,18.01,1.13,.83,2.18)
  B(blue,25.1,.92,18.01,1.09,.14,2.11,.044)
  B(linen,25.1,1.05,17.28,.91,.14,.43,.057)
  fixture(room,'vintage_crutches_01',22.61+nudge(3002).dx,.035,18.97+nudge(3002).dz,.35,nudge(3002).yaw)
  // Ward beds, curtain tracks, chart pockets and monitor heads.
  mark('RECOVERY',17.82,2.65,12.14,2.19,.26,'#18474a','#eefaff')
  const beds=[]
  for(const a of [14.95,17.68]){
   barrier(a,13.97,1.18,2.4)
   for(const j of [-1,1])for(const k of [-1,1]){
    B(steel,a+.51*j,.41,13.97+.96*k,.07,.67,.07)
    rod(dark,[a+j*.51-.053,.115,13.97+k*.96],[a+j*.51+.053,.115,13.97+k*.96],.083)
   }
   B(steel,a,.66,13.97,1.16,.13,2.36)
   B(linen,a,.81,13.97,1.11,.19,2.27,.049)
   B(accent,a,.925,14.32,1.13,.105,1.57,.039)
   B(white,a,.97,13.16,.87,.19,.44,.06)
   B(steel,a+.72,1.18,13.24,.034,2.32,.034)
   B(white,a+.66,1.97,13.24,.18,.32,.082)
   B(dark,a,1.68,12.19,.89,.51,.103)
   const screen=signSurface(a,1.68,12.253,.84,.44,320,168)
   const patient=member(room,beds.length?'aircrew':'civ',a,14.93,0)
   patient.userData.staff=true
   patient.position.y=1.095
   patient.rotation.x=-Math.PI/2
   patient.children[0].visible=false
   patient.visible=false
   beds.push({...screen,patient})
  }
  B(steel,16.32,3.31,14,.06,.091,3.6)
  for(let k=0;k<13;k++)B(linen,16.32+.036*(k%2),1.85,12.34+k*.087,.083,2.82,.1)
  let stamp=''
  return (t,cam)=>{
   if(room.visible)for(const {patient} of beds)if(patient.visible)patient.animate(t,.033,cam)
   const {minutes,patients,percent}=recovery(s),key=minutes+':'+patients.join()
   if(stamp===key)return
   stamp=key
   beds.forEach(({ctx,tex,patient},i)=>{
    patient.visible=!!patients[i]
    ctx.fillStyle='#071521';ctx.fillRect(0,0,320,168)
    ctx.fillStyle=patients[i]?'#7ee3c6':'#a6b8be'
    ctx.font='bold 48px Arial';ctx.fillText(patients[i]?.toUpperCase()||'READY',13,72)
    ctx.font='bold 30px monospace';ctx.fillText(patients[i]?minutes+' MIN LEFT':'BED 0'+(i+1),15,137)
    tex.needsUpdate=true
   })
   const c=status.ctx
   c.fillStyle='#12373c';c.fillRect(0,0,1024,384)
   c.fillStyle='#9ae8dc';c.font='bold 35px monospace';c.fillText('MEDICAL    /    DUTY STATUS',36,60)
   c.fillStyle='#ffffff';c.font='bold 60px Arial'
   c.fillText(patients.length?minutes+' MIN TO CLEARANCE':'NO ACTIVE CASES',36,145)
   c.fillStyle='#396068';c.fillRect(38,181,940,12)
   c.fillStyle='#a2e4cf';c.fillRect(38,181,9.4*percent,12)
   c.font='33px Arial'
   if(!patients.length)c.fillText('Reception open 24 hours',38,257)
   for(let i=0;i<patients.length;i++)c.fillText(patients[i],38+i%4*236,248+Math.floor(i/4)*51)
   status.tex.needsUpdate=true
  }
 }
 function barracks(room){
  const labels=[]
  // Two six-person berthing areas opening onto a central aisle.
  for(const j of [-1,1]){
   const a=43+j*4.74
   rb(wall,a,1.78,-2.91,4.23,3.55,.14)
   mark(j<0?'01   /   PORT':'02   /   STARBOARD',a,2.48,-2.827,2.72,.24)
   for(let k=0;k<3;k++){
    const v=-9.63+k*2.52
    barrier(a,v,2.29,1.05)
    for(const n of [-1,1])for(const u of [-1,1])
     B(steel,a+1.107*n,1.13,v+.509*u,.067,2.23,.065)
    for(let n=0;n<2;n++){
     const y=.4+n*1.16,i=(j>0?6:0)+k*2+n
     B(dark,a,y,v,2.29,.129,1.06)
     B(linen,a,y+.139,v,2.17,.17,1.01,.049)
     const effects=new T.Group()
     room.add(effects)
     effects.add(B(i%3===0?green:i%3===1?canvas:blue,a-j*.32,y+.239,v,1.53,.078,1.01,.032))
     effects.add(B(white,a+j*.824,y+.295,v,.47,.15,.77,.057))
     B(dark,a+j*.73,y+.57,v-.49,.61,.053,.07)
     B(hot,a+j*.73,y+.54,v-.49,.47,.021,.051)
     const u=43+j*(2.2+n*.63)
     rb(blue,u,1.14,v,.61,2.22,.63)
     B(steel,u,1.15,v+.328,.56,2.08,.057)
     for(let m=0;m<5;m++)B(dark,u,1.87+.044*m,v+.368,.39,.019,.021)
     B(dark,u+.18,1.13,v+.38,.041,.23,.052)
     labels.push({...signSurface(u,1.61,v+.37,.498,.173,320,112),i,effects})
    }
    for(let l=0;l<5;l++)B(steel,a-j*.76,.29+l*.31,v+.55,.53,.046,.048)
    for(const n of [-1,1])B(steel,a-j*.76+n*.25,.86,v+.55,.042,1.67,.046)
    B(steel,a-j*.05,2.08,v+.51,1.44,.046,.044)
   }
  }
  fixture(room,'rubber_boots',38.22,.036,-6.19,.327,nudge(3100).yaw)
  fixture(room,'rubber_boots',48.33,.036,-8.79,.327,.3+nudge(3101).yaw)
  mark('QUARTERS   /   01 – 12',43,2.34,-10.86,3.94,.31)
  // Common room and card table.
  rb(blue,37.13,.43,.25,1.08,.78,3.68)
  B(canvas,37.44,.54,.25,.72,.19,3.51,.06)
  B(canvas,36.84,.97,.25,.32,.66,3.51,.08)
  table(39.29,.16,1.49,1.16,oak,.55)
  for(let k=0;k<5;k++)B(white,39.26+k*.057,.592,.14,.063,.003,.093).rotation.y=.25*k
  fixture(room,'american_football',39.14,.59,-.14,.263,.37)
  B(dark,38.91,1.55,-2.78,2.34,1.31,.089)
  const tv=signSurface(38.91,1.55,-2.729,2.26,1.24,512,280)
  tv.ctx.fillStyle='#102b35';tv.ctx.fillRect(0,0,512,280)
  tv.ctx.fillStyle='#deeeec';tv.ctx.font='bold 40px Arial'
  tv.ctx.fillText('DAYROOM',42,103)
  tv.ctx.font='25px monospace';tv.ctx.fillText('CARDS  /  1900',42,175)
  tv.tex.needsUpdate=true
  // Wet room with screened entry, tiled stalls, floor drains and vanity.
  const tile=mat('long_white_tiles',0xe5f6f2)
  B(tile,47.36,.046,.02,4.97,.021,5.68)
  rb(tile,44.93,1.78,1.24,.13,3.55,3.45)
  rb(tile,47.33,1.74,1.87,4.74,3.47,.14)
  mark('WASHROOM',46.96,2.17,1.958,2.43,.22)
  for(const u of [47.33,48.92]){
   rb(accent,u-.78,1.11,-1.94,.09,2.18,1.78)
   B(tile,u,1.62,-2.77,1.56,3.21,.091)
   rod(steel,[u,.92,-2.69],[u,2.23,-2.69],.023)
   rod(steel,[u,2.23,-2.69],[u,2.23,-2.34],.023)
   rod(steel,[u,2.23,-2.34],[u,2.15,-2.34],.112)
   B(steel,u,.069,-2.04,.19,.021,.19)
   B(steel,u,2.22,-1.06,1.52,.043,.044)
   for(let k=0;k<6;k++)B(linen,u+.67-k*.074,1.21,-1.06+.039*(k%2),.088,1.97,.065)
  }
  rb(wall,48.22,.52,1.34,2.94,.89,.84)
  for(const u of [47.52,48.94]){
   B(white,u,.99,1.33,.94,.085,.58)
   B(steel,u,1.13,1.58,.056,.27,.053)
   B(blue,u,1.74,1.772,1.21,1.02,.055)
   B(cool,u,2.33,1.67,.91,.045,.074)
  }
  let stamp=-1
  return ()=>{
   if(stamp===s.roll?.length)return
   stamp=s.roll?.length
   for(const {i,ctx,tex,effects} of labels){
    const record=loss(s,names[i])
    effects.visible=!record
    ctx.fillStyle=record?'#111518':'#1d3442';ctx.fillRect(0,0,320,112)
    ctx.fillStyle=record?'#e9bf76':'#f2f5ef';ctx.font='bold 44px Arial'
    ctx.fillText(names[i].toUpperCase(),13,49)
    ctx.font='bold 24px monospace';ctx.fillText(record?'IN MEMORY  /  DAY '+record.day:'BERTH  '+String(i+1).padStart(2,'0'),14,91)
    tex.needsUpdate=true
   }
  }
 }
 function interior(room){
  B(medical?mat('terrazzo_tiles',0xe1efea):oak,x,.016,z,w,.036,d)
  return medical?clinic(room):barracks(room)
 }
 return {shell,interior}
}
