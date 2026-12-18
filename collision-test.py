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
  r.fulfill(response=response,body=response.text()+"\nwindow.pose=(x,z,yaw,a,h)=>{Object.assign(me,{x,z,yaw});pitch=a;s.sec=h*3600;clock()};window.simCheck={move,begin,barriers:()=>walls,base,controller,bindPage,views,meNow:()=>me,hit(i){lastShot=-1000;me.yaw=Math.atan2(49.8+i*2.6-me.x,me.z+44-i%2*4.3);pitch=0;rangeShot()},rangeShot,free,travel,residents,blocks,s,settings,chatter,crewTick,cam,brief,spots,close,command}")
 t.route('**/game.mjs*',module)
 t.goto('http://127.0.0.1:%s/'%server.server_port,timeout=90000)
 t.wait_for_timeout(2000)
 assert not errors,errors
 results=t.evaluate("""()=>{
 const {free,move,begin,barriers}=simCheck
 const fridges=[33.23,46.77].map(x=>free(x,11.83))
 const gear=[[2,-46.3],[-16.94,-34],[-.47,-7.43]].map(([x,z])=>free(x,z))
 begin()
 const sofa=free(5.65,5.22),a={x:5,z:7}
 move(a,0,-2.5)
 const b={x:5,z:7}
 for(let i=0;i<8;i++)move(b,0,-.512)
 return {fridges,gear,sofa,largeStep:a,normal:b,walls:barriers().filter(w=>free(w.x,w.z)).length}
 }""")
 print(results)
 assert not any(results['fridges']+results['gear']+[results['sofa'],results['walls']])
 assert min(results['largeStep']['z'],results['normal']['z'])>6.399
 assert not errors,errors
