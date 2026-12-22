const src=require('fs').readFileSync('dist/game.mjs','utf8'),assert=require('assert')
function piece(a,b){return src.slice(src.indexOf(a),src.indexOf(b,src.indexOf(a)))}
let document={body:{classList:{remove:noop2}}};function noop2(){};let drill=null,baseOps=null,focus=false,crewNumber=0,droneReturn=null;let furnish=()=>{},batch=()=>{},PI=Math.PI,lamp={},day=1,s={sec:0,earned:[],runs:[],team:6},base={},site={traverse(){},clear(){}},gun={},mission,plan,live,paused,aim,nvg,run,crouch,esc,alarm,hurt,usedMap,usedFPS,elapsed,reload,jump,vel,pitch,night,playerTool,root,walls,halt,lock,host,enemies,squad,me,lastSec,hr,exitZ=8.5,clockTxt,scene={},captain={},truck={},coins=[],seed,clocks=[],pass=0
const pick=a=>a[seed%a.length],noop=()=>{},close=noop,showPlan=noop,box=()=>({visible:true}),sign=noop,person=()=>({rotation:{},position:{set:noop}}),tone=noop,toast=noop,oak=0,amber=0,clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),pad=n=>String(Math.floor(n)).padStart(2,'0'),$=()=>({classList:{remove:noop}}),wallClock=t=>clocks[0]=t,outClock=t=>clocks[1]=t,award=i=>s.earned.push(i),save=noop,home=()=>mission=false,sheet=noop,brief=noop,deploy=noop,records=noop
eval(piece('const awards=','function award')+piece('function fmt','let a=(hr-6)')+piece('captain.visible=','coins.forEach')+'}'+piece('function begin','function showPlan')+piece('function finish','function shoot')+piece('function segment','let audio')+`
for(let h of [0,6,7,9,12,13,18,19,20,22,24]){s.sec=h*3600+59;clock();assert.equal(clocks[0],clocks[1]);assert.equal(clocks[0],pad(h%24)+':00:59');assert.equal(captain.visible,(h>=7&&h<12)||(h>=13&&h<19));assert.equal(truck.visible,captain.visible)}
for(seed=0;seed<10;seed++)for(let count of [1,6,12]){s.team=count;begin();addPoint({...host.userData});addPoint({x:0,z:9.5});for(let j=0;j<1200&&mission;j++)sim(1/30);if(mission||!s.runs.at(-1).win)console.log('failed',seed,count,me.x,me.z,host.userData,me.path);else pass++}
begin();for(const sign of [-1,1]){const p={x:sign*5,z:7};move(p,0,-3);assert(p.z>=6.399);move(p,sign*.6,-1);assert(p.z>=6.399&&Math.abs(p.x)>5.59)};const doorway={x:0,z:7};move(doorway,0,-3);assert(doorway.z<4.01);mission=false
console.log(pass,'rescues and 11 clock checks');assert.equal(pass,30);assert(s.earned.includes(4)&&s.earned.includes(6)&&s.earned.includes(15))`)

