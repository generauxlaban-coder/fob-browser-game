import {voiceId,take} from './recordings.mjs'
import {names} from './hub.mjs'
const idle=[
 ['You headed to the range?','After I grab my kit. Save me a lane.'],
 ['Who left a guitar in the dayroom?','West. He knows exactly three chords.'],
 ['Wind’s picking up off the water.','I’ll check the tie-downs before relief.'],
 ['Cards tonight?','Only if you let somebody else deal.'],
 ['You hear from home?','Yeah. My little girl took her first steps.'],
 ['Coffee still hot?','Hot, yes. Fresh is another question.']
]
export function debrief(run){
 if(!run)return null
 if(!run.win)return ['Any word after that last callout?','No rescue confirmed. We’re going back over the reports.']
 if(run.lost)return ['They got the civilian out.','I know. I keep thinking about who didn’t come back.']
 if(run.quiet)return ['Civilian’s safe. No alarm on that one.','Good. Let’s keep it that way.']
 return ['How’s the civilian from the last job?','Safe. That’s what matters.']
}
export function dialogue({s,people,crew,cam,blocks,getAudio}){
 const caption=document.createElement('div')
 caption.id='subtitles';caption.hidden=true;caption.setAttribute('aria-live','polite')
 document.body.append(caption)
 const clips=new Map()
 let unlocked=false,next=0,end=0,line=null,index=0,lastRun=-1,own=null
 function unlock(){unlocked=true;getAudio()?.resume()}
 for(const event of ['pointerdown','keydown'])addEventListener(event,unlock,{once:true})
 function silence(){
  if(own){own.source?.stop();own=null}
  if(line)for(const actor of line.pair){
   actor.o.userData.partner=null
   actor.o.userData.speaking=false
  }
  caption.hidden=true;line=null
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)silence()})
 function speak(person,words,t){
  const {name,o,voice}=person
  for(const a of line.pair)a.o.userData.speaking=a===person
  caption.textContent=name+'   /   '+words
  caption.hidden=!s.subtitles
  end=t+Math.max(3150,words.length*72)
  if(!s.voices)return
  const ctx=getAudio()
  if(!ctx)return
  const key=take(voice,line.clip+'-'+Number(line.replied))
  if(!key)return
  const token=own={}
  if(!clips.has(key))clips.set(key,fetch(key).then(r=>{if(!r.ok)throw Error(key);return r.arrayBuffer()}).then(b=>ctx.decodeAudioData(b)))
  clips.get(key).then(buffer=>{
   if(own!==token)return
   const source=token.source=ctx.createBufferSource(),gain=ctx.createGain()
   source.buffer=buffer
   gain.gain.value=Math.max(.16,1-cam.position.distanceTo(o.position)/9)
   source.connect(gain)
   if(ctx.createStereoPanner){
    const pan=ctx.createStereoPanner(),v=o.position.clone().sub(cam.position).applyQuaternion(cam.quaternion.clone().invert())
    pan.pan.value=v.x/Math.max(1,Math.hypot(v.x,v.z))
    gain.connect(pan);pan.connect(ctx.destination)
   }else gain.connect(ctx.destination)
   source.onended=()=>{if(own===token)own=null}
   source.start()
  }).catch(()=>{clips.delete(key);if(own===token)own=null})
 }
 // Ignore personnel in speech sightlines. Their collision boxes include the speaker.
 function visible(a,b){
  const count=Math.ceil(Math.hypot(a.x-b.x,a.z-b.z)*5)
  for(const wall of blocks){
   if(wall.o.userData?.human||!wall.o.visible)continue
   for(let n=1;n<count;n++){
    let x=a.x+(b.x-a.x)*n/count-wall.x,z=a.z+(b.z-a.z)*n/count-wall.z
    if(wall.s)[x,z]=[x*wall.c-z*wall.s,x*wall.s+z*wall.c]
    if(Math.abs(x)<wall.w/2&&Math.abs(z)<wall.d/2)return false
   }
  }
  return true
 }
 const cast=people.map(a=>({get o(){return a.o},get busy(){return !!a.path||!!a.o.userData.pose},voice:voiceId('resident',a.i,names[a.i]),name:names[a.i]||a.role||'Support',i:a.i}))
 crew.forEach(({o,target},i)=>cast.push({o,get busy(){return !!target||!!o.userData.pose},voice:voiceId('crew',i),name:o.userData.role||['Watch','Duty crew','Pilot','Aircrew'][i%4],i:i+12}))
 function near(a){return a.o.visible&&cam.position.distanceToSquared(a.o.position)<49}
 function clear(a){return near(a)&&visible(cam.position,a.o.position)}
 return (t,active)=>{
  if(!active||!unlocked||(!s.voices&&!s.subtitles)){if(line)silence();return}
  if(line){
   if(!line.pair.every(near)){silence();return}
   if(t<end||own&&t<end+2200)return
   if(own){own.source?.stop();own=null}
   if(!line.replied){line.replied=true;speak(line.pair[1],line.words[1],t);return}
   silence()
  }
  if(t<next)return
  next=t+1000
  const nearby=cast.filter(a=>!a.busy&&clear(a)).sort((a,b)=>cam.position.distanceToSquared(a.o.position)-cam.position.distanceToSquared(b.o.position))
  for(const a of nearby){
   const b=nearby.find(b=>a!==b&&a.o.position.distanceToSquared(b.o.position)<17&&visible(a.o.position,b.o.position))
   if(!b)continue
   const report=s.runs.length!==lastRun&&debrief(s.runs.at(-1))
   lastRun=s.runs.length
   const run=s.runs.at(-1)
   const clip=report?(!run.win?6:run.lost?7:run.quiet?8:9):index++%idle.length
   line={pair:[a,b],words:report||idle[clip],clip,replied:false}
   a.o.userData.partner=b.o;b.o.userData.partner=a.o
   next=t+23000+Math.random()*14000
   speak(a,line.words[0],t);break
  }
 }
}
