from playwright.sync_api import sync_playwright
import http.server,threading,os
os.chdir('dist')
class Handler(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),Handler)
threading.Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader'])
 t=b.new_page(viewport={'width':844,'height':390})
 t.on('pageerror',lambda e:print(e))
 t.on('response',lambda r: print(r.url,r.status) if r.status>=400 else None)
 t.on('console',lambda m:print(m.text[:200]) if m.type=='error' else None)
 t.route("**/favicon.ico",lambda route:route.fulfill(status=204))
 t.goto('http://127.0.0.1:%s/ops.css'%server.server_port)
 t.set_content('<body style="margin:0"></body>')
 t.set_viewport_size({'width':1280,'height':720})
 t.evaluate("""async()=>{
 const T=await import('/three.module.min.js'),{asset,member}=await import('/crew.mjs')
 const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
 r.setSize(1280,720);document.body.append(r.domElement)
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(29,16/9,.05,100)
 camera.position.set(0,1.2,3.91);camera.lookAt(0,1,0)
 scene.background=new T.Color(0xbdd2e6);scene.fog=new T.FogExp2(0xe3cfa2,.024)
 scene.add(new T.HemisphereLight(0xdeebff,0xe8d0bc,2.25))
 const sun=new T.DirectionalLight(0xffe2b2,3.2);sun.position.set(5,6,3)
 sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.015
 r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;scene.add(sun)
 const floor=new T.Mesh(new T.PlaneGeometry(100,100),new T.MeshStandardMaterial({color:0x838383}))
 floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;scene.add(floor)
 const ids=['civ','guard','aircrew']
 await Promise.all(ids.map(asset))
 const squad=ids.map((id,i)=>member(scene,id,(i-1)*.77,0,0))
 await new Promise(resolve=>setTimeout(resolve,100))
 squad.forEach((a,i)=>{a.scale.setScalar([1,.99,1.05,1.02,1,.98][i]);a.animate(1330,.03,camera,true)})
 r.render(scene,camera)
 }""")
 t.screenshot(path='../review/detail/civ-after.jpg',quality=93)