// Exercise the live menu handlers using tiny stand-ins for DOM buttons.
import("./dist/dossier.mjs").then(({briefing,leads})=>{
 assert.equal(leads({earned:[3,5,6,11,12]}).filter(a=>a.known).length,6)
 const districts=eval(require("fs").readFileSync("dist/airfield.mjs","utf8").split("export const districts=")[1].split("export function zone")[0].replaceAll("pi*", "Math.PI*").replaceAll("pi/","Math.PI/"));const mapHTML=()=>"";const elements={},$=key=>elements[key]??={style:{},querySelectorAll:()=>[],append:noop},r={domElement:{width:844,height:390}}
 const body={classList:{remove:noop,add:noop}},document={body,createElement:()=>({classList:{add:noop}})}
 const voiceCatalog={recorded:[]};let zone=()=>'HQ PLAZA',keys,joy,remap,avgFps=0,updateDraw=false,resize=noop,begin=noop,finish=noop,actions=noop,clock=noop,missionCatalog=()=>[],spawn=()=>({x:-6.55,z:16.5})
 Object.assign(s,{team:6,fov:98,rate:12,bind:[]})
 eval('"use strict";'+piece('function drone','function furnish')+piece('function close','function records')+piece('function until','let scaleLimit')+piece('function home','function finish')+`
 const tap=name=>{const choice=options.find(o=>o.textContent===name);assert(choice,name);choice.onclick()}
 $('menu').onclick();tap('GRAPHICS');tap('QUALITY');assert(s.quality);tap('PERFORMANCE');assert(!s.quality)
 tap('REFLECTIONS  FULL');assert(s.lite);tap('WET APRON');assert(s.dry);tap('BACK')
 tap('DEPLOY');tap('01 · CEDAR HOUSE');assert(options.some(b=>b.textContent==='PLAN MISSION'))
 for(const [name,x] of districts){
 $('menu').onclick();tap('BASE MAP');tap(String(districts.findIndex(a=>a[0]===name)+1).padStart(2,'0')+'  '+name);assert.equal(me.x,x);assert($('panel').hidden)
 }
 const prior=me;$('menu').onclick();tap('FLY DRONE');assert(droneReturn);drone();assert.equal(prior,me)
 $('time').onclick();tap('GOLDEN HOUR');assert.equal(s.sec%86400,63240)
 $('time').onclick();tap('22:00');assert.equal(s.sec%86400,79200)
 console.log('Graphics, deployment, 18 destinations, drone return and both lighting presets passed')
 `)
})

// The same callbacks that run on the phone should persist choices across rooms.
import('./dist/hub.mjs').then(({hub,kit,mapHTML})=>{
 const station={},sim={team:6,sec:17*3600},saved=[]
 let current,gear,spawn
 const h=hub({s:sim,spot:(x,z,n,fn)=>station[n]=fn,
  sheet:(title,body,items,extra)=>{current={title,body,items,extra}},
  focusUniform:id=>gear=id,travel:id=>spawn=id,save:()=>saved.push(sim.sec),
  roles:['Lead','Point','Breacher','Medic','Tech','Support'],
  clock:noop,toast:noop,close:noop,brief:noop,historyPage:noop,records:noop
 })
 function choose(str){let hit=current.items.find(([label])=>label.startsWith(str));assert(hit,str);hit[1]()}
 station.GALLEY();assert(current.body.includes('Dinner'));choose('TAKE A TRAY')
 assert.equal(sim.sec,17*3600+1200);assert.equal(sim.meals,1)
 station.GALLEY();choose('PLAY CARDS');choose('HIGHER');assert.equal(sim.sec,17*3600+1500)
 station.COFFEE();choose('COFFEE');assert.equal(sim.sec,17*3600+1800)
 station.LOCKERS();choose('‹ PREV');choose('DESERT')
 assert.equal(gear,'sand');assert.equal(kit(sim,11),'sand');assert.equal(kit(sim,0),'raven')
 choose('ARMORY');choose('RIFLE');assert(sim.rifle);choose('PRACTICE RANGE');assert.equal(spawn,'RANGE')
 station.LTV();choose('SERVICE');assert.equal(sim.service,1)
 const beforeFreight=sim.sec
 station.RECEIVING();choose('CHECK IN');assert.equal(sim.sec,beforeFreight+900)
 assert.equal(sim.freightDay,1);assert(!current.items.some(([label])=>label.startsWith('CHECK IN')))
 sim.sec=86400-350
 station.RECEIVING();assert(current.body.includes('checked in'))
 station.SERVICE();choose('SERVICE');assert.equal(sim.service,2)
 station.RECEIVING();choose('CHECK IN');assert.equal(sim.freightDay,2)
 station.HELI();assert.equal(sim.infill,'HELICOPTER')
 station.AIRLIFT();assert.equal(sim.infill,'CARGO PLANE')
 station.BRIEF();choose('LTV');assert.equal(sim.infill,'LTV')
 h.log([{i:0,hp:52},{i:1,hp:0},{i:2,hp:100}])
 station.PIKE();assert(current.title.includes('In memory'))
 station.KESTREL();assert(current.body.includes('60 minutes'))
 station.MEDICAL();assert.equal(sim.injuries[0],'Kestrel');choose('WAIT FOR CLEARANCE');assert.equal(sim.sec,sim.readyAt)
 station.KESTREL();assert(current.body.includes('Fit for duty'))
 station.MEMORIAL();assert(current.extra.includes('Pike'))
 station.TRAIN();choose('WORK OUT');assert.equal(sim.sessions,1)
 for(const key of ['TREADMILL','CYCLE','WEIGHTS','CABLES','RACK','BAG']){
  station[key]();choose('TRAIN ·');assert.equal(sim.workouts[key],1)
 }
 assert.equal(sim.sessions,7)
 station['KIT DOC']();assert(current.title.includes('Doc'))
 station.ISSUE();choose('STUN');assert.equal(sim.rifle,false)
 station.BUNKS();choose('SLEEP');assert.equal(saved.at(-1),sim.sec)
 assert.equal((mapHTML({x:0,z:0}).match(/data-loc=/g)||[]).length,18)
 console.log('Mess hall, cards, locker kits, armory, transport, service, clinic, memorial, training and rest passed')
}).catch(e=>{console.error(e);process.exitCode=1})

