import {manifest as voiceCatalog} from './recordings.mjs'
import {loaded,placed,retryLoad} from './loading.mjs'
import {locomotion} from './motion.mjs'
import {studio} from './studio.mjs'
import {appearance} from './outfit.mjs'
import {viewmodel} from './carbine.mjs'
import {xbox,bindings,assignButton,connected} from './pad.mjs'
import {unclaimed,collect,serviceSummary} from './service.mjs'
import {briefing} from './dossier.mjs'
import {buildPlan,liveRooms} from './mission-build.mjs'
import {renderTopDown} from './topdown.mjs'
import {PlanView,visionPolygon,pointInPolygon,fitView} from './planview.mjs'
import {missionCatalog} from './missions.mjs'
import {life} from './life.mjs'
import {dialogue} from './dialogue.mjs'
import {hub,kit,mapHTML} from './hub.mjs'
import {member} from './crew.mjs'
import {locationLabel} from './zone-label.mjs'
const hudZone=locationLabel()
import {airfield,districts,zone} from './airfield.mjs'
import {weather} from './weather.mjs'
import {station} from './station.mjs'
import {build,batch,condense,instance} from './material.mjs'
import {fixtures} from './fixtures.mjs'
import * as T from './three.module.min.js'
const $=id=>document.getElementById(id),PI=Math.PI,clamp=(x,a,b)=>Math.max(a,Math.min(x,b)),pad=n=>String(Math.floor(n)).padStart(2,'0'),pick=a=>a[Math.floor(Math.random()*a.length)]
let baseOps,drill=null,ready=false,focus=false,droneReturn=null,crewNumber=0
const boot=$('boot')
T.DefaultLoadingManager.onProgress=(url,n,total)=>$('prog').value=Math.min(.96,n/total)
$('clean').onclick=()=>document.body.classList.remove('clean')

const defaults={subtitles:true,voices:true,sec:17*3600+34*60,earned:[],runs:[],medals:0,rate:12,fov:98,quality:false,mode:0,hard:false,team:6,motion:0,bind:bindings()}
let s={...defaults};try{Object.assign(s,JSON.parse(localStorage.blackline1||'{}'))}catch{}

s.bind=bindings(s.bind)
function save(){try{localStorage.blackline1=JSON.stringify(s)}catch{}}
const scene=new T.Scene(),cam=new T.PerspectiveCamera(65,1,.045,245),r=new T.WebGLRenderer({canvas:$('view'),antialias:true,powerPreference:'high-performance'})
// Submit at most one outstanding frame when the GPU falls behind.
const gl=r.getContext()
let sync=null,lastSubmitted=0,slowFrames=0
function canDraw(t){
 if(!sync||!gl.clientWaitSync)return true
 const state=gl.clientWaitSync(sync,0,0)
 if(state===gl.TIMEOUT_EXPIRED&&t-lastSubmitted<2200)return false
 gl.deleteSync(sync);sync=null;return true
}
scene.background=new T.Color();scene.fog=new T.FogExp2(0xcca780,.013)
const base=new T.Group(),site=new T.Group();scene.add(base,site,cam);site.visible=false
let root=base,blocks=[],walls=[],spots=[],sun=new T.DirectionalLight(0xffdeb2,2.4),sky=new T.HemisphereLight(0xfff1dd,0x857668,1.8),lamp=new T.PointLight(0xffc277,20,14)
scene.add(sun,sky);lamp.position.set(-.844,2.7,-4.36);base.add(lamp)
let gunGroup;const skyTime=weather({scene,base,sun,sky,cam,r,s,lamp})
const cube=new T.BoxGeometry(),cyl=new T.CylinderGeometry(.5,.5,1,24),mats={},dark=0x182225,metal=0x485257,sand=0xb7a488,oak=0x784932,ivory=0xe2d9bc,olive=0x4d5743,amber=0xf8ae44
function mesh(g,c,x,y,z,w,h,d,p=root){let [geometry,m]=build(g,c,w,h,d,p,cube),o=new T.Mesh(geometry,m);o.castShadow=!m.transparent&&m.isMeshStandardMaterial&&h>.09&&Math.max(w,d)<25&&!p.userData.human&&p!==gunGroup;o.receiveShadow=!!m.isMeshStandardMaterial;o.position.set(x,y,z);o.scale.set(w,h,d);p.add(o);return o}
const box=(...a)=>mesh(cube,...a),round=(...a)=>mesh(cyl,...a)
function group(x,y,z,p=root){let o=new T.Group();o.position.set(x,y,z);p.add(o);return o}
function block(x,z,w,d,h=1,c=metal,y=0){let o=box(c,x,y+h/2,z,w,h,d);blocks.push({x,z,w,d,o,h});return o}
function sign(str,x,y,z,w,h,bg='#142428',fg='#f0dcaf',p=root,ang=0){
let cv=document.createElement('canvas');cv.width=512;cv.height=Math.max(48,Math.round(512*h/w));let ctx=cv.getContext('2d'),t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace
let o=mesh(new T.PlaneGeometry(),new T.MeshBasicMaterial({map:t}),x,y,z,w,h,1,p);o.rotation.y=ang
function draw(a){ctx.fillStyle=bg;ctx.fillRect(0,0,512,cv.height);ctx.globalAlpha=.16;ctx.fillStyle='#040f0f';for(let i=0;i<cv.height;i+=3)ctx.fillRect(0,i,512,1);ctx.globalAlpha=1;ctx.fillStyle=fg;ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='900 '+Math.min(cv.height*.68,780/a.length)+'px monospace';ctx.fillText(a,256,cv.height/2,490);t.needsUpdate=true}
draw(str);return draw}
function person(x,z,c){
const id=c===0x1d3044?'generaux':c===0x30b78c?'civ':c===0xc25a32?'guard':kit(s,crewNumber++)
return member(root,id,x,z,0,c===0x425a69?appearance(s,crewNumber-1):undefined)
}
function spot(x,z,name,fn,range=2.45){spots.push({x,z,name,fn,range})}
const glow=new T.MeshBasicMaterial({color:0xffde94}),glass=new T.MeshStandardMaterial({color:0x233b44,metalness:.25,roughness:.23})

