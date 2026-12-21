import {freightStatus} from './logistics.mjs'
import {stations,lockerPosition} from './training.mjs'
import {mealAt} from './meals.mjs'
import {dossier} from './dossier.mjs'
import {districts} from './airfield.mjs'
const choices=['raven','sand','jump'],uniforms=['Graphite','Desert','Woodland']
import {names,recovery,loss} from './roster.mjs'
export {names}
export function kit(s,i){return choices[(s.uniforms?.[i]??i)%3]}
export function hub({s,sheet,save,clock,close,toast,spot,waitMenu,brief,records,historyPage,roles,drone,travel,shooting,focusUniform}){
 s.uniforms??=Array.from({length:12},(_,i)=>i%3)
 s.roll??=[];s.injuries??=[];s.infill??='LTV'
 let slot=0
 function shift(min){s.sec+=60*min;clock();save()}
 function activity(label,min,msg){close();shift(min);toast(label+'  /  '+msg)}
 function coffee(){activity('Galley',5,'Fresh coffee')}
 spot(32.5,21,'COFFEE',()=>sheet('Coffee station','Open all shifts.',[['COFFEE · 5 MIN',coffee],['GALLEY',mess]]),2.3)
 function mess(){
  const meal=mealAt(s.sec)
  const menu=meal.name+' · '+meal.food
  const day=Math.floor(s.sec/86400)
  const talk=['Pike is trying to organize a game on the south lawn.','West left his guitar in the barracks again.','Doc brought a deck of cards. Loser pulls cleanup.','Wire finally got his leave approved.','Kestrel turns thirty next week. Keep the cake quiet.']
  sheet('Mess hall',menu+'<br>'+talk[(day+(s.meals||0))%talk.length],[['TAKE A TRAY · 20 MIN',()=>{s.meals=(s.meals||0)+1;activity('Galley',20,'Meal finished')}],['COFFEE · 5 MIN',coffee],['PLAY CARDS',cards]])
 }
 function cards(){
  let a=1+Math.floor(Math.random()*13),b=1+Math.floor(Math.random()*13)
  function play(above){
   let win=above?b>a:b<a
   if(win)s.cards=(s.cards||0)+1
   shift(5);sheet('High card','You drew '+a+'. Doc turned over '+b+'. '+(a===b?'Push.':win?'You win.':'Doc wins.')+'<br>Wins on base   '+(s.cards||0),[['DEAL AGAIN',cards],['GALLEY',mess]])
  }
  sheet('High card','Your card is '+a+'. Will Doc’s card be higher or lower? One hand takes five minutes.',[['HIGHER',()=>play(true)],['LOWER',()=>play(false)]])
 }
 function locker(selected=0){
  s.vests??={};s.headsets??={}
  const i=s.uniforms[slot],v=s.vests[slot]??i,head=s.headsets[slot]!==false
  const apply=(field,value,n)=>()=>{s[field][slot]=value;save();locker(n)}
  sheet(names[slot]+'  /  '+roles[slot%6],'OPERATOR  '+String(slot+1).padStart(2,'0')+'    /    12',[
   ['‹ PREV',()=>{slot=(slot+11)%12;locker(0)}],['NEXT ›',()=>{slot=(slot+1)%12;locker(1)}],
   ...uniforms.map((u,k)=>[u.toUpperCase()+(i===k?' ✓':''),apply('uniforms',k,k+2)]),
   ...['Carbon','Coyote','Olive'].map((u,k)=>[u.toUpperCase()+(v===k?' ✓':''),apply('vests',k,k+5)]),
   [head?'HEADSET   ON':'HEADSET   OFF',apply('headsets',!head,8)],
   ['ARMORY',armory],['ROSTER',roster]
  ],'<div id="turntable" aria-label="Drag to rotate operator"><span>↔ &nbsp; ROTATE</span></div>')
  focusUniform(kit(s,slot),slot,selected)
 }
 function roster(){
  let all=names.map((n,i)=>'<div class=item>'+String(i+1).padStart(2,'0')+'   '+n+'   /   '+roles[i%6]+'   ·   '+uniforms[s.uniforms[i]]+(i<s.team?'   ·   Selected':'')+'</div>').join('')
  sheet('Team roster',s.team+' selected for Cedar House.',[['LOCKERS',locker],['TEAM SIZE',brief]],all)
 }
 function armory(){
  sheet('Equipment issue','Opening tool for Cedar House. Both tools remain available during the mission.',[
   ...['STUN','RIFLE'].map((n,i)=>[n+(!!s.rifle===!!i?' ✓':''),()=>{s.rifle=!!i;save();armory()}]),
   ['PRACTICE RANGE',()=>travel('RANGE')],['LOCKERS',locker]
  ])
 }
 spot(27,-29.67,'ISSUE',armory,2.1)
 function deploy(way){s.infill=way;save();brief()}
 function clinic(){
  const {minutes:time,percent}=recovery(s)
  sheet('Medical bay',s.injuries.length?(time?s.injuries.join(', ')+' · '+percent+'% recovered · '+time+' more minutes.':'Last patients cleared · '+s.injuries.join(', ')):'No current patients.',[
   ...(time?[['WAIT FOR CLEARANCE',()=>{shift(time);clinic()}]]:[]),['ROSTER',roster],['LAST REPORT',historyPage]
  ])
 }
 spot(17.52,20.32,'CHECK IN',clinic,2.18)
 spot(16.38,15.87,'RECOVERY',clinic,2.18)
 spot(23.41,18.02,'TRIAGE',clinic,1.71)
 spot(23.42,14.77,'CONSULT',clinic,1.64)
 spot(37.6,.84,'DAYROOM',()=>sheet('Dayroom','The evening card game starts at 19:00. Practice any time.',[['PLAY CARDS',cards],['QUARTERS',bunks]]),2.46)
 spot(46.6,-.39,'WASHROOM',()=>sheet('Washroom','Shower and change before the next watch.',[['SHOWER · 10 MIN',()=>activity('Washroom',10,'Ready for duty')],['QUARTERS',bunks]]),2.64)
 function honors(){
  sheet('In honored memory',s.roll.length?s.roll.length+' recorded losses.':'No losses on record.',[['SERVICE RECORD',records],['AFTER ACTION',historyPage]],s.roll.slice().reverse().map(a=>'<div class=item>Day '+a.day+'   /   '+a.name+'   ·   Cedar House</div>').join(''))
 }
 function evidence(){dossier({s,sheet,brief,records})}
 spot(-19.3,-8.3,'EVIDENCE',evidence,2.1)
 function ops(){
  sheet('Operations center','Cedar House · one missing civilian. Hostage location varies. Review your team and recent deployments.',[
   ['MISSION BOARD',brief],['CASE FILES',evidence],['INTELLIGENCE',()=>sheet('Cedar House','Three guards were last seen on the property. Identify the civilian in green, then return to the south gate.',[['BRIEFING',brief]])],['TEAM',roster],['AFTER ACTION',historyPage],['RECON DRONE',drone]
  ])
 }
 function briefing(){
  sheet('Deployment board','Select a staging point. This prototype starts Cedar House at its existing south gate.',[
   ...['LTV','HELICOPTER','CARGO PLANE'].map(id=>[id+(s.infill===id?' ✓':''),()=>deploy(id)]),
   ['TEAM ROSTER',roster],['OPERATIONS',ops]
  ])
 }
 function receiving(){
  const {day,received}=freightStatus(s)
  sheet('Freight receiving','Hangar 05 · Day '+day+'<br>'+(received?'Six pallets checked in. Motor pool board updated.':'Six pallets awaiting inspection.'),[
   ...(!received?[['CHECK IN · 15 MIN',()=>{shift(15);s.freightDay=freightStatus(s).day;save();receiving()}]]:[]),
   ['STAGE CARGO PLANE',()=>deploy('CARGO PLANE')],['MOTOR POOL',()=>travel('MOTOR POOL')]
  ])
 }
 spot(-6,-46,'RECEIVING',receiving,6.95)
 function shop(){
  sheet('Motor pool','Ground transport · LTV 01<br>'+((s.service||0)>0?'Last service on day '+s.service+'.':'Inspection due.'),[['STAGE LTV',()=>deploy('LTV')],['SERVICE · 30 MIN',()=>{shift(30);s.service=freightStatus(s).day;save();close();toast('Motor pool  /  Inspection logged')}]])
 }
 for(const [label,x,z,exercise,minutes] of stations){
  spot(x,z,label,()=>sheet(exercise,(s.workouts?.[label]||0)+' sessions completed.',[
   ['TRAIN · '+minutes+' MIN',()=>{
    s.workouts??={}
    s.workouts[label]=(s.workouts[label]||0)+1
    s.sessions=(s.sessions||0)+1
    activity(exercise,minutes,'Session logged')
   }],['TRAINING LOG',gym]
  ]),1.94)
 }
 function gym(){
  sheet('Training log','Sessions completed   '+(s.sessions||0)+'<br>Use the range to practice your aim.',[['WORK OUT · 30 MIN',()=>{s.sessions=(s.sessions||0)+1;activity('Training',30,'Session logged')}],['RANGE',()=>travel('RANGE')]])
 }
 for(const [i,name] of names.entries()){
  const [u,v]=lockerPosition(i)
  spot(u+(i<6?1:-1),v,'KIT '+name.toUpperCase(),()=>{slot=i;locker()},1.47)
  const side=i<6?-1:1
  const x=43+side*(2.2+i%2*.63),z=-9.63+Math.floor(i%6/2)*2.52
  spot(x,z+.55,name.toUpperCase(),()=>{
   const record=loss(s,name),{patients,minutes}=recovery(s)
   if(record)return sheet('In memory of '+name,'Day '+record.day+' · Berth '+(i+1)+' has been cleared.',[['MEMORIAL',honors],['SERVICE RECORD',records]])
   sheet(name+' / Berth '+(i+1),roles[i%6]+' · '+uniforms[s.uniforms[i]]+' kit · '+(patients.includes(name)?minutes+' minutes to clearance':'Fit for duty'),[
    ['PERSONAL KIT',()=>{slot=i;locker()}],['QUARTERS',bunks],['ROSTER',roster]
   ])
  },1.22)
 }
 function bunks(){
  sheet('Quarters','Your bunk and personal locker. Rest advances the base clock.',[['REST 1 HOUR',()=>activity('Quarters',60,'Rested')],['SLEEP 8 HOURS',()=>activity('Quarters',480,'New watch')],['SET TIME',waitMenu],['ROSTER',roster],['CARDS',cards]])
 }
 function range(){
  sheet('Range 01','Aim the center dot at each plate and tap FIRE or press RT. Hit all five with ten shots. Best score   '+(s.rangeBest||0)+' / 5.',[['START DRILL',shooting],['ARMORY',armory]])
 }
 for(const a of [
  [-14.4,-4.2,'OPS',ops,5.27],[14.2,-3.8,'BRIEF',briefing,6.89],[-13,14.1,'MEMORIAL',honors,4.75],
  [40,18,'GALLEY',mess,7],[40,14.95,'GALLEY',mess,5.6],[42,-5,'BUNKS',bunks,6.62],
  [58.3,-5,'TRAIN',gym,7.21],[20,18,'MEDICAL',clinic,5.8],[41,-28,'LOCKERS',locker,5.9],
  [27,-28,'ARMORY',armory,5.9],[55,-25,'RANGE',range,5.7],[-39.55,.64,'HELI',()=>deploy('HELICOPTER'),6.96],
  [-42,28.5,'LTV',shop,7.55],[-42,18.7,'SERVICE',shop,6.65],[-32.7,-19.8,'AIRLIFT',()=>deploy('CARGO PLANE'),8.86],
  [-6,-29,'FREIGHT',()=>deploy('CARGO PLANE'),10.46],[0,42,'DEPLOY',briefing,5.2]
 ])spot(...a)
 return {log(squad){
  s.injuries=squad.filter(a=>a.hp>0&&a.hp<100).map(a=>names[a.i])
  s.readyAt=s.sec+(s.injuries.length?3600:0)
  for(const a of squad)if(a.hp<=0)s.roll.push({name:names[a.i],day:1+Math.floor(s.sec/86400)})
 },briefing,roster,honors}
}
// Survey centres identify roofs and landmarks. Travel uses separate safe arrival points.
const survey=[[-1,20],[0,-5],[-14.4,-4.4],[15,-4],[-15,13],[40,18],[42,-5],[58.3,-5],[20,18],[41,-28],[27,-28],[55,-34],[-43,-3],[-42,19],[-39,-35],[-6,-37],[28,2],[0,46]]
export function mapHTML(me){
 const pos=(x,z)=>'left:'+((x+70)*100/140)+'%;top:'+((z+57)*100/114)+'%'
 const distance=([x,z])=>Math.hypot(x-me.x,z-me.z)
 const inside=survey.filter(a=>distance(a)<8).sort((a,b)=>distance(a)-distance(b))[0]
 const pins=districts.map(([name],i)=>'<button aria-label="'+name+'" class=pin data-loc="'+i+'" style="'+pos(...survey[i])+'">'+(i+1)+'</button>').join('')
 return '<div class="layout"><img alt="North-up aerial survey of the base" src="naval/survey.jpg">'+pins+
 '<i class="'+(inside?"here":"") +'" aria-label="Your position" style="'+(inside?pos(...inside):pos(me.x,me.z))+';--bearing:'+(me.yaw||0)+'rad"></i><b>↑ N</b><span>20 m</span></div>'
}