import('./dist/meals.mjs').then(({mealAt,staffed})=>{
 for(const [hour,name] of [[5,'Breakfast'],[9,'Night watch'],[11,'Lunch'],[14,'Night watch'],[16,'Dinner'],[21,'Night watch']]){
  for(const day of [0,3]){
   const t=(hour+day*24)*3600
   assert.equal(mealAt(t).name,name)
   assert.notEqual(staffed(t-1),staffed(t))
  }
 }
 console.log('Meal signs and staffing passed 12 shift boundaries')
})

import('./dist/roster.mjs').then(({recovery,loss})=>{
 const profile={sec:1800,readyAt:3600,injuries:['Grit','Wire'],roll:[{name:'Pike',day:2}]}
 assert.deepEqual(recovery(profile),{minutes:30,patients:profile.injuries,percent:50})
 profile.sec=3600
 assert.deepEqual(recovery(profile),{minutes:0,patients:[],percent:100})
 assert.equal(loss(profile,'Pike').day,2)
 assert.equal(loss(profile,'Grit'),undefined)
 console.log('Recovery and memorial checks passed')
})

import('./dist/service.mjs').then(({collect,unclaimed,serviceSummary})=>{
 const s={earned:[3,5,6,2],medals:0,runs:[]}
 assert.equal(unclaimed(s),4)
 assert.equal(collect(s),4)
 assert.equal(collect(s),0)
 s.earned=Array.from({length:14},(_,i)=>i)
 assert.equal(collect(s),8)
 assert.equal(s.medals,12)
 assert.equal(unclaimed(s),0)
 assert.equal(serviceSummary(s),'No deployments logged.')
 s.runs.push({win:true},{win:false,lost:true})
 assert.match(serviceSummary(s),/Rescue incomplete · Casualties recorded · 1 successful/)
 console.log('Service history, coin capacity and duplicate claims passed')
})

import('./dist/pad.mjs').then(({standard,bindings,assignButton,connected})=>{
 const legacy=standard.slice(0,14)
 legacy[0]=6
 const list=bindings(legacy)
 assert.deepEqual(list.slice(0,14),legacy)
 assert.equal(list[14],0)
 assignButton(list,15,6)
 assert.equal(list[0],7)
 assert.equal(list[15],6)
 assert.equal(new Set(list).size,16)
 assert.deepEqual(bindings(list),list)
 assert.deepEqual(bindings(),standard)
 const pad=(index,x)=>({index,axes:[x,0],buttons:Array(16).fill({pressed:false})})
 assert.equal(connected([null,pad(1,.4)]).index,1)
 assert.equal(connected([pad(0,.03),pad(1,.4)],0).index,1)
 assert.equal(connected([pad(0,.03),pad(1,0)],1).index,1)
 assert.equal(connected([null,null],1),undefined)
 console.log('Xbox slot selection, legacy trigger migration and remap swaps passed')
})