const captain=person(0,-6.21,0x1d3044),truck=group(25,0,-4)
spot(0,-4.35,'CAPT GENERAUX',office,2.9)
spot(-4.4,-4.2,'INSPECT',()=>award(1))
let coins=[];for(let i=0;i<12;i++){let o=round(amber,4.56,1.22,-5.6+i*.22,.19,.045,.19);o.rotation.z=1.19;coins.push(o)}
spot(4.4,-4.4,'ARCHIVE',archive)
spot(3.72,-.26,'DUTY DESK',duty,1.86)
const wallClock=sign('00:00:00',1.84,1.944,-8.453,1.34,.314,'#0b1113','#ffb64e'),outClock=sign('00:00:00',3.67,3.025,1.431,2.19,.49,'#101717','#ffd27b')
spot(25,-4,'PICKUP',()=>award(0),4.61)
spot(0,5.04,'DIRECTORY',views,1.84)
const spawn=()=>({x:-5.1,z:20.4,yaw:.211})
let me=spawn(),mission=false,plan=false,live=false,paused=false,aim=false,night=false,px=0,py=0,joy=[0,0],pitch=.079,keys={},lastSec=-1,timer,near,clockTxt,hr,remap=-1,stickAim=[0,0],gp=[],padMode=false
function fmt(sec){return [sec/3600%24,sec/60%60,sec%60].map(pad).join(':')}
function clock(){
let n=Math.floor(s.sec);if(lastSec===n)return;lastSec=n;hr=n/3600%24;clockTxt=fmt(n);$('dial').textContent=clockTxt;wallClock(clockTxt);outClock(clockTxt)
let a=(hr-6)*PI/12,d=Math.sin(a),day=clamp((d+.18)*3.1,0,1),warm=clamp(1-Math.abs(d)*2.9,0,1)
skyTime.update(hr,mission)
captain.visible=(hr>=7&&hr<12)||(hr>=13&&hr<19);truck.visible=captain.visible&&!truck.userData?.pickupPending;lamp.intensity=day*5+19
coins.forEach((o,i)=>o.visible=i<s.medals)

if(n%5===0)save()}
function toast(t){clearTimeout(timer);$('msg').textContent=t;timer=setTimeout(()=>$('msg').textContent='',3200)}
const awards=[['Nice Truck','Inspect the blue pickup.'],['Sooner State','Find Oklahoma in the office.'],['Wrong Office','Visit the captain’s desk while he’s away.'],['First Light','Finish Cedar House.'],['Party of One','Deploy alone and rescue the hostage.'],['Never Happened','Extract without a confirmed detection.'],['Everybody Goes Home','Extract with zero fatalities.'],['The Architect','Finish entirely in command view.'],['Boots on the Ground','Finish without opening the map after launch.'],['Original Six','Bring all six operators home alive.'],['Unscathed','Finish without anyone taking a hit.'],['Night Watch','Finish a night deployment.'],['No Second Chances','Complete a hardcore run.'],['Double Shift','Complete five rescues.'],['Under a Minute','Extract in less than 60 seconds.'],['Full House','Complete a twelve-person rescue.']]
function award(i){if(!s.earned.includes(i)){s.earned.push(i);save();toast('AWARD   /   '+awards[i][0])}else toast(awards[i][0]+'  ·  Already earned')}
function close(){document.body.classList.remove('fieldMenu','fitting','directory','orders','profile','archive');focus=false;document.body.classList.remove('conversation');updateDraw=true;remap=-1;$('panel').hidden=true;keys={};joy=[0,0];$('nub').style.transform='';aim=false}
function btn(el,t,f,id){let b=document.createElement('button');b.textContent=t;if(id)b.id=id;b.onclick=f;el.append(b);return b}
let options=[],idx=0
function sheet(title,text,rows=[],extra=''){close();$('panel').hidden=false;$('sheet').innerHTML='<small>BLACKLINE   /   '+clockTxt+'</small><h2>'+title+'</h2><p>'+text+'</p><div class=row id=opts></div>'+extra;options=[];idx=0;for(let [t,f] of [...rows,['CLOSE',close]])options.push(btn($('opts'),t,f));options[0].classList.add('focus');$('sheet').scrollTop=0}
function records(){sheet('Service record',s.earned.length+' / '+awards.length+' awards   ·   '+s.medals+' coins presented   ·   '+s.runs.filter(a=>a.win).length+' rescues',[['AFTER ACTION',historyPage]],awards.map(([a,b],i)=>'<div class=item>'+(s.earned.includes(i)?'<b>◆ '+a+'</b>':'◇ '+a)+' &nbsp; '+b+'</div>').join(''))}
function historyPage(){sheet('After action','The ten most recent deployments on this device.',[['AWARDS',records]],s.runs.slice(-10).reverse().map(a=>'<div class=item>'+a.report+'</div>').join('')||'<p>No deployments yet.</p>')}
function archive(){
 sheet('Original six','Kestrel, Pike, Grit, Doc, Wire and West',[
  ['SERVICE RECORD',records],['AFTER ACTION',historyPage],['MEMORIAL',()=>baseOps.honors()]
 ],'<img class="teamPortrait" src="naval/original-six.jpg" alt="The original six operators on the flight line">')
 document.body.classList.add('archive')
}
function commendations(){
 const due=unclaimed(s,coins.length)
 if(!due)return []
 return [['RECEIVE '+due+' COIN'+(due>1?'S':''),()=>{
  const issued=collect(s,coins.length)
  lastSec=-1;clock();save();close()
  toast(issued+' challenge coin'+(issued===1?'':'s')+' received')
 }]]
}
function duty(){
 sheet('Duty desk','Open 24 hours · '+serviceSummary(s),[
  ...commendations(),['BRIEFING',deploy],['TEAM ROSTER',()=>baseOps.roster()],['LAST REPORT',historyPage],['SERVICE RECORD',records]
 ])
}
function office(){
 if(!captain.visible){
  award(2)
  sheet('Out of office','Captain Generaux returns at '+(hr>=12&&hr<13?'13:00':'07:00')+'. The duty desk can issue commendations and authorize deployment.',[
   ['DUTY DESK',duty],['BRIEFING',deploy],[hr>=12&&hr<13?'WAIT UNTIL 13:00':'WAIT UNTIL 07:00',()=>until(hr>=12&&hr<13?13:7)]
  ])
  return
 }
 const pending=commendations(),last=s.runs.at(-1)
 const message=pending.length?'“You earned these. Take a look at the display by the east wall.”':
  last?.lost?'“I’ve entered the losses in the record. We’ll review the report together.”':
  last?.win?'“The civilian is safe. Let’s go over the report.”':
  last?'“Let’s review what happened before we send anyone back.”':
  '“We have one civilian missing at Cedar House. Bring them back.”'
 sheet('Captain Generaux',message,[...pending,['BRIEFING',deploy],['RECORD',records],['LAST REPORT',historyPage]])
 focus=true;document.body.classList.add('conversation')
}
function until(h){s.sec+=((Math.round(h*3600)-s.sec%86400+86400)%86400)||86400;clock();save();close()}
function waitMenu(){sheet('Advance base time','The watch, command clocks, sun and duty roster share one clock. Time advances '+s.rate+'× while you explore.',[['GOLDEN HOUR',()=>until(17+34/60)],...[6,9,13,18,22].map(h=>[pad(h)+':00',()=>until(h)]),['+1 HOUR',()=>{s.sec+=3600;clock();save();close()}],['RATE '+s.rate+'×',()=>{s.rate=({1:12,12:60,60:1})[s.rate];save();waitMenu()}]])}
function toggle(k,f){s[k]=!s[k];save();resize();f()}
function travel(name){
 const entry=districts.find(a=>a[0]===name)
 if(!entry)return
 const [,x,z,yaw,el]=entry
 home();Object.assign(me,{x,z,yaw});pitch=el
}
function views(){
 sheet('Base map','<strong>◆</strong> Your position   ·   Select to travel',[
 ...districts.map(([title],i)=>[String(i+1).padStart(2,'0')+'  '+title,()=>travel(title)]),
 [droneReturn?'LAND':'FLY DRONE',drone]
 ],mapHTML(me))
 document.body.classList.add('directory')
 const pins=$('sheet').querySelectorAll('[data-loc]')
 for(const [i,a] of Array.from(pins).entries()){
  a.onclick=options[i].onclick
  const highlight=()=>pins.forEach((p,j)=>p.classList.toggle('selected',i===j))
  a.onpointerenter=options[i].onpointerenter=options[i].onfocus=highlight
 }
 options[0].onfocus?.()
}
function graphics(){sheet('Graphics', (avgFps?avgFps+' FPS  ·  ':'')+r.domElement.width+' × '+r.domElement.height+'  ·  '+(s.quality?'Quality, 60 FPS target':'Performance, 60 FPS target')+'<br>Resolution adjusts with frame rate. Reflections follow movement. Low uses a smaller mirror pass. Dry pavement skips it.',[
 [s.quality?'QUALITY  ✓':'QUALITY',()=>{s.quality=true;save();resize();graphics()}],
 [!s.quality?'PERFORMANCE  ✓':'PERFORMANCE',()=>{s.quality=false;save();resize();graphics()}],
 [s.lite?'REFLECTIONS  LOW':'REFLECTIONS  FULL',()=>toggle('lite',graphics)],
 [s.dry?'DRY APRON':'WET APRON',()=>toggle('dry',graphics)],
 ['BACK',settings]])}
function settings(){document.body.classList.remove("clean");sheet('Field menu',mission?'Cedar House · '+(s.hard?'Hardcore · clock running':'Mission paused'):zone(me.x,me.z)+'   /   DAY '+pad(1+s.sec/86400),[...(!mission?[['DEPLOY',deploy],['BASE MAP',views],[droneReturn?'LAND':'FLY DRONE',drone],['WAIT',waitMenu],['HIDE HUD',()=>{close();document.body.classList.add('clean')}],['HQ PLAZA',home]]:[['ABORT',()=>finish(false,'Withdrawn')]]),['FOV '+s.fov,()=>{s.fov=s.fov>=120?80:Math.min(120,s.fov+5);save();settings()}],['GRAPHICS',graphics],[s.motion?'TACTICAL':'DYNAMIC',()=>toggle('motion',settings)],['CONTROLS',bindPage],['SUBTITLES '+(s.subtitles?'ON':'OFF'),()=>toggle('subtitles',settings)],[voiceCatalog.recorded.length?'VOICES '+(s.voices?'ON':'OFF'):'VOICES  ·  CAPTIONS ONLY',()=>toggle('voices',settings)],['AWARDS',records]]);document.body.classList.add('fieldMenu')}
let labels=['Jump','Crouch','Interact / reload','Switch operator','Nonlethal','Fire','Menu','Map','Sprint','Aim toggle','Watch','Night vision','Previous','Next','Hold aim','Trigger fire']
function bindPage(){sheet('Xbox controls','Move with LS, look with RS. Hold '+(xbox[s.bind[14]]||'Guide')+' to aim. Press '+(xbox[s.bind[15]]||'Guide')+' to fire. Select an action, then press a controller button to reassign. In command view use '+xbox[s.bind[0]]+' to place a waypoint, '+xbox[s.bind[2]]+' to start, '+xbox[s.bind[1]]+' to take control and '+xbox[s.bind[4]]+'/'+xbox[s.bind[5]]+' to cycle operators.',[...labels.map((a,i)=>[a+' · '+(xbox[s.bind[i]]||'Guide'),()=>{remap=i;$('sheet').querySelector('p').textContent='Press a button for '+a}]),['RESET',()=>{s.bind=bindings();save();bindPage()}]])}
function brief(place=0,photo=false){
 briefing({s,clockTxt,sheet,begin,brief,save,close,restore(n){
  if(!Number.isInteger(n)||!options[n])return
  options[idx].classList.remove('focus')
  idx=n;options[idx].classList.add('focus')
 }},place,photo)
}
// Mission select: the deploy front door. Cedar House keeps its own
// authored briefing; generated operations come from the catalog
// (missions.mjs), which only ever lists layouts that passed POST
// inside the generator. Fresh seeds every visit, so hostile
// placement, objective and intel are re-rolled per the vision's
// never-set rule. The playable filter keeps single-floor missions
// with a hostage to rescue: the V4 simulation is single-plane, and
// a multi-floor dataset cannot be built truthfully yet (scaffold
// log). Choosing an operation opens its briefing; PLAN MISSION
// builds the site and lands on the top-down plan (map-first).
function deploy(){
 const tiers=['tiny','small','small','medium','medium','large','largest']
 const diffs=['easy','standard','hard','standard','hardcore','standard','hard']
 const reqs=tiers.map((tier,i)=>({tier,difficulty:diffs[i],seed:1+Math.floor(Math.random()*9999)}))
 const cat=missionCatalog(reqs).filter(d=>d.floors===1&&d.hostages>=1&&d.hostiles>=1)
 const edit=n=>{s.team=Math.max(1,Math.min(12,s.team+n));save();deploy()}
 sheet('Mission select','One authored operation, or a generated one. A generated layout is POST-checked before it can be listed here. Intel reports what the briefing believes, which is not always what is true.',[
  ['01 · CEDAR HOUSE',()=>brief()],
  ...cat.map(d=>[d.tier.toUpperCase()+' · '+d.difficulty.toUpperCase()+' · '+d.rooms+' ROOMS',()=>genBrief(d)]),
  ['TEAM '+s.team+' −',()=>edit(-1)],['TEAM +',()=>edit(1)]
 ])
}
function genBrief(d){
 const intel=d.layout.intel,roomName=id=>d.layout.rooms.find(r=>r.id===id)?.name||'unknown'
 const edit=n=>{s.team=Math.max(1,Math.min(12,s.team+n));save();genBrief(d)}
 sheet('Generated operation',
  d.tier.toUpperCase()+' property · '+d.rooms+' rooms · single floor<br>'+
  'Intel confidence '+(intel?(intel.confidence==='unknown'?'UNKNOWN':intel.confidence+'%'):'—')+
  ' · Hostiles reported: '+(intel&&intel.reportedHostiles!=null?intel.reportedHostiles:'unknown')+
  '<br>Objective reported in: '+roomName(intel?.reportedObjectiveRoom)+
  '<br>Hostages: '+d.hostages+' · Find the hostage, escort them back to the extraction point at the entry.',
  [['PLAN MISSION',()=>begin(d)],['−',()=>edit(-1)],['TEAM '+s.team,()=>edit(0)],['+',()=>edit(1)],
   [s.hard?'HARDCORE':'STANDARD',()=>{s.hard=!s.hard;save();genBrief(d)}],['ALL OPERATIONS',deploy]])
}
$('time').onclick=waitMenu;$('menu').onclick=settings;$('record').onclick=records;$('watch').onclick=()=>$('watch').classList.toggle('big')
let scaleLimit=1, scaleFloor=.84, sampleTime=0,samples=0,avgFps=0,updateDraw=true
function renderScale(){
 let cap=Math.sqrt((s.quality?1700000:1040000)/(innerWidth*innerHeight))
 let ratio=Math.min(devicePixelRatio,s.quality?2:1.34,cap)
 // Quality may step down to 1.5 when the frame budget fails, never below it.
 scaleFloor=!s.quality?.72:ratio>1.5?1.5/ratio:.84
 r.setPixelRatio(ratio*scaleLimit);updateDraw=true
}
function adapt(dt){
 if(!ready||!dt||document.hidden)return
 if(dt>.18){slowFrames=Math.min(5,slowFrames+1);if(slowFrames>=3&&scaleLimit>.84){scaleLimit=Math.max(.84,scaleFloor);renderScale()}}
 else slowFrames=Math.max(slowFrames-1,0)
 sampleTime+=dt;samples++
 if(sampleTime<1.5)return
 avgFps=Math.round(samples/sampleTime);samples=sampleTime=0
 let prev=scaleLimit
 if(avgFps<(s.quality?26:43))scaleLimit=Math.max(scaleFloor,scaleLimit-(avgFps<22?.18:.085))
 else if(avgFps>=(s.quality?30:59))scaleLimit=Math.min(1,scaleLimit+.05)
 if(prev!==scaleLimit)renderScale()
}
function resize(){let vw=$('view').clientWidth||innerWidth,vh=$('view').clientHeight||innerHeight;r.setSize(vw,vh,false);scaleLimit=1;renderScale();cam.aspect=vw/vh;cam.updateProjectionMatrix();$('map').width=innerWidth*2;$('map').height=innerHeight*2}
onresize=resize;if(window.visualViewport)visualViewport.addEventListener('resize',resize);resize()
$('view').addEventListener('webglcontextlost',()=>{sync=null;toast('Graphics paused · waiting for recovery')})
$('view').addEventListener('webglcontextrestored',()=>{resize();r.shadowMap.needsUpdate=true})

