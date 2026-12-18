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
 t=b.new_page(viewport={'width':844,'height':390})
 errors=[]
 t.on('pageerror',lambda e:errors.append(str(e)))
 t.on('response',lambda r: errors.append((r.url,r.status)) if r.status>=400 else None)
 t.on('console',lambda m:errors.append(m.text[:200]) if m.type=='error' else None)
 def module(r):
  response=r.fetch()
  r.fulfill(response=response,body=response.text()+"\nwindow.pose=(x,z,yaw,a,h)=>{Object.assign(me,{x,z,yaw});pitch=a;s.sec=h*3600;clock()};window.simCheck={r,scene,T,views,hit(i){lastShot=-1000;me.yaw=Math.atan2(49.8+i*2.6-me.x,me.z+44-i%2*4.3);pitch=0;rangeShot()},rangeShot,free,travel,residents,blocks,s,settings,chatter,crewTick,cam,brief,spots,close,command}")
 t.route('**/game.mjs*',module)
 t.goto('http://127.0.0.1:%s/'%server.server_port,timeout=90000)
 import base64
 t.evaluate('pose(0,0,0,0,16)')
 t.wait_for_timeout(6000)
 data=t.evaluate("""()=>{
 const {r,scene,T}=simCheck
 const view=new T.OrthographicCamera(-70,70,57,-57,.1,200)
 view.position.set(0,85,0)
 view.up.set(0,0,-1)
 view.lookAt(0,0,0)
 scene.fog=null
 r.setPixelRatio(1)
 r.setSize(1400,1140,false)
 r.render(scene,view)
 return r.domElement.toDataURL('image/jpeg',.92)
 }""")
 assert not errors,errors
 Path('naval/survey.jpg').write_bytes(base64.b64decode(data.split(',')[1]))