import('./dist/dialogue.mjs').then(({dialogue})=>{
 const caption={setAttribute(){}}
 let unlock
 global.document={createElement:()=>caption,body:{append(){}},addEventListener(){}}
 global.addEventListener=(type,f)=>{if(type==='pointerdown')unlock=f}
 try{
  const position={x:0,z:0,distanceToSquared:()=>2}
  const actor=i=>({i,o:{visible:true,userData:{},position}})
  const a=actor(0),b=actor(1),s={runs:[{win:true,quiet:true}],subtitles:true,voices:false}
  const tick=dialogue({s,people:[a,b],crew:[],cam:{position},blocks:[],getAudio(){}})
  unlock()
  b.path=true
  tick(100,true)
  assert.equal(caption.hidden,true)
  b.path=null
  tick(1200,true)
  assert.equal(a.o.userData.partner,b.o)
  assert.equal(a.o.userData.speaking,true)
  assert.match(caption.textContent,/No alarm/)
  tick(9000,true)
  assert.equal(b.o.userData.speaking,true)
  assert.equal(a.o.userData.speaking,false)
  tick(9100,false)
  assert.equal(caption.hidden,true)
  assert.equal(a.o.userData.partner,null)
  assert.equal(b.o.userData.partner,null)
  console.log('Overheard mission exchange, busy exclusion, speaker handoff and interruption passed')
 }finally{delete global.document;delete global.addEventListener}
})

Promise.all([import('./dist/practice.mjs'),import('./dist/three.module.min.js')]).then(([{practice,lockerStep},T])=>{
 const leaf=new T.Group(),door={open:0,leaves:[{leaf,sign:-1}],gear:new T.Group()}
 lockerStep(door,true,1)
 assert.equal(leaf.rotation.y,-1.5)
 assert(door.gear.visible)
 lockerStep(door,false,1)
 assert(!door.gear.visible)
 const base=new T.Group(),cam=new T.Group(),o=new T.Group()
 let count=0
 base.userData.lockers=[]
 base.userData.trainer=new T.Group()
 const test=practice(base,{},cam,()=>count++)
 o.position.set(50.5,0,-25)
 o.rotation.y=Math.PI
 const step=(drill=false)=>{
  o.userData.pose='observe'
  test.tick([{o,wait:15}],.2,drill)
 }
 cam.position.set(55,1.66,-24)
 for(let n=0;n<12;n++)step()
 assert.equal(count,1)
 assert(test.lanes[0].trainer.visible)
 const direction=new T.Vector3(1,0,0).applyQuaternion(test.lanes[0].trainer.quaternion)
 assert(direction.z<-.98)
 for(let n=0;n<30;n++)step(true)
 assert(!test.lanes[0].trainer.visible)
 cam.position.z=-30
 for(let n=0;n<30;n++)step()
 assert(!test.lanes[0].trainer.visible)
 assert.equal(count,1)
 console.log('Locker hinges, practice orientation, player scoring and downrange pauses passed')
})

// Read the source mesh buffers without decoding their textures.
import('./dist/three.module.min.js').then(T=>{
 const fs=require('fs'),code=fs.readFileSync('dist/crew.mjs','utf8')
 const {abs}=Math
 const mask=eval('('+code.slice(code.indexOf('function sleeveMask'),code.indexOf('const rigs='))+')')
 for(const id of ['raven','sand','jump']){
  const file=fs.readFileSync('dist/field/'+id+'.glb')
  const size=file.readUInt32LE(12),meta=JSON.parse(file.toString('utf8',20,size+20))
  function data(i){
   const acc=meta.accessors[i],v=meta.bufferViews[acc.bufferView]
   const type=({5123:Uint16Array,5125:Uint32Array,5126:Float32Array})[acc.componentType]
   const offset=file.byteOffset+size+28+(v.byteOffset||0)+(acc.byteOffset||0)
   return new type(file.buffer,offset,acc.count*(i===0?3:1))
  }
  const position=new T.BufferAttribute(data(0),3)
  const array=data(3),result=mask({attributes:{position},index:{array}})
  assert(result.reduce((a,b)=>a+b)>650)
  for(let i=0;i<array.length;i+=3){
   const [a,b,c]=array.subarray(i,i+3)
   if(Math.max(position.getY(a),position.getY(b),position.getY(c))>1.16)continue
   assert(result[a]===result[b]&&result[a]===result[c])
   if(position.getY(a)<.76)assert.equal(result[a],0)
  }
 }
 console.log('All three operator meshes separate hands from hip gear')
})