let squad=[],enemies=[],host,esc,elapsed,alarm,hurt,usedMap,usedFPS,lock,halt,playerTool,nvg,reload,run,crouch,jump=0,vel=0,lastShot=0,face=0,gun=group(.24,-.24,-.52,cam),exitZ=8.5
// Generated-mission state (overnight scaffold): the descriptor being
// played, its build plan, and the generalised routing/bounds/exit the
// simulation reads. All null on Cedar House and at the FOB, where the
// original hard-coded values apply unchanged.
let genDesc=null,genPlan=null,routeNodes=null,mBox=null,exitPoint=null,bystanders=[],seenRooms=new Set(),tdView=null
gunGroup=gun
const poseWeapon=viewmodel(gun)
gun.visible=false
const roles=['Lead','Point','Breacher','Medic','Tech','Support']

import {GLTFLoader} from './gltf.js'
const models=new Map(),loader=new GLTFLoader(),fixedProps=[]
function prop(parent,n,x,y,z,w,angle=0){
if(!models.has(n))models.set(n,retryLoad(loader,n+'/model.gltf').then(g=>condense(g.scene)))
placed(models.get(n).then(src=>{
let item=src.clone(),wrap=group(x,y,z,parent);wrap.add(item);wrap.name=n
if(!ready)fixedProps.push(wrap)
if(n==='modern_arm_chair_01')item.traverse(o=>{
 if(o.material?.name!=='modern_arm_chair_01_pillow')return
 // Compress the seat, preserving its piped edge, frame and backrest.
 const g=o.geometry=o.geometry.clone(),v=g.attributes.position
 for(let i=0;i<v.count;i++){
  const u=(v.getX(i)+.028)/.244,w=(v.getZ(i)+.066)/.269
  const weight=Math.exp(-u*u-w*w)*T.MathUtils.smoothstep(v.getY(i),.37,.49)
  v.setY(i,v.getY(i)-.031*weight)
 }
 g.computeVertexNormals()
})
let bounds=new T.Box3().setFromObject(item),sz=bounds.getSize(new T.Vector3()),ctr=bounds.getCenter(new T.Vector3())
item.position.sub(new T.Vector3(ctr.x,bounds.min.y,ctr.z));wrap.scale.setScalar(w/Math.max(sz.x,sz.z,sz.y));wrap.rotation.y=angle
item.traverse(m=>{if(m.isMesh){m.receiveShadow=true;m.castShadow=w>1.18;m.material.envMapIntensity=.25}})
r.shadowMap.needsUpdate=true
}).catch(error=>{models.delete(n);console.error('Prop skipped:',n,error.message||error)}))}
const fly=station({s,base,scene,r,blocks,prop,group,skyTime,truck,cam,captain,coins})
skyTime.prepare()
const crewTick=airfield({base,blocks,cam,captain,r,truck,spot,brief:deploy,records,waitMenu,drone,group,s})
const residents=life({base,blocks,cam,s,report:rangeReport})
const chatter=dialogue({s,people:residents.people,crew:crewTick.staff,cam,blocks,getAudio:()=>audio})
const fitting=studio(r,s)
function focusUniform(id,slot,selected){
 document.body.classList.add('fitting')
 options[idx].classList.remove('focus')
 idx=selected;options[idx].classList.add('focus')
 for(const b of options)b.classList.toggle('picked',b.textContent.includes('✓'))
 fitting.open(id,slot,$('turntable'))
}
baseOps=hub({s,sheet,save,clock,close,toast,spot,waitMenu,brief:deploy,records,historyPage,roles,drone,travel,focusUniform,shooting(){
 travel('RANGE');base.userData.plates.reset();drill={shots:0,hits:new Set()};gun.visible=true;actions()
}})
function steelPing(){
 if(audio?.state!=='running')return
 for(const [hz,volume,decay] of [[1140,.095,.64],[2098,.049,.37],[3282,.022,.19]]){
  const osc=audio.createOscillator(),gain=audio.createGain(),start=audio.currentTime+.04
  osc.frequency.value=hz
  gain.gain.setValueAtTime(volume,start)
  gain.gain.exponentialRampToValueAtTime(.0001,start+decay)
  osc.connect(gain);gain.connect(audio.destination);osc.start(start);osc.stop(start+decay)
 }
}
function rangeShot(){
 if(!drill||performance.now()-lastShot<190)return
 lastShot=performance.now();drill.shots++;rangeReport(me)
 const plate=base.userData.plates.shoot(cam.position,me.yaw,pitch)
 const ok=!!plate
 if(ok){
  drill.hits.add(plate.i)
  steelPing()
 }
 toast(ok?'HIT   /   '+drill.hits.size+' OF 5':'MISS')
 if(drill.shots===10||drill.hits.size===5)endPractice()
}
function endPractice(){
 const score=drill.hits.size,n=drill.shots
 s.rangeBest=Math.max(s.rangeBest||0,score);save()
 travel('RANGE')
 sheet('Range report',score+(score===1?' plate':' plates')+' hit in '+n+(n===1?' shot.':' shots.')+' Best   '+s.rangeBest+' / 5.',[['RETRY',()=>{close();base.userData.plates.reset();drill={shots:0,hits:new Set()};gun.visible=true;actions()}],['BASE MAP',views]])
}

function drone(){
 if(drill)home();close()
 if(droneReturn){({me,pitch}=droneReturn);droneReturn=null}
 else{
  droneReturn={me,pitch};me={x:-10,z:42,yaw:.216};pitch=-.628;run=false;crouch=false
 }
 actions()
}

function furnish(){
box(0xb7a488,0,3.13,-1,16.6,.25,14.64)
box(oak,0,2.66,6,4.1,.7,.25);box(oak,0,2.66,-1,4.1,.7,.25)
for(let b of walls)if(b.h===3){box(0x462f24,b.x,.102,b.z,b.w+.09,.2,b.d+.09);box(0x462f24,b.x,2.91,b.z,b.w+.095,.19,b.d+.095)}
for(let i of [-1,1]){
for(let z of [6,-1])box(oak,i*1.96,1.22,z,.14,2.44,.31)
prop(site,'industrial_caged_sconce',i*2.21,1.83,6.25,.51)
prop(site,'sofa_03',i*5.65,.014,5.22,2.9,PI)
prop(site,'cardboard_box_01',i*5,.92,-6,.62,.82)
prop(site,'desk_lamp_arm_01',i*6,.98,1.5,.52,i*.9)
for(let z of [2.7,-4.5]){let light=new T.PointLight(0xffd398,10,7);light.position.set(i*3.8,2.57,z);site.add(light);box(glow,i*3.8,2.95,z,.57,.069,.57)}
for(let j=0;j<2;j++){let x=i*(3.85+j*2.34);box(oak,x,1.66,6.15,1.95,1.57,.08);box(glass,x,1.66,6.21,1.8,1.39,.05);for(let k=0;k<10;k++)box(0x534638,x,1.06+k*.13,6.25,1.79,.07,.045).rotation.x=-.3;box(oak,x,.89,6.22,2,.1,.23)}
}
prop(site,'power_box_01',-7.36,1.37,6.31,.76)
}

