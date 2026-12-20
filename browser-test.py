"""Optional Playwright smoke test. In-memory camera and shot controls use an isolated save."""
from playwright.sync_api import sync_playwright
import http.server,threading,os
from pathlib import Path
os.chdir(Path(__file__).resolve().parent/'dist')
class Handler(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),Handler)
threading.Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader'])
 t=b.new_page(has_touch=True,viewport={'width':844,'height':390})
 errors=[]
 t.on('pageerror',lambda e:errors.append(str(e)))
 t.on('response',lambda r: errors.append((r.url,r.status)) if r.status>=400 else None)
 t.on('console',lambda m:errors.append(m.text[:200]) if m.type=='error' else None)
 def module(r):
  response=r.fetch()
  r.fulfill(response=response,body=response.text()+"\nwindow.pose=(x,z,yaw,a,h)=>{Object.assign(me,{x,z,yaw});pitch=a;s.sec=h*3600;clock()};window.simCheck={base,controller,bindPage,views,meNow:()=>me,hit(i){lastShot=-1000;const a=base.userData.plates.targets[i];me.yaw=Math.atan2(a.x-cam.position.x,cam.position.z-a.z);pitch=Math.atan2(a.y-cam.position.y,Math.hypot(a.x-cam.position.x,a.z-cam.position.z));rangeShot()},rangeShot,free,travel,residents,blocks,s,settings,chatter,crewTick,cam,brief,spots,close,command}")
 t.route('**/game.mjs*',module)
 t.goto('http://127.0.0.1:%s/'%server.server_port,timeout=90000)
 t.wait_for_timeout(12000)
 t.wait_for_function("simCheck.residents.people[0].o.children.length>1",timeout=90000)
 t.wait_for_timeout(2300)
 t.screenshot(path="../review/prototype/plaza.png",timeout=90000)
 assert not errors,errors
 t.evaluate("simCheck.settings()")
 t.screenshot(path='../review/prototype/menu.png',timeout=90000)
 t.evaluate("simCheck.close()")
 assert t.evaluate("""()=>{
  const ids=['duck','run','jump','use']
  return ids.every(id=>{
   const b=document.getElementById(id),r=b.getBoundingClientRect()
   return document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)===b
  })
 }""")
 results=t.evaluate("""async()=>{
  const {walkways,stops,lockers}=await import('./life.mjs')
  simCheck.stopCount=stops.length
  const {blocks,spots,base}=simCheck, grid=walkways(blocks)
  let panels=0
  base.traverse(o=>{if(o.isInstancedMesh&&o.userData.lockerFront)panels+=o.count})
  if(panels!==24)throw Error('Expected 24 door panels, found '+panels)
  const f=grid.field(grid.nearest(-5,20))
  const unreachable=[...stops,...lockers].filter(([x,z])=>f[grid.nearest(x,z)]<0)
  const lockersOff=lockers.filter(([x,z])=>{
   const [a,b]=grid.point(grid.nearest(x,z))
   return Math.hypot(a-x,b-z)>.65
  })
  const outside=spots.filter(a=>{
   const k=grid.nearest(a.x,a.z),[x,z]=grid.point(k)
   return f[k]<0||Math.hypot(x-a.x,z-a.z)>=a.range
  }).map(a=>a.name)
  for(let z=-52;z<=-26;z+=.25)if(!simCheck.free(-6,z))unreachable.push(['Receiving passage',z])
  return {unreachable,outside,lockersOff,stops:stops.length,spots:spots.length}
 }""")
 print(results)
 assert not results['unreachable'] and not results['outside'] and not results['lockersOff']
 assert t.evaluate("""()=>{
  const {controller,bindPage,s,close}=simCheck
  const buttons=Array.from({length:16},()=>({pressed:false}))
  const g={index:2,axes:[.04,0,0,0],buttons}
  const poll=()=>controller(.016)
  Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[null,null,g]})
  if(poll()[0]!==0)return false
  function press(i){buttons[i].pressed=true;poll();buttons[i].pressed=false;poll()}
  press(8)
  if(!document.body.classList.contains('directory'))return false
  press(13)
  if(document.querySelector('.pin.selected').dataset.loc!=='1')return false
  press(1)
  bindPage()
  document.querySelector('#opts button').click()
  press(7)
  const swapped=s.bind[0]===7&&s.bind[15]===0&&JSON.parse(localStorage.blackline1).bind[15]===0
  document.querySelectorAll('#opts button')[16].click()
  close()
  delete navigator.getGamepads
  poll()
  return swapped&&s.bind[0]===0&&s.bind[15]===7&&!document.body.classList.contains('pad')
 }""")
 print('Simulated slot 2, map focus, remap, save, reset and disconnect passed')
 for w,h in [(844,390),(568,320)]:
  t.set_viewport_size(dict(width=w,height=h))
  t.evaluate("simCheck.views()")
  t.evaluate("document.querySelector('.layout img').decode()")
  t.screenshot(path=f'../review/directory/{w}.png',timeout=90000)
  assert t.evaluate("""()=>{
   const pins=[...document.querySelectorAll('.pin')]
   return pins.length===18&&pins.every(b=>{
    const r=b.getBoundingClientRect()
    return document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)===b
   })}""")
  t.locator('[data-loc="9"]').tap(timeout=60000)
  assert t.evaluate("simCheck.meNow().x===40 && simCheck.meNow().z===-26.39")
  t.evaluate("simCheck.views();simCheck.command(11)")
  assert t.evaluate("document.querySelector('.pin.selected').dataset.loc==='1'")
  t.evaluate("simCheck.command(0)")
  assert t.evaluate("simCheck.meNow().x===.16")
  if w==568:
   t.evaluate("simCheck.spots.find(a=>a.name==='KIT DOC').fn()")
   t.wait_for_timeout(600)
   t.screenshot(path='../review/prototype/small.png',timeout=90000)
   t.evaluate("simCheck.close()")
  print('Touch and command travel passed',w)
 t.set_viewport_size(dict(width=844,height=390))
 t.evaluate("simCheck.spots.find(a=>a.name==='KIT DOC').fn()")
 t.wait_for_timeout(1100)
 t.screenshot(path='../review/prototype/kit.png',timeout=90000)
 t.evaluate("""()=>{
 const {s}=simCheck
 const tap=i=>document.querySelectorAll('#opts button')[i].click()
 tap(4);tap(6);tap(8)
 const saved=JSON.parse(localStorage.blackline1)
 if(saved.vests[3]!==1||saved.headsets[3]!==false||saved.uniforms[3]!==2)throw Error('Personal kit not saved')
 }""")
 t.wait_for_timeout(900)
 t.screenshot(path='../review/prototype/kit-change.png',timeout=90000)
 t.evaluate('simCheck.close()')
 t.wait_for_function("simCheck.residents.people[3].look===4&&simCheck.residents.people[3].id==='jump'")

 # Accelerate the live actors with a seeded random stream. Leave one operator at work.
 visits=t.evaluate("""()=>{
  const {residents,s}=simCheck
  const original=Math.random, goals=new Set(),worked=new Set()
  let seed=873
  Math.random=()=>((seed=seed*16807%2147483647)/2147483647)
  try{
   pose(40,-27,0,0,11)
   for(let n=0;n<4800;n++){
    residents.tick(n*250,.25)
    if(new Set(residents.people.map(p=>p.goal)).size!==residents.people.length)throw Error('Duplicate duty')
    for(const a of residents.people){
     if(a.path)continue
     goals.add(a.goal)
     if(a.o.userData.pose==='locker'){
      if(a.i+simCheck.stopCount!==a.goal)throw Error('Wrong locker')
      worked.add(a.i)
      if(n>1800&&a.wait>25&&worked.size>=8){
       const {x,z}=a.o.position
       pose(40,z+(z> -26?-1.8:1.8),(x<40?-1:1)*(z> -26?2:1.14),-.14,11)
       return [worked.size,goals.size,a.i,x,z]
      }
     }
    }
   }
   return [worked.size,goals.size]
  }finally{Math.random=original}
 }""")
 print('Locker visits, distinct stops and sample operator',visits)
 assert visits[0]>=8 and len(visits)==5
 t.evaluate("new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true))))")
 t.wait_for_function("i=>{const a=simCheck.residents.people[i];return a.o.visible&&a.o.children.length>1&&a.o.userData.pose==='locker'}",arg=visits[2],timeout=30000)
 t.screenshot(path='../review/life/locker.png',timeout=90000)
 assert t.evaluate("""i=>simCheck.base.userData.lockers[i].open>.98""",visits[2])
 sample=t.evaluate("""()=>{
  const {residents,cam}=simCheck
  pose(51.72,-24.8,-1.24,-.25,11)
  cam.position.set(51.72,1.66,-24.8)
  for(let n=0;n<1600;n++){
   residents.tick(n*250,.25)
   const lane=residents.drills.lanes[0]
   if(lane.trainer.visible&&lane.kick>0){
    const actor=residents.people.find(a=>a.goal===5)
    actor.wait=40
    const result=[actor.i,lane.rounds]
    residents.tick(n*250,.25,true)
    if(lane.trainer.visible)throw Error('Lane active during player scoring')
    return result
   }
  }
 }""")
 print('Range operator and practice count',sample)
 assert sample and sample[1]>0
 t.wait_for_function('simCheck.residents.drills.lanes[0].trainer.visible')
 t.wait_for_timeout(2400)
 t.screenshot(path='../review/life/practice.png',timeout=90000)
 t.evaluate('pose(55,-25.6,0,-.01,14)')
 t.wait_for_timeout(2200)
 t.evaluate("""()=>{simCheck.spots.find(a=>a.name==='RANGE').fn()
 document.querySelector('#opts button').click()}""")
 for name in ['ready','aim']:
  if name=='aim':t.evaluate("simCheck.command(9)")
  t.wait_for_timeout(2700)
  t.screenshot(path=f'../review/detail/{name}.png',timeout=90000)
 score=t.evaluate('''()=>{
 for(let i=0;i<5;i++)simCheck.hit(i)
 return [simCheck.s.rangeBest,document.querySelector('#sheet p').textContent]}''')
 print(score)
 assert score[0]==5 and '5 plates hit in 5 shots' in score[1]
 assert not errors,errors
