import {missionPlot} from './charts.mjs'

const links=[
 ['Cedar House','Site photograph',-1,'A witness last saw the missing civilian at the cedar house. Use the floor plan to locate the south entrance.'],
 ['Tomas Venn','First Light',3,'The rescued witness recognized Venn, a former freight dispatcher. He was at the house before the disappearance.'],
 ['Depot van','Never Happened',5,'A gate camera caught the same van on three quiet nights. The driver signed for a refrigerated shipment.'],
 ['Elena Wynn','Everybody Goes Home',6,'Interviews identified Wynn as a customs translator. She flagged a mismatch between the cargo and its paperwork.'],
 ['Dock 14','Night Watch',11,'The timestamp on the night ledger matches a container transfer on Dock 14. No consignee is listed.'],
 ['Marcus Orr','No Second Chances',12,'The warehouse invoices lead to Orr, the broker who owns both the van and the lease at Cedar House.']
]
export function leads(s){return links.map(([name,badge,k,note],i)=>({name,badge,note,i,known:k<0||s.earned.includes(k)}))}
export function dossier({sheet,s,brief,records},slot=0){
 const all=leads(s),a=all[slot],visible=all.filter(a=>a.known).length
 const review=i=>dossier({sheet,s,brief,records},i)
 const detail=a.known?a.note:'Earn “'+a.badge+'” in Cedar House to reveal this lead.'
 const img=a.known?'<div class="contact photo'+slot+'"></div>':'<div class=sealed>IDENTITY SEALED</div>'
 sheet(a.known?a.name:'Sealed lead',detail,[
 ['PREVIOUS',()=>review((slot+5)%6)],['NEXT',()=>review((slot+1)%6)],['DEPLOY',brief],['AWARDS',records]],
 '<div class="exhibit">'+img+'<div class="idline">INTELLIGENCE &nbsp; / &nbsp; '+(slot+1)+' OF 6 &nbsp; · &nbsp; '+visible+' OPEN</div></div>')
 document.body.classList.add('profile')
}
// Physical investigation board. All the detail on the cork sits on a single canvas.
export function board({T,put,B,dark,steel,hot,s,bx=-12.2,bz=-9.146}){
 let cv=document.createElement('canvas');cv.width=1536;cv.height=768
 let ctx=cv.getContext('2d'),tex=new T.CanvasTexture(cv)
 tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 const x=bx,z=bz
 B(dark,x,1.81,z,5.28,2.72,.094)
 B(steel,x,3.25,z+.15,5.5,.107,.421)
 B(hot,x,3.18,z+.283,4.76,.062,.095)
 put(new T.PlaneGeometry(5.15,2.575),new T.MeshBasicMaterial({map:tex}),x,1.81,z+.051)
 let img=new Image(),stamp=null
 const pins=[[258,340],[660,142],[712,518],[1129,124],[1246,493],[287,91]]
 function paint(force){
  if(!force&&stamp===s.earned.length)return
  stamp=s.earned.length
  let c=ctx,seed=2425
  function rnd(){seed=seed*48271%2147483647;return seed/2147483647}
  function rect(x,y,w,h,fill){c.fillStyle=fill;c.fillRect(x,y,w,h)}
  function type(t,x,y,font,color){c.fillStyle=color;c.font=font;c.fillText(t,x,y)}
  let g=c.createLinearGradient(0,0,0,768)
  g.addColorStop(0,'#6a6d60');g.addColorStop(1,'#242d2e');rect(0,0,1536,768,g)
  for(let i=0;i<80000;i++)rect(rnd()*1536,rnd()*768,1+rnd()*3,2,rnd()>.4?'#15151339':'#ebdfbc2b')
  for(let i=0;i<13;i++){
   c.save();c.translate(85+rnd()*1284,84+rnd()*473);c.rotate((rnd()-.5)*.36)
   rect(5,7,131,183,'#0004');rect(0,0,131,183,i%2?'#b4baad':'#d2cdb8')
   rect(12,14,71,6,'#394143')
   for(let i=0;i<15;i++)rect(12,33+i*9,36+rnd()*68,2,'#37404780')
   c.restore()
  }
  const cards=leads(s)
  const active=cards.filter(a=>a.known)
  for(let n=1;n<active.length;n++){
   const source=active[n-1].i,dest=active[n].i
   c.beginPath();c.moveTo(...pins[source]);c.lineTo(...pins[dest])
   c.shadowColor='#000b';c.shadowBlur=4;c.shadowOffsetY=4;c.strokeStyle='#ec2c20';c.lineWidth=7;c.stroke();c.shadowColor='transparent'
  }
  for(const a of cards){
   let [u,v]=pins[a.i];c.save();c.translate(u,v);c.rotate((rnd()-.5)*.17)
   c.shadowColor='#050b12c7';c.shadowBlur=11;c.shadowOffsetY=8
   rect(-111,-8,222,222,a.known?'#f8ebcf':'#9c9788');c.shadowColor='transparent'
   if(a.known&&img.naturalWidth){
    let d=img.naturalWidth/3
    c.drawImage(img,(a.i%3)*d+2,d*Math.floor(a.i/3)+2,d-4,d-4,-101,3,202,172)
   }else{
    rect(-100,3,200,171,'#283438')
    type(a.known?'SITE 01':'SEALED',-62,102,'bold 30px monospace','#909795')
   }
   type(a.known?a.name.toUpperCase():'FILE    0'+(a.i+1),-95,201,'bold 22px monospace','#181a19')
   for(let n=0;n<2;n++){c.fillStyle=n?'#eb452b':'#370c08';c.beginPath();c.arc(-n*3,4-n*4,11-n*2,0,7);c.fill()}
   c.restore()
  }
  rect(20,15,442,51,'#132428')
  type('BLACKLINE   /   CEDAR HOUSE',36,50,'bold 27px monospace','#fff9df')
  rect(1250,18,261,43,'#112024')
  type(active.length+' OF 6   ·   LINKED',1267,47,'bold 22px monospace','#ffcf83')
  tex.needsUpdate=true
 }
 img.onload=()=>paint(true);img.src='naval/case.webp';paint(true)
 return ()=>paint(false)
}
export function briefing({s,clockTxt,sheet,begin,brief,save,close,restore},focus=0,photo=false){
 const edit=(n,place)=>{s.team=Math.max(1,Math.min(12,s.team+n));save();brief(place,photo)}
 const rows=[
  ['PLAN MISSION',begin],['−',()=>edit(-1,1)],['TEAM '+s.team,()=>edit(s.team===6?6:6-s.team,2)],['+',()=>edit(1,3)],
  [s.hard?'HARDCORE':'STANDARD',()=>{s.hard=!s.hard;save();brief(4,photo)}],
  [photo?'FLOOR PLAN':'SITE PHOTO',()=>brief(5,!photo)],
  [s.infill,()=>{const arr=['LTV','HELICOPTER','CARGO PLANE'];s.infill=arr[(arr.indexOf(s.infill)+1)%3];save();brief(6,photo)}]]
 sheet('Cedar House','',rows, '<div class="recon"><canvas id="plot" '+(photo?'hidden':'')+'></canvas><div class="sitephoto contact photo0" '+(photo?'':'hidden')+'></div><div class="mapstamp">'+(photo?'REFERENCE IMAGE':'GROUND FLOOR')+'</div><div class="north">N</div><div class="ticks"></div><div id="switchView"></div></div>')
 if(typeof document==='undefined')return
 document.body.classList.add('orders')
 const panel=document.getElementById('sheet'),b=panel.querySelectorAll('#opts button')
 if(!b.length)return
 panel.querySelector('small').textContent='OP  01    /    HOSTAGE RESCUE'
 const info=panel.querySelector('p')
 info.innerHTML='<span>Find the civilian. Escort them to the <strong>south gate</strong>.</span><span class="risk">3 guards &nbsp; / &nbsp; '+leads(s).filter(a=>a.known).length+' of 6 leads</span>'
 const opt=panel.querySelector('#opts')
 function move(host,buttons){for(let i of buttons)host.append(b[i])}
 function row(label,cls,buttons){
  const line=document.createElement('div');line.className='setting '+cls
  line.innerHTML='<span>'+label+'</span>';move(line,buttons);opt.append(line)
 }
 row('Squad','count',[1,2,3])
 row('Transport','stage',[6]);row('Rules','level',[4])
 const line=document.createElement('div')
 line.className='submit';move(line,[0]);opt.append(line)
 b[1].setAttribute('aria-label','Remove operator')
 b[3].setAttribute('aria-label','Add operator')
 b[2].textContent=String(s.team).padStart(2,'0')
 b[2].setAttribute('aria-label','Team size '+s.team)
 b[4].title=s.hard?'Live orders locked. No pause.':'Pause and edit orders.'
 b[7].textContent='×';b[7].classList.add('dismiss');b[7].setAttribute('aria-label','Close');panel.append(b[7])
 move(panel.querySelector('#switchView'),[5])
 if(!photo)missionPlot(document.getElementById('plot'))
 restore(focus)
}
