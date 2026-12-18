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
  r.fulfill(response=response,body=response.text().replace('requestAnimationFrame(frame);','')+"""
window.entryTest={base,blocks,free,move,residents,me,pose(x,z,yaw,a,h){
 Object.assign(me,{x,z,yaw});pitch=a;s.sec=h*3600;clock()
 updateDraw=true;frame(performance.now()+1000)
}}""")
 t.route('**/game.mjs*',module)
 t.set_viewport_size({'width':1100,'height':520})
 t.goto('http://127.0.0.1:%s/'%server.server_port,timeout=90000)
 t.wait_for_function('window.entryTest&&entryTest.residents.people[0].o.children.length>1',timeout=90000)
 t.add_style_tag(content='body>*:not(canvas){visibility:hidden!important}')
 import sys
 for name,args in [('approach',[.4,8.35,-.055,.062,11]),('inside',[-.45,3.75,.19,-.08,17.55]),('night',[2,8.8,-.24,.088,21])]:
  t.evaluate('args=>entryTest.pose(...args)',args)
  t.wait_for_timeout(420)
  t.evaluate('args=>entryTest.pose(...args)',args)
  t.screenshot(path='../review/command/'+name+'-'+sys.argv[1]+'.png',timeout=90000)
  print(name,errors)
  assert not errors