function begin(descriptor){
const gen=descriptor&&descriptor.layout?descriptor:null
drill=null;base.userData?.range?.(-1);document.body.classList.remove('clean');crewNumber=0;droneReturn=null;
close();mission=plan=true;$('time').hidden=true;$('watch').classList.remove('big');live=paused=aim=nvg=run=crouch=esc=alarm=hurt=usedMap=usedFPS=false;elapsed=reload=jump=vel=pitch=0;night=hr<6||hr>=19;playerTool=!s.rifle;root=site;site.visible=true;base.visible=false;site.traverse(o=>{o.release?.();if(o.userData.merged)o.geometry.dispose();if(o.material?.isMeshBasicMaterial&&o.geometry.type==="PlaneGeometry"){o.material.map.dispose();o.material.dispose();o.geometry.dispose()}});site.clear();walls=[];halt='';lock=null
genDesc=gen;genPlan=gen?buildPlan(gen.layout):null;routeNodes=genPlan?genPlan.nodes:null;mBox=genPlan?genPlan.bounds:null;exitPoint=genPlan?genPlan.extraction:null;bystanders=[];seenRooms=new Set();tdView=null
function wall(x,z,w,d,h=3,c=0xac9b81){walls.push({x,z,w,d,h,o:box(c,x,h/2,z,w,h,d)})}
if(genPlan){
 // Generated mission: the site is built entirely from the build plan
 // (mission-build.mjs) of a layout that already passed POST inside
 // the generator. Ground slab, walls with real door gaps, furniture
 // blocks, occupants at their dataset points, squad at the entry.
 const P=genPlan
 box(0x605f50,P.ground.x,-.12,P.ground.z,P.ground.w,.22,P.ground.d)
 for(const w of P.walls)wall(w.x,w.z,w.w,w.d)
 for(const b of P.blocks)walls.push({x:b.x,z:b.z,w:b.w,d:b.d,h:b.h,o:box(b.h>2?0x6b5a44:oak,b.x,b.h/2,b.z,b.w,b.h,b.d)})
 host=person(P.host.x,P.host.z,0x30b78c);host.userData={x:P.host.x,z:P.host.z}
 enemies=P.enemies.map(e=>({x:e.x,z:e.z,obj:person(e.x,e.z,0xc25a32),dead:false,down:false,notice:0,cd:1.4}))
 bystanders=P.bystanders.map(b=>({x:b.x,z:b.z,yaw:0,kind:b.kind,obj:person(b.x,b.z,0x30b78c)}))
 // Spawn points come from the plan: legalised, exterior-only spots
 // stepping out from the entry door (a fixed lateral formation can
 // land an operator inside a neighbouring wing, e.g. the garage
 // beside a house entry).
 squad=Array.from({length:s.team},(_,i)=>{let x=P.spawns[i].x,z=P.spawns[i].z;return {x,z,yaw:0,obj:person(x,z,0x425a69),hp:100,armor:40,ammo:24,path:[],i}})
}else{
box(0x605f50,0,-.12,0,45,.22,45);box(0x807562,0,.002,-1,16,.02,14)
for(let i of [-1,1]){wall(i*8,-1,.25,14);wall(i*5,6,6,.24);wall(i*5,-1,6,.22);wall(i*3,-5.55,.2,4.9);wall(i*6,1.5,1.8,1,.97,oak);wall(i*5,-6,1.7,1.1,.9,oak)}
for(const j of [-1,1]){
 walls.push({x:j*5.65,z:5.22,w:2.9,d:.982,h:1.18,o:site})
 for(const z of [6,-1])walls.push({x:j*1.96,z,w:.14,d:.31,h:2.44,o:site})
}
wall(0,-8,16,.26);sign('CEDAR   /   01',0,2,-7.85,2.8,.6)
for(let j=-4;j<=4;j++)box(amber,j*.64,.027,9,.32,.02,1.4)
let pos=pick([[-6,-3],[6,-3],[0,-6],[-4,3.8],[4,3.8]])
host=person(...pos,0x30b78c);host.userData={x:pos[0],z:pos[1]};enemies=[[-5,-4.7],[5,-4.7],[pick([-2,2]),1.1]].map(([x,z])=>({x,z,obj:person(x,z,0xc25a32),dead:false,down:false,notice:0,cd:1.4}))
squad=Array.from({length:s.team},(_,i)=>{let x=([-.59,.59,-1.77,1.77,-2.95,2.95])[i%6],z=8+Math.floor(i/6)*1.3;return {x,z,yaw:0,obj:person(x,z,0x425a69),hp:100,armor:40,ammo:24,path:[],i}})
furnish()
}
batch(site);for(let a of [...squad,...enemies])batch(a.obj);batch(host);for(let b of bystanders)batch(b.obj);me=squad[0];lastSec=-1;clock();showPlan()
}
function showPlan(){plan=true;gun.visible=false;if(!live&&$('map').hidden)planFogFresh=true;$('map').hidden=false;$('hud').hidden=true;$('plan').hidden=false;$('ptimer').hidden=$('pop').hidden=false;let p=$('plan');p.innerHTML='';if(!live)btn(p,'LAUNCH',launch);else if(!s.hard)btn(p,paused?'RESUME':'PAUSE',()=>{paused=!paused;showPlan()});btn(p,'◀',()=>cycle(-1));btn(p,'OP '+(me.i+1),()=>cycle(1));if(!live||!s.hard)btn(p,'CLEAR',()=>me.path=[]);btn(p,'FIRST PERSON',fps);btn(p,'MENU',settings)}
function launch(){live=true;paused=false;showPlan()}
function fps(){if(!mission)return;live=usedFPS=true;plan=paused=false;pitch=0;$('map').hidden=true;$('hud').hidden=false;$('plan').hidden=true;$('ptimer').hidden=$('pop').hidden=true;gun.visible=true;actions()}
function cycle(delta){if(!mission)return;let i=me.i;do{i=(i+delta+squad.length)%squad.length}while(squad[i].hp<=0&&i!==me.i);me=squad[i];reload=0;if(plan)showPlan()}
function home(){drill=null;base.userData?.range?.(-1);droneReturn=null;$('time').hidden=false;mission=plan=live=nvg=aim=run=crouch=false;jump=vel=0;pitch=.079;genDesc=genPlan=routeNodes=mBox=exitPoint=null;bystanders=[];seenRooms=new Set();tdView=null;root=base;base.visible=true;site.visible=gun.visible=false;me=spawn();$('map').hidden=$('plan').hidden=$('ptimer').hidden=$('pop').hidden=true;$('hud').hidden=false;close();actions();lastSec=-1;clock()}
function finish(win,why){baseOps?.log(squad);let before=s.earned.length,report=(win?'RESCUED':why)+' · '+fmt(elapsed)+' · '+squad.filter(a=>a.hp>0).length+'/'+squad.length+' returned · '+(halt||'No alert')
s.runs.push({win,report,lost:squad.some(a=>a.hp<=0),quiet:!alarm});if(win)[true,squad.length===1,!alarm,!enemies.some(e=>e.dead)&&squad.every(a=>a.hp>0),!usedFPS,!usedMap,squad.length===6&&squad.every(a=>a.hp>0),!hurt,night,s.hard,s.runs.filter(a=>a.win).length>=5,elapsed<60,squad.length===12].forEach((v,i)=>v&&award(i+3))
save();home();toast('');sheet('After action',report+'<br>'+s.earned.slice(before).map(i=>'◆ '+awards[i][0]).join('<br>'),[['REDEPLOY',deploy],['SERVICE RECORD',records]])}
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
// Sweep a padded footprint through each obstacle's local frame. Rendering
// distance never changes static geometry. Staff and the captain's truck leave.
function blocked(b){
 return !mission&&(b.o===truck||b.o.userData?.human)&&!b.o.visible
}
function free(x,z,radius=.28){
 const lane=!mission&&x>48.48&&x<61.52&&z< -26&&z> -128.4
 if(!lane&&(mission&&mBox?(x<=mBox.minX||x>=mBox.maxX||z<=mBox.minZ||z>=mBox.maxZ):(Math.abs(x)>=(mission?11:65.38)||Math.abs(z)>=(mission?11:53.38))))return false
 if(!mission&&droneReturn)return true
 for(const b of mission?walls:blocks){
  if(blocked(b))continue
  let dx=x-b.x,dz=z-b.z
  if(b.s)[dx,dz]=[dx*b.c-dz*b.s,dx*b.s+dz*b.c]
  if(Math.abs(dx)<b.w/2+radius&&Math.abs(dz)<b.d/2+radius)return false
 }
 return true
}
function clearance(a,x,z,radius=.28){
 let fraction=1
 for(const b of mission?walls:blocks){
  let dx=a.x-b.x,dz=a.z-b.z,u=x,v=z
  const w=b.w*.5+radius,d=b.d*.5+radius
  if(!b.s&&(Math.abs(dx)>w+Math.abs(x)||Math.abs(dz)>d+Math.abs(z)))continue
  if(blocked(b))continue
  if(b.s){
   u=x*b.c-z*b.s;v=x*b.s+z*b.c
   const local=dx*b.c-dz*b.s
   dz=dx*b.s+dz*b.c;dx=local
  }
  if((!u&&Math.abs(dx)>=w)||(!v&&Math.abs(dz)>=d))continue
  const tx=u?(-Math.sign(u)*w-dx)/u:-Infinity,tz=v?(-Math.sign(v)*d-dz)/v:-Infinity
  const endX=u?(Math.sign(u)*w-dx)/u:Infinity,endZ=v?(Math.sign(v)*d-dz)/v:Infinity
  const enter=Math.max(tx,tz),leave=Math.min(endX,endZ)
  if(enter>=0&&enter<leave&&enter<fraction)fraction=enter
 }
 return fraction
}
function move(a,x,z){
 if(!x&&!z)return
 const flight=!mission&&droneReturn
 // Resolve short stretches in order so diagonal input slides along the wall.
 const count=flight?1:Math.ceil(Math.hypot(x,z)/.22)
 x/=count;z/=count
 for(let i=0;i<count;i++){
  if(x){
   const t=flight?1:clearance(a,x,0),nx=a.x+x*(t<1?Math.max(0,t-.0001):1)
   if(free(nx,a.z))a.x=nx
  }
  if(z){
   const t=flight?1:clearance(a,0,z),nz=a.z+z*(t<1?Math.max(0,t-.0001):1)
   if(free(a.x,nz))a.z=nz
  }
 }
}
function visible(a,b){let k=Math.ceil(dist(a,b)*9);for(let j=1;j<k;j++){let t=j/k;if(!free(a.x+(b.x-a.x)*t,a.z+(b.z-a.z)*t,0))return false}return true}
function towards(a,b,v){let d=dist(a,b)||1,dx=b.x-a.x,dz=b.z-a.z;move(a,dx/d*Math.min(d,v),dz/d*Math.min(d,v));a.yaw=Math.atan2(dx,-dz)}
function knock(e,lethal){e.down=true;e.dead=lethal;e.obj.rotation.x=-1.4;e.obj.position.y=.22}
function shoot(){if(drill)return rangeShot();if(!mission||plan||reload||performance.now()-lastShot<260)return;if(!me.ammo)return interact();lastShot=performance.now();me.ammo--;tone(me,playerTool?610:105);let e=enemies.filter(a=>!a.down&&visible(me,a)&&dist(me,a)<(playerTool?8:23)&&Math.abs(Math.atan2(Math.sin(Math.atan2(a.x-me.x,me.z-a.z)-me.yaw),Math.cos(Math.atan2(a.x-me.x,me.z-a.z)-me.yaw)))<.065+.34/dist(me,a)&&Math.abs(pitch-Math.atan2(1.22-cam.position.y,dist(me,a)))<.05+.8/dist(me,a)).sort((a,b)=>dist(me,a)-dist(me,b))[0];if(e){knock(e,!playerTool);toast(playerTool?'Subdued':'Hostile down')}}
function interact(){if(drill)return rangeShot();if(droneReturn)return drone();if(!mission){if(near)near.fn();else views();return}if(!reload&&me.ammo<24)reload=1.2}
function segment(a,b){
let n=Math.ceil(dist(a,b)*10)
for(let i=1;i<=n;i++)if(!free(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n))return false
return true}
const CEDAR_NODES=[[0,7],[0,4],[0,0],[0,-2.1],[-4,-2.1],[4,-2.1],[-5,4],[5,4],[-9,7],[9,7],[-9,-9],[9,-9],[-4,-7],[4,-7],[-7.4,-4],[7.4,-4]].map(([x,z])=>({x,z}))
function route(a,b){
if(segment(a,b))return [b]
const nodes=[a,b,...(routeNodes||CEDAR_NODES)]
let q=[[a]],seen=new Set([a])
for(let chain of q){let cur=chain.at(-1)
for(let n of nodes)if(!seen.has(n)&&segment(cur,n)){if(n===b)return [...chain.slice(1),b];seen.add(n);q.push([...chain,n])}}
return []}
function addPoint(b){if(!free(b.x,b.z))return;let next=route(me.path.at(-1)||me,b);me.path.push(...next)}
function sim(dt){
elapsed+=dt;if(plan)usedMap=true
for(let a of squad){if(a.hp<=0)continue;if((a!==me||plan)&&a.path.length){let b=a.path[0];towards(a,b,dt*3.4);if(dist(a,b)<.25)a.path.shift()}
a.obj.visible=plan||a!==me;a.obj.position.set(a.x,0,a.z);a.obj.rotation.y=PI-a.yaw
if(!esc&&dist(a,host.userData)<1.62&&visible(a,host.userData)){esc=a;toast('Civilian following OP '+(1+a.i)+' · Return south')}}
for(let e of enemies){if(e.down)continue;let a=squad.filter(a=>a.hp>0&&dist(a,e)<(night?5:7.4)&&visible(e,a)).sort((a,b)=>dist(a,e)-dist(b,e))[0];e.notice=clamp(e.notice+dt*(a?1/1.75:-.52),0,1);if(!a)continue;e.obj.rotation.y=Math.atan2(a.x-e.x,a.z-e.z)
if(e.notice===1){if(!alarm){alarm=true;halt='Detected at '+fmt(elapsed)}e.cd-=dt;if(e.cd<=0){tone(e,115);e.cd=1.7;hurt=true;if(a.armor)a.armor=Math.max(0,a.armor-20);else a.hp-=25;if(a.hp<=0){a.obj.rotation.x=1.55;a.obj.visible=true;if(esc===a)esc=false;if(!squad.some(t=>t.hp>0))return finish(false,'Team lost');if(a===me)cycle(1)}}}}
if(esc){let h=host.userData;if(dist(h,esc)>1)towards(h,route(h,esc)[0]||esc,dt*4.4);host.position.set(h.x,0,h.z);host.rotation.y=PI-(h.yaw||0);if(genPlan?(dist(esc,exitPoint)<2.4&&dist(h,exitPoint)<3):(Math.abs(esc.x)<3.3&&esc.z>=exitZ&&h.z>7&&Math.abs(h.x)<3.5))return finish(true)}
for(let b of bystanders){if(b.kind==='hostage'&&esc&&dist(b,host.userData)>1.2)towards(b,host.userData,dt*4.2);b.obj.position.set(b.x,0,b.z);b.obj.rotation.y=PI-(b.yaw||0)}
}
let audio
let rangeNoise
function rangeReport(a){
 if(!audio||audio.state!=='running'||dist(a,me)>26)return
 if(!rangeNoise){
  rangeNoise=audio.createBuffer(1,Math.floor(audio.sampleRate*.39),audio.sampleRate)
  const samples=rangeNoise.getChannelData(0)
  let low=0
  for(let i=0;i<samples.length;i++){
   const t=i/audio.sampleRate,n=Math.random()*2-1
   low=low*.89+n*.11
   samples[i]=n*Math.exp(-125*t)+low*2.8*Math.exp(-16*t)
    +.21*Math.sin(t*610)*Math.exp(-34*t)+(t>.087?.24*low*Math.exp(-12*(t-.087)):0)
  }
 }
 const src=audio.createBufferSource(),gain=audio.createGain(),pan=audio.createStereoPanner()
 const d=dist(a,me)
 src.buffer=rangeNoise
 src.playbackRate.value=.94+.1*Math.random()
 gain.gain.value=.28/(1+d*.32)
 pan.pan.value=clamp(((a.x-me.x)*Math.cos(me.yaw)+(a.z-me.z)*Math.sin(me.yaw))/(d||1),-1,1)
 src.connect(gain).connect(pan).connect(audio.destination)
 src.start()
}
function tone(a,f){if(!audio)return;let o=audio.createOscillator(),g=audio.createGain(),p=audio.createStereoPanner();p.pan.value=clamp(((a.x-me.x)*Math.cos(me.yaw)+(a.z-me.z)*Math.sin(me.yaw))/(dist(a,me)||1),-1,1);o.frequency.value=f;g.gain.value=.1;g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.24);o.connect(g).connect(p).connect(audio.destination);o.start();o.stop(audio.currentTime+.25)}
function scale(){return Math.min((innerHeight-58)/23,innerWidth/34)}
let cursor={x:0,z:0},drawing=false,lastTap=0
// Top-down planning view, rebuilt Dec 22, 2026: the plan is the
// actual built 3D site rendered from above (planview.mjs), not a 2D
// schematic. Visibility follows the Dec 21 three-level spec: in view
// full colour, previously seen desaturated grey, never seen near-black
// with the layout readable through it. Vision cones are raycast
// against the real wall boxes; people render only while observed.
// The previous 2D schematic survives below as drawPlan2D /
// drawGenPlan2D, used only if the GPU path ever throws.
let planView=null,planViewBroken=false,planFogFresh=false,planPolys=[]
const planSight=11
function planOccluders(){return walls.filter(b=>b.h>=1.8).map(b=>({x:b.x,z:b.z,w:b.w,d:b.d}))}
function planBounds(){
 let b={minX:1e9,minZ:1e9,maxX:-1e9,maxZ:-1e9}
 const eat=(x,z)=>{b.minX=Math.min(b.minX,x);b.minZ=Math.min(b.minZ,z);b.maxX=Math.max(b.maxX,x);b.maxZ=Math.max(b.maxZ,z)}
 for(const w of walls){eat(w.x-w.w/2,w.z-w.d/2);eat(w.x+w.w/2,w.z+w.d/2)}
 for(const a of squad)eat(a.x,a.z)
 if(exitPoint)eat(exitPoint.x,exitPoint.z)
 if(host?.userData)eat(host.userData.x,host.userData.z)
 b.minX-=1.6;b.minZ-=1.6;b.maxX+=1.6;b.maxZ+=1.6
 return b
}
function drawPlan(){
 if(planViewBroken){if(!genPlan)tdView=null;return genPlan?drawGenPlan2D():drawPlan2D()}
 try{drawPlanScene()}catch(e){planViewBroken=true;console.warn('plan view: GPU path failed, 2D fallback',e);if(genPlan)drawGenPlan2D();else drawPlan2D()}
}
function drawGenPlan(){drawPlan()}
function drawPlanScene(){
 const w=innerWidth,h=innerHeight
 if(!planView)planView=new PlanView(T,r,scene)
 const buf=new T.Vector2();r.getDrawingBufferSize(buf)
 planView.ensureSize(w,h,buf.x,buf.y)
 if(planFogFresh){planView.reset();planFogFresh=false}
 const occ=planOccluders(),alive=squad.filter(a=>a.hp>0)
 planPolys=alive.map(a=>{
  let dx,dz
  if(a.path.length){dx=a.path[0].x-a.x;dz=a.path[0].z-a.z;const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l}
  else{dx=Math.sin(a.yaw);dz=-Math.cos(a.yaw)}
  return {op:a,poly:visionPolygon(a.x,a.z,dx,dz,planSight,1.134,occ)}
 })
 const observed=p=>planPolys.some(v=>pointInPolygon(p.x,p.z,v.poly))
 let memoryRects=[]
 if(genPlan){
  const liveNow=liveRooms(genDesc.layout,alive,(a,b)=>visible(a,b))
  for(const id of liveNow)seenRooms.add(id)
  const byId=new Map(genDesc.layout.rooms.map(rm=>[rm.id,rm]))
  memoryRects=[...liveNow].map(id=>byId.get(id)).filter(Boolean).map(rm=>({minX:rm.rect[0]-rm.rect[2]/2,minZ:rm.rect[1]-rm.rect[3]/2,maxX:rm.rect[0]+rm.rect[2]/2,maxZ:rm.rect[1]+rm.rect[3]/2}))
 }
 const hidden=[]
 for(const e of enemies)if(!observed(e))hidden.push(e.obj)
 if(!observed(host.userData))hidden.push(host)
 for(const b of bystanders)if(!observed(b))hidden.push(b.obj)
 tdView=fitView(genPlan?genPlan.bounds:planBounds(),w,h)
 planView.render(tdView,{polys:planPolys.map(v=>v.poly),memoryRects,hidden})
 planOverlay(w,h,observed)
 planChrome()
}
function planOverlay(w,h,observed){
 const ctx=$('map').getContext('2d');ctx.setTransform(2,0,0,2,0,0);ctx.clearRect(0,0,w,h)
 const {scale:ts,ox,oy,minX,minZ}=tdView,X=x=>ox+(x-minX)*ts,Y=z=>oy+(z-minZ)*ts
 // Warm light falloff inside each live cone, clipped to the cone.
 ctx.save()
 for(const v of planPolys){
  ctx.beginPath();v.poly.forEach(([x,z],i)=>i?ctx.lineTo(X(x),Y(z)):ctx.moveTo(X(x),Y(z)));ctx.closePath();ctx.clip()
  const g=ctx.createRadialGradient(X(v.op.x),Y(v.op.z),ts*.5,X(v.op.x),Y(v.op.z),ts*planSight)
  g.addColorStop(0,'rgba(255,178,92,.16)');g.addColorStop(1,'rgba(255,178,92,0)')
  ctx.fillStyle=g;ctx.fillRect(X(v.op.x)-ts*planSight,Y(v.op.z)-ts*planSight,ts*planSight*2,ts*planSight*2)
  ctx.restore();ctx.save()
 }
 ctx.restore()
 // Routes: line, node dots, and a direction tick at every node
 // showing the way the operator will be moving (and facing) there.
 for(const a of squad){
  if(a.hp<=0||!a.path.length)continue
  ctx.beginPath();ctx.moveTo(X(a.x),Y(a.z));for(const b of a.path)ctx.lineTo(X(b.x),Y(b.z))
  ctx.strokeStyle=a===me?'#ffbe4c':'#71a4b7';ctx.lineWidth=2.2;ctx.stroke()
  let px=a.x,pz=a.z
  for(const b of a.path){
   const dx=b.x-px,dz=b.z-pz,l=Math.hypot(dx,dz)||1,ux=dx/l,uz=dz/l
   ctx.beginPath();ctx.moveTo(X(b.x)-ux*3,Y(b.z)-uz*3);ctx.lineTo(X(b.x)+ux*10,Y(b.z)+uz*10)
   ctx.strokeStyle='rgba(6,12,16,.85)';ctx.lineWidth=4;ctx.stroke()
   ctx.beginPath();ctx.moveTo(X(b.x)-ux*3,Y(b.z)-uz*3);ctx.lineTo(X(b.x)+ux*10,Y(b.z)+uz*10)
   ctx.strokeStyle=a===me?'#ffd88e':'#a8c8d8';ctx.lineWidth=2;ctx.stroke()
   ctx.beginPath();ctx.arc(X(b.x),Y(b.z),3,0,7);ctx.fillStyle=a===me?'#ffbe4c':'#71a4b7';ctx.fill()
   px=b.x;pz=b.z
  }
 }
 // Extraction is own-side intel: always marked.
 const ex=genPlan?exitPoint:{x:0,z:9}
 ctx.strokeStyle='#e8c33d';ctx.lineWidth=2;ctx.strokeRect(X(ex.x)-7,Y(ex.z)-7,14,14)
 ctx.fillStyle='#e8c33d';ctx.font='700 8px Barlow,Arial';ctx.textAlign='center';ctx.fillText('EXIT',X(ex.x),Y(ex.z)+17)
 // Small tags for observed people; the figures themselves are the
 // real 3D models in the render underneath.
 const tag=(p,c,t)=>{ctx.fillStyle=c;ctx.beginPath();ctx.arc(X(p.x),Y(p.z),7,0,7);ctx.fill();ctx.fillStyle='#0b141c';ctx.font='900 9px Arial';ctx.textAlign='center';ctx.fillText(t,X(p.x),Y(p.z)+3)}
 for(const e of enemies)if(!e.down&&observed(e))tag(e,'#ff8461','!')
 if(observed(host.userData))tag(host.userData,'#58e0a6','H')
 for(const b of bystanders)if(observed(b))tag(b,'#58e0a6',b.kind==='hostage'?'H':'C')
 // Squad: gold ring on the selected operator, small number chip
 // above every operator's figure.
 for(const a of squad){
  if(a.hp<=0)continue
  if(a===me){ctx.beginPath();ctx.arc(X(a.x),Y(a.z),Math.max(9,ts*.42),0,7);ctx.strokeStyle='#ffc362';ctx.lineWidth=2.4;ctx.stroke()}
  const cy=Y(a.z)-Math.max(12,ts*.55)
  ctx.fillStyle=a===me?'#ffc362':'#8ec6df';ctx.beginPath();ctx.arc(X(a.x),cy,6.5,0,7);ctx.fill()
  ctx.fillStyle='#0b141c';ctx.font='900 8px Arial';ctx.textAlign='center';ctx.fillText(a.i+1,X(a.x),cy+2.5)
 }
 if(padMode){ctx.fillStyle='white';ctx.fillRect(X(cursor.x)-1,Y(cursor.z)-7,2,14);ctx.fillRect(X(cursor.x)-7,Y(cursor.z)-1,14,2)}
}
let planTimerTxt='',planOpTxt=''
function planChrome(){
 const t=!live?'PREPLAN':(paused?'PAUSED  ':'')+pad(Math.floor(elapsed/60))+':'+pad(Math.floor(elapsed%60))
 if(t!==planTimerTxt){planTimerTxt=t;$('ptimer').textContent=t}
 const key=[me.i,me.hp,me.armor,me.ammo,live?1:0,paused?1:0,esc?1:0,alarm?1:0,s.hard?1:0].join('|')
 if(key!==planOpTxt){
  planOpTxt=key
  const st=!live?'AWAITING ORDERS':paused?'PAUSED':esc?'ESCORTING CIVILIAN':alarm?'DETECTED':'LIVE'
  const hint=live&&s.hard?'Orders locked · real time':'Drag to draw a route · tap an operator to select'
  $('pop').innerHTML='<div class=pophead><b>OP '+(me.i+1)+'</b><span>'+roles[me.i%6].toUpperCase()+' · '+st+'</span></div>'
  +'<div class=bar><i style="width:'+clamp(me.hp,0,100)+'%;background:#7dd87d"></i></div>'
  +'<div class=bar><i style="width:'+clamp(me.armor/40*100,0,100)+'%;background:#8ec6df"></i></div>'
  +'<div class=popfoot>HP '+me.hp+' · ARM '+me.armor+(live?' · AMMO '+me.ammo+' / 24':'')+'</div><div class=pophint>'+hint+'</div>'
 }
}
function drawPlan2D(){
if(genPlan)return drawGenPlan2D()
let ctx=$('map').getContext('2d'),k=scale(),w=innerWidth,h=innerHeight;ctx.setTransform(2,0,0,2,0,0);ctx.fillStyle='#101c20';ctx.fillRect(0,0,w,h);ctx.save();ctx.translate(w/2,(h-48)/2);ctx.scale(k,k)
function rect(x,z,w,d,c){ctx.fillStyle=c;ctx.fillRect(x-w/2,z-d/2,w,d)}
for(let i=-11;i<=11;i++){rect(0,i,22,.027,'#354447');rect(i,0,.027,22,'#354447')}
rect(0,-1,16,14,'#263737');walls.forEach(b=>rect(b.x,b.z,b.w,b.d,b.h>2?'#c7cbbf':'#786854'));rect(0,9,6,1.4,'#9c742b')
function dot(a,c,t){ctx.fillStyle=c;ctx.beginPath();ctx.arc(a.x,a.z,.56,0,7);ctx.fill();ctx.fillStyle='#101c20';ctx.textAlign='center';ctx.font='bold .72px monospace';ctx.fillText(t,a.x,a.z+.22)}
for(let a of squad){if(a.hp<=0)continue;ctx.beginPath();ctx.moveTo(a.x,a.z);for(let b of a.path)ctx.lineTo(b.x,b.z);ctx.strokeStyle=a===me?'#ffbe4c':'#71a4b7';ctx.lineWidth=.13;ctx.stroke();dot(a,a===me?'#ffc362':'#8ec6df',a.i+1)}
for(let e of enemies)if(!e.down&&squad.some(a=>a.hp>0&&dist(a,e)<9&&visible(a,e)))dot(e,'#ff8461','!')
dot(host.userData,'#58e0a6','H');if(padMode){rect(cursor.x,cursor.z,.1,1.3,'white');rect(cursor.x,cursor.z,1.3,.1,'white')}
ctx.restore();ctx.font='bold 12px monospace';ctx.fillStyle='#ffcc78';let x=Math.max(10,(w-22*k)/4-53);[live?(paused?'PAUSED':'LIVE  '+fmt(elapsed)):'PREPLAN',roles[me.i%6].toUpperCase()+' / '+(me.i+1),'HP '+me.hp+'   ARM '+me.armor,esc?'ESCORT OP '+(esc.i+1):'H   CIVILIAN','■   EXTRACTION',alarm?'DETECTED':'UNDETECTED'].forEach((t,i)=>ctx.fillText(t,x,28+i*21))
ctx.fillStyle='#bfd5d3';let right=w/2+11*k;ctx.font='11px monospace';[live&&s.hard?'Orders locked':'Select operator',live&&s.hard?'Real time':'Draw a path','Reach green H','Return to gold','',clockTxt].forEach((t,i)=>ctx.fillText(t,right,28+i*18))
}
// Generated-mission planning view: the canonical top-down renderer
// (topdown.mjs) over the mission's own layout dataset, so the plan
// map and the 3D site are the same building by construction. Fog rule
// per the Dec 21 spec: never-seen is BLACK with furniture showing
// through, previously-seen is memory gray, in-view is full colour.
// People are drawn only while an operator can actually see them.
function drawGenPlan2D(){
let ctx=$('map').getContext('2d'),w=innerWidth,h=innerHeight;ctx.setTransform(2,0,0,2,0,0)
let observers=squad.filter(a=>a.hp>0)
let liveNow=liveRooms(genDesc.layout,observers,(a,b)=>visible(a,b))
for(let id of liveNow)seenRooms.add(id)
tdView=renderTopDown(ctx,genDesc.layout,{width:w,height:h,seen:seenRooms,live:liveNow})
const {scale:ts,ox,oy,minX,minZ}=tdView,X=x=>ox+(x-minX)*ts,Y=z=>oy+(z-minZ)*ts
ctx.strokeStyle='#e8c33d';ctx.lineWidth=2;ctx.strokeRect(X(exitPoint.x)-6,Y(exitPoint.z)-6,12,12)
function dot(a,c,t){ctx.fillStyle=c;ctx.beginPath();ctx.arc(X(a.x),Y(a.z),Math.max(3,ts*.5),0,7);ctx.fill();ctx.fillStyle='#101c20';ctx.textAlign='center';ctx.font='bold '+Math.max(8,ts*.62)+'px monospace';ctx.fillText(t,X(a.x),Y(a.z)+Math.max(3,ts*.22))}
const seenBy=a=>squad.some(o=>o.hp>0&&dist(o,a)<9&&visible(o,a))
for(let a of squad){if(a.hp<=0)continue;ctx.beginPath();ctx.moveTo(X(a.x),Y(a.z));for(let b of a.path)ctx.lineTo(X(b.x),Y(b.z));ctx.strokeStyle=a===me?'#ffbe4c':'#71a4b7';ctx.lineWidth=Math.max(1,ts*.12);ctx.stroke();dot(a,a===me?'#ffc362':'#8ec6df',a.i+1)}
for(let e of enemies)if(!e.down&&seenBy(e))dot(e,'#ff8461','!')
if(seenBy(host.userData))dot(host.userData,'#58e0a6','H')
for(let b of bystanders)if(seenBy(b))dot(b,'#58e0a6',b.kind==='hostage'?'H':'C')
if(padMode){ctx.fillStyle='white';ctx.fillRect(X(cursor.x)-1,Y(cursor.z)-7,2,14);ctx.fillRect(X(cursor.x)-7,Y(cursor.z)-1,14,2)}
ctx.font='bold 12px monospace';ctx.fillStyle='#ffcc78';[live?(paused?'PAUSED':'LIVE  '+fmt(elapsed)):'PREPLAN',roles[me.i%6].toUpperCase()+' / '+(me.i+1),'HP '+me.hp+'   ARM '+me.armor,esc?'ESCORT OP '+(esc.i+1):'H   HOSTAGE','■   EXTRACTION',alarm?'DETECTED':'UNDETECTED'].forEach((t,i)=>ctx.fillText(t,10,28+i*21))
ctx.fillStyle='#bfd5d3';ctx.font='11px monospace';[live&&s.hard?'Orders locked':'Select operator',live&&s.hard?'Real time':'Draw a path','Reach green H','Return to extraction','',clockTxt].forEach((t,i)=>ctx.fillText(t,w-118,28+i*18))
}
function tdPoint(e){if(!tdView)return{x:0,z:0};return{x:(e.clientX-tdView.ox)/tdView.scale+tdView.minX,z:(e.clientY-tdView.oy)/tdView.scale+tdView.minZ}}
function point(e){let k=scale();return{x:(e.clientX-innerWidth/2)/k,z:(e.clientY-(innerHeight-48)/2)/k}}
$('map').onpointerdown=e=>{let p=tdView?tdPoint(e):point(e),a=squad.find(a=>a.hp>0&&dist(a,p)<.8);if(a){if(a===me&&performance.now()-lastTap<310)return fps();lastTap=performance.now();me=a;showPlan()}if(live&&s.hard)return;drawing=true;if(!a)addPoint(p)}
$('map').onpointermove=e=>{let p=tdView?tdPoint(e):point(e);if(drawing&&plan&&!(live&&s.hard)&&dist(me.path.at(-1)||me,p)>.35)addPoint(p)}
let lookId,stickId,sx,sy
function inputMode(val){padMode=val;document.body.classList.toggle('pad',val)}
function unlockAudio(){
 if(!audio&&window.AudioContext)audio=new AudioContext()
 if(audio?.state==='suspended')audio.resume()
}
addEventListener('keydown',unlockAudio)
addEventListener('pointerdown',e=>{inputMode(false);unlockAudio();if(e.target===$('view')){lookId=e.pointerId;px=e.clientX;py=e.clientY}if($('stick').contains(e.target)){stickId=e.pointerId;let b=$('stick').getBoundingClientRect();sx=b.left+b.width/2;sy=b.top+b.height/2;pointer(e)}})
function pointer(e){if(lookId===e.pointerId){me.yaw+=(e.clientX-px)*.005;pitch=clamp(pitch-(e.clientY-py)*.005,-1.35,1.35);px=e.clientX;py=e.clientY}
if(stickId===e.pointerId){let x=e.clientX-sx,y=e.clientY-sy,k=Math.max(28,Math.hypot(x,y));joy=[x/k,-y/k];$('nub').style.transform='translate('+joy[0]*27+'px,'+(-joy[1]*27)+'px)'}}
addEventListener('pointermove',pointer)
for(let ev of ['pointerup','pointercancel'])addEventListener(ev,e=>{if(e.pointerId===lookId)lookId=null;if(e.pointerId===stickId){stickId=null;joy=[0,0];$('nub').style.transform=''}drawing=false})
const stride=locomotion()
let gait={bob:0,eye:1.66,roll:0,burst:false}
function jumpNow(){
 if(jump===0&&!droneReturn){stride.cancel();crouch=false;vel=4.1}
}
function sprintNow(){run=stride.sprint(performance.now(),run);if(run){crouch=false;stride.cancel()}}
function duckNow(){
 if(droneReturn)return
 stride.duck(run&&jump===0,s.motion)
 crouch=!crouch;run=false
}
function swap(){playerTool=!playerTool;actions()}
function mapKey(){if(droneReturn)return drone();if(!mission)return views();if(plan)fps();else showPlan()}
function actions(){let f=$('actions');f.innerHTML='';if(drill){btn(f,'END',endPractice,'run');btn(f,'RESET',()=>{base.userData.plates.reset();drill.shots=0;drill.hits.clear()});btn(f,'ADS',()=>aim=!aim);btn(f,'FIRE',rangeShot,'use');return}if(mission){btn(f,'SPRINT',sprintNow,'run');btn(f,'MAP',mapKey);btn(f,'OP +',()=>cycle(1));btn(f,playerTool?'STUN ⇄':'RIFLE ⇄',swap);btn(f,'NV',()=>nvg=!nvg);btn(f,'ADS',()=>aim=!aim);btn(f,'FIRE',shoot)}else {
 btn(f,'RUN',sprintNow,'run')
 if(!droneReturn){
  btn(f,'CROUCH',duckNow,'duck')
  btn(f,'JUMP',jumpNow,'jump')
 }
}
btn(f,'USE',interact,'use')}
function command(i){if(i===6)document.body.classList.remove('clean');if(!$('panel').hidden){if(i===1||i===6)return close();if(i===0||i===2)return options[idx]?.click();if(i>=10){options[idx].classList.remove('focus');idx=(idx+([10,12].includes(i)?-1:1)+options.length)%options.length;options[idx].classList.add('focus');options[idx].onfocus?.();options[idx].scrollIntoView({block:'nearest'})}return}
if(drill&&i===1)return endPractice()
if(plan){if(i===0&&!(live&&s.hard))addPoint({...cursor});if(i===1||i===7)fps();if(i===2&&!live)launch();if(i===4||i===5)cycle(i===4?-1:1);if(i===6)settings();if(i===3&&!(live&&s.hard))me.path=[];return}
;[jumpNow,duckNow,interact,()=>cycle(1),swap,shoot,settings,mapKey,sprintNow,()=>aim=!aim,()=>$('watch').click(),()=>nvg=!nvg,()=>cycle(-1),()=>cycle(1)][i]?.()}
onkeydown=e=>{if(!ready||e.repeat)return;keys[e.code]=1;let i=['Space','KeyC','KeyE','KeyY','KeyQ','KeyF','Escape','KeyM','ShiftLeft','KeyZ','KeyT','KeyN','BracketLeft','BracketRight'].indexOf(e.code);if(i>=0)command(i)}
onkeyup=e=>keys[e.code]=0
let padIndex
function controller(dt){
 const g=connected(navigator.getGamepads?.(),padIndex)
 if(g?.index!==padIndex){
  gp=[];stickAim=[];padIndex=g?.index
 }
 if(!g){if(padMode)inputMode(false);return [0,0,0,0]}
 const axes=[0,1,2,3].map(i=>Math.abs(g.axes[i])>.17?g.axes[i]:0)
 if(axes.some((v,i)=>Math.abs(v-(stickAim[i]||0))>.03&&v))inputMode(true)
 stickAim=axes
 g.buttons.forEach((b,i)=>{
  if(b.pressed&&!gp[i]){
   inputMode(true)
   if(remap>=0){
    if(i<16){assignButton(s.bind,remap,i);remap=-1;save();bindPage()}
   }else{
    const action=s.bind.indexOf(i)
    if(action>=0&&action<14)command(action)
    else if(action===15&&$('panel').hidden)shoot()
   }
  }
  gp[i]=b.pressed
 })
 if(plan){cursor.x=clamp(cursor.x+axes[0]*dt*11,mBox?mBox.minX:-10,mBox?mBox.maxX:10);cursor.z=clamp(cursor.z+axes[1]*dt*11,mBox?mBox.minZ:-10,mBox?mBox.maxZ:10)}return axes}