Promise.all([import('./dist/material.mjs'),import('./dist/three.module.min.js')]).then(([{batch},T])=>{
 const room=new T.Group(),shape=new T.BoxGeometry(),paint=new T.MeshStandardMaterial()
 const moving=new T.InstancedMesh(shape,paint,6)
 room.add(moving,new T.Mesh(shape,paint),new T.Mesh(shape,paint))
 batch(room)
 assert(room.children.includes(moving))
 assert.equal(room.children.length,2)
 assert(room.children.some(o=>o.userData.merged))
 console.log('Static batching retains animated door instances')
})

Promise.all([import('./dist/carbine.mjs'),import('./dist/three.module.min.js')]).then(([{viewmodel},T])=>{
 const gun=new T.Group(),pose=viewmodel(gun)
 pose(true,.022,0,1000,false)
 gun.updateMatrixWorld()
 const lens=gun.children[0].children.find(o=>o.geometry.type==='CircleGeometry')
 const centre=lens.getWorldPosition(new T.Vector3())
 assert(Math.abs(centre.x)<1e-6&&Math.abs(centre.y)<1e-6&&centre.z<0)
 pose(false,0,0,20,false)
 assert(gun.children.at(-1).visible&&gun.position.z>-.456)
 pose(false,0,0,20,true)
 assert(!gun.children.at(-1).visible)
 console.log('Centered optic, recoil and nonlethal flash suppression passed')
})

import('./dist/motion.mjs').then(({locomotion})=>{
 const a={x:0,z:0,yaw:0},g=locomotion()
 const options={move:(p,x,z)=>{p.x+=x;p.z+=z}}
 const step=()=>g.travel(a,0,1,1/60,options)
 step()
 options.run=g.sprint(100,false)
 for(let i=0;i<25;i++)step()
 options.run=g.sprint(360,true)
 assert(step().burst)
 g.duck(true,false);options.crouch=true;options.run=false
 for(let i=0;i<12;i++)step()
 assert(step().eye<1)
 g.cancel();options.crouch=false
 for(let i=0;i<22;i++)step()
 assert(step().eye>1.62)
 options.move=()=>{}
 for(let i=0;i<60;i++)step()
 assert(Math.abs(step().bob)<.0001)
 console.log('Sprint, burst, slide cancellation, stance recovery and stationary bob passed')
})

import('./dist/gait.mjs').then(({gait,bend,cycleLength})=>{
 for(const jog of [false,true])for(const height of [1.784,1.83,1.84,1.886,1.95]){
  const scale=height/1.87
  const bone=(y,z)=>({position:{y,z},rotation:{}})
  const side={leg:bone(0,0),knee:bone(-.225*1.87,.018),boot:bone(-.208*1.87,-.018)}
  let last
  for(let i=0;i<400;i++){
   const {feet,drop}=gait(i/400,jog,height)
   if(!jog)assert(feet.some(f=>f.lift===0))
   const target=feet[0]
   bend(side,target,drop,scale,1)
   let angle=side.leg.rotation.x,down=0,z=0
   for(const bone of [side.knee,side.boot]){
    const p=bone.position
    down+=(-p.y*Math.cos(angle)+p.z*Math.sin(angle))*scale
    z+=(p.y*Math.sin(angle)+p.z*Math.cos(angle))*scale
    angle+=bone.rotation.x
   }
   assert(Math.abs(.433*height-drop-down-target.lift)<1e-6)
   assert(Math.abs(z-target.forward)<1e-6)
   assert(Math.abs(angle-target.pitch)<1e-6)
   if(!target.lift){
    const planted=z+i/400*cycleLength(jog)
    if(i)assert(Math.abs(planted-last)<1e-6)
    last=planted
   }
  }
 }
 console.log('Walking and jogging foot placement, sole pitch and stance travel passed')
})
