"""Capture matched Command views, check HQ collisions and test FOB reachability.
Run python3 entry-test.py LABEL [entrance front side back roof office night lot].
The script operates on a disposable browser profile and saves PNGs in review/command.
"""
from pathlib import Path
import base64
from playwright.sync_api import sync_playwright
import os,sys,http.server,threading
root = Path(__file__).resolve().parent
output = root / 'review' / 'command'
output.mkdir(parents=True, exist_ok=True)
label = sys.argv[1] if len(sys.argv)>1 else 'current'
if not label.replace('-', '').replace('_', '').isalnum():
 raise SystemExit('Supply a simple label for this capture.')
os.chdir(root / 'dist')
class Handler(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),Handler)
threading.Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader'])
 t=b.new_page(viewport={'width':1120,'height':630})
 t.set_default_timeout(150000)
 errors=[]
 t.on('pageerror',lambda e:errors.append(str(e)))
 t.on('response',lambda r:errors.append(r.url) if r.status>=400 else None)
 t.on('console',lambda m:errors.append(m.text[:600]) if m.type=='error' else None)
 def module(route):
  response=route.fetch()
  route.fulfill(response=response,body=response.text().replace('requestAnimationFrame(frame);','')+"""
window.readyHQ=()=>ready&&residents.people[0].o.children.length>1
window.hq=([x,y,z,u,v,w,h])=>{
 s.sec=Math.round(h*3600);clock();cam.position.set(x,y,z);cam.lookAt(u,v,w)
 cam.fov=56;cam.updateProjectionMatrix();r.setPixelRatio(1);r.setSize(1120,630)
 const t=performance.now()
 for(let [o,d] of occlude)o.visible=o.position.distanceToSquared(cam.position)<d*d
 fly(t,false);crewTick(t,0,false,false);residents.tick(t,0,false)
 skyTime.render(t,false,truck,false);r.render(scene,cam)
 if(x===28.45&&(!truck.visible||!truck.children.some(o=>o.visible&&o.geometry?.attributes.stockPosition)))
  throw new Error('Staff Lot pickup body missing')
 const stats=[r.info.render.calls,r.info.render.triangles]
 return [stats,r.domElement.toDataURL('image/png').split(',')[1]]
}
window.checkHQ=async()=>{
 const {walkways,stops,lockers}=await import('./life.mjs')
 const grid=walkways(blocks),f=grid.field(grid.nearest(-5,20))
 const missed=spots.filter(a=>{const k=grid.nearest(a.x,a.z),[x,z]=grid.point(k);return f[k]<0||Math.hypot(x-a.x,z-a.z)>=a.range}).map(a=>a.name)
 const a={x:0,z:7};move(a,0,-13)
 const blockedPoints=[[2.03,1.67],[-2.03,1.67],[3.2,1.1],[-2.46,-2.37],[2.46,-2.37],[-1.38,-10.5],[2.72,-9.38]]
 const openPoints=[[0,2.24],[0,-2.37],[.16,-3.72],[3.72,.25],[-3.27,-1.46],[-3.65,-4.38],[3.6,-4.31],[0,-11.4]]
 const errors=[...blockedPoints.filter(([x,z])=>free(x,z)),...openPoints.filter(([x,z])=>!free(x,z))]
 for(const sign of [-1,1]){
  const p={x:2.03*sign,z:3.4};move(p,0,-4)
  if(p.z<1.65)errors.push(p)
 }
 if(errors.length||missed.length||Math.abs(a.z+3.985)>.01)throw Error(JSON.stringify({errors,missed,a}))
 return [spots.length,missed,[...stops,...lockers].filter(([x,z])=>f[grid.nearest(x,z)]<0),a]
}
""")
 t.route('**/game.mjs*',module)
 t.goto('http://127.0.0.1:%s/'%server.server_port)
 t.wait_for_function("window.readyHQ?.()||false",polling=300)
 t.wait_for_timeout(2200)
 grid=t.evaluate('checkHQ()')
 print('grid',grid)
 assert not grid[2],grid[2]
 views=dict(lot=[28.45,1.66,2.03,25,1,-4,13.5],
            entrance=[-1.6,1.66,5.8,-.1,1.67,1,17+34/60],
            front=[-2.2,1.65,15,0,3.72,0,17+34/60],
            side=[-12,6.1,-6.2,0,5.35,-3.6,11],
            back=[1.5,1.75,-21,0,3.7,-9,11],
            roof=[8,16,-14,0,5,-3,11],
            office=[.55,1.65,.4,0,1.55,-6,11],
            night=[1.6,1.65,10,0,2.8,1,21])
 for name in sys.argv[2:] or views:
  stats,data=t.evaluate('hq',views[name])
  print(name,stats,errors[:2])
  (output / f'{label}-{name}.png').write_bytes(base64.b64decode(data))
  assert not errors,errors
 b.close()