const drawPos=new T.Vector3(),drawDir=new T.Quaternion()
let shoulder=0,prev=0,firstRender=true,drawFov=0
function hud(id,value){const node=$(id);if(node&&node.textContent!==value)node.textContent=value}
function updateHUD(){
 const bear=Math.round((me.yaw*180/PI%360+360)%360)%360
 hud('compass','·  ┆  ·  '+['N','NE','E','SE','S','SW','W','NW'][Math.round(bear/45)%8]+' '+String(bear).padStart(3,'0')+'°  ·  ┆  ·')
 document.body.classList.toggle('field',mission)
 if(drill){
  hud('area','FOB / RANGE  ·  DAY '+pad(1+s.sec/86400))
  hud('tip',drill.hits.size+' / 5 PLATES   ·   '+(10-drill.shots)+' SHOTS')
  hud('status','')
  return
 }
 $('run').classList.toggle('active',run)
 if(!mission&&$('duck')){hud('duck',crouch?'STAND':'CROUCH');hud('run',gait.burst?'DASH':'RUN')}
 if(!mission){
  near=null
  let closest=Infinity
  for(let a of spots){
   if(a.name==='PICKUP'&&!truck.visible)continue
   const d=(a.x-me.x)**2+(a.z-me.z)**2
   if(d<a.range*a.range&&d<closest){near=a;closest=d}
  }
  const action=droneReturn?'LAND':near?.name||'BASE MAP'
  hud('use',action)
  hud('tip',padMode&&(droneReturn||near)?xbox[s.bind[2]]+'  /  '+action:'')
  hud('area',(droneReturn?'RECON  /  34 M':'FOB / '+hudZone(me.x,me.z))+'  ·  DAY '+pad(1+s.sec/86400))
  hud('status','')
 }else{
  hud('area',(genPlan?'GEN '+genDesc.tier.toUpperCase()+' / '+genDesc.difficulty.toUpperCase():'01 / CEDAR HOUSE')+'  ·  DAY '+pad(1+s.sec/86400))
  const n=Math.max(0,...enemies.map(e=>e.down?0:e.notice))
  hud('tip',esc?(genPlan?'Return to extraction':'Return to south gate'):'Find civilian · green shirt')
  hud('status','OP '+(me.i+1)+'   HP '+me.hp+'   ARM '+me.armor+'   '+(reload?'RELOADING':me.ammo+' / 24')+(n?'\n'+(n===1?'DETECTED':'SUSPICION '+Math.round(n*100)+'%'):''))
  hud('use','RELOAD')
 }
}
function frame(t){if(ready){requestAnimationFrame(frame);if(document.hidden||t-prev<(s.quality?16:15))return;}let realDt=Math.min(.32,(t-prev)/1e3),dt=Math.min(.08,realDt);prev=t;let axes=ready?controller(dt):[0,0,0,0],open=!$('panel').hidden,active=ready&&(!open||mission&&s.hard)&&(!mission||live&&!paused)
if(active){const wasRecovering=s.sec<s.readyAt;s.sec+=(mission?dt:realDt*s.rate);if(wasRecovering&&s.sec>=s.readyAt)updateDraw=true;clock();if(mission)sim(dt);if(reload>0&&(reload-=dt)<=0){reload=0;me.ammo=24}}
$('cross').hidden=!(gun.visible&&!open&&!plan&&!droneReturn&&(drill||mission&&live&&!paused))
if(plan)return drawPlan()
if(mission){for(let a of squad)a.obj.visible=a!==me}
let x=joy[0]+axes[0]+(+!!keys.KeyD)-(+!!keys.KeyA),z=joy[1]-axes[1]+(+!!keys.KeyW)-(+!!keys.KeyS)
if(!open){me.yaw+=(axes[2]*2.7+2*(!!keys.ArrowRight-!!keys.ArrowLeft))*dt;pitch=clamp(pitch-axes[3]*dt*2,-1.36,1.36)
if(!mission&&!droneReturn&&truck.visible&&Math.abs(me.x-25)<1.52&&Math.abs(me.z+4)<3.16){
 me.x=me.x<25?23.24:26.74
}
if(!drill)gait=stride.travel(me,x,z,dt,{run,crouch,airborne:jump>0,tactical:s.motion,flight:!!droneReturn,aim:aim||mission&&gp[s.bind[14]],move})
else gait={bob:0,eye:1.66,roll:0,burst:false}
vel-=10*dt;jump=Math.max(0,jump+vel*dt);if(!jump)vel=0}
const bob=gait.bob
cam.position.set(me.x,droneReturn?34+.11*Math.sin(t*.0013):gait.eye+bob+jump,me.z);cam.rotation.set(pitch,-me.yaw,gait.roll,'YXZ')
if(focus){cam.position.set(.25,1.635,-4.8);cam.rotation.set(-.061,-.07,0,'YXZ')}

// Evaluate activation distances after camera travel, before submitting the first frame.
if(!mission&&!open)residents.tick(t,realDt,!!drill)
chatter(t,!mission&&!open&&!drill&&!droneReturn&&ready)
const zoom=aim||gp[s.bind[14]]&&(mission||drill)
shoulder=gun.visible?clamp(shoulder+(zoom?1:-1)*realDt*6.8,0,1):0
const raised=shoulder*shoulder*(3-2*shoulder)
document.body.classList.toggle('sighted',raised>.94)
cam.fov=T.MathUtils.radToDeg(2*Math.atan(Math.tan((focus?59:s.fov)*PI/360)/cam.aspect))*(gun.visible?1-.32*raised:zoom?.68:1);cam.updateProjectionMatrix()
if(gun.visible){
 poseWeapon(raised,bob,reload,performance.now()-lastShot,mission&&playerTool)
 if(mission){
  const gap=clearance(me,Math.sin(me.yaw)*1.12,-Math.cos(me.yaw)*1.12,.073)
  gun.rotation.x-=Math.max(0,1-gap)*1.33
  gun.position.y-=.12*(1-gap)
 }
}
$('view').style.filter=nvg?'brightness(2.7) grayscale(1) sepia(1) hue-rotate(64deg)':''
updateHUD()
if(open&&document.body.classList.contains('fitting')){
 fitting.draw(t,dt,$('turntable'),axes[2])
 return
}
if(!mission&&open&&!firstRender&&!updateDraw&&(!focus||slowFrames>=3))return
if(focus&&t-lastSubmitted<66&&!updateDraw)return
// If the device took over 180 ms for three frames, leave capacity for touch
// events at rest. Camera or settings changes bypass this idle limit.
const low=slowFrames>=3
const moved=drawPos.distanceToSquared(cam.position)>1e-8||1-Math.abs(drawDir.dot(cam.quaternion))>1e-8||drawFov!==cam.fov
if(low&&!mission&&!moved&&!skyTime.settling&&!updateDraw&&t-lastSubmitted<1800)return
if(!canDraw(t))return
if(!open&&lastSubmitted&&(!low||moved||mission))adapt(Math.min(1,(t-lastSubmitted)/1000))
drawPos.copy(cam.position);drawDir.copy(cam.quaternion);drawFov=cam.fov
lastSubmitted=t;updateDraw=false
firstRender=false
fly(t,mission)
if(mission){
 for(let a of squad)if(a!==me&&a.hp>0)a.obj.animate(t,dt,cam)
 for(let e of enemies)if(!e.down)e.obj.animate(t,dt,cam)
 for(let b of bystanders)b.obj.animate(t,dt,cam)
 host.animate(t,dt,cam)
}else{
 crewTick(t,open?0:realDt,false,focus)

}
skyTime.render(t,mission,truck,low||!!droneReturn||!!avgFps&&avgFps<25);r.render(scene,cam)
// Keep the separate locker studio at its calibrated exposure.
r.toneMappingExposure=1
if(gl.fenceSync){sync=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);gl.flush()}}
async function startWorld(){
 await loaded()
 instance(base,fixedProps)
 for(const room of new Set(fixtures.map(o=>o.parent)))instance(room,fixtures)
 boot.querySelector('span').textContent='PREPARING BASE'
 await new Promise(requestAnimationFrame)
 // Submit all active meshes to a private target, including the rooms
 // behind the player. Restore normal frustum tests for the spawn pass.
 const culled=[],target=new T.WebGLRenderTarget(32,32)
 try{
  base.traverseVisible(o=>{if(o.isMesh&&o.frustumCulled){culled.push(o);o.frustumCulled=false}})
  r.setRenderTarget(target)
  r.shadowMap.needsUpdate=true
  r.render(scene,cam)
 }finally{
  r.setRenderTarget(null);target.dispose()
  for(const o of culled)o.frustumCulled=true
 }
 r.shadowMap.needsUpdate=true
 frame(performance.now())
 // A single synchronous readback at boot waits for the shadow, reflection
 // and final color draws. No elapsed-time fallback can reveal a partial map.
 gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4))
 if(gl.isContextLost()||gl.getError()!==gl.NO_ERROR)throw Error('Incomplete GPU frame')
 await new Promise(requestAnimationFrame)
 ready=true;prev=performance.now()
 $('prog').value=1;boot.hidden=true
 performance.mark('blackline-spawn')
 requestAnimationFrame(frame);
}
actions();clock()
startWorld().catch(error=>{
 console.error(error)
 boot.querySelector('span').textContent='BASE LOAD FAILED · TAP TO RETRY'
 boot.onclick=()=>location.reload()
})
addEventListener('pagehide',save);setInterval(save,10000)
