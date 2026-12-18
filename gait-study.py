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
 camera.position.set(0,1.52,2.55);camera.lookAt(0,1.42,0)
 scene.background=new T.Color(0xbdd2e6);scene.fog=new T.FogExp2(0xe3cfa2,.024)
 scene.add(new T.HemisphereLight(0xdeebff,0xe8d0bc,2.25))
 const sun=new T.DirectionalLight(0xffe2b2,3.2);sun.position.set(5,6,3)
 sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.015
 r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;scene.add(sun)
 const floor=new T.Mesh(new T.PlaneGeometry(100,100),new T.MeshStandardMaterial({color:0x838383}))
 floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;scene.add(floor)
 const ids=['raven','jump','sand','aircrew','civ','pilot']
 await Promise.all(ids.map(asset))
 camera.position.set(0,1.12,4.65);camera.lookAt(0,.93,0)
 const a=member(scene,'raven',-1,0,Math.PI/2)
 await new Promise(resolve=>setTimeout(resolve,100))
 const model=a.children.find(o=>o.isSkinnedMesh)
 const p=new T.Vector3(),v=model.geometry.attributes.position
 const soles=[[],[]]
 for(let i=0;i<v.count;i++)if(v.getY(i)<.018)soles[+(v.getX(i)>0)].push(i)
 window.studio={a,r,scene,camera,sun}
 window.sample=jog=>{
 a.userData.jog=jog
 const results=[]
 for(let i=0;i<150;i++){
 a.position.x+=(jog?2.77:1.25)/60
 a.animate(i*1000/60,1/60,camera)
 a.updateMatrixWorld(true)
 if(i>=30)results.push(soles.map(set=>Math.min(...set.map(j=>model.applyBoneTransform(j,p.fromBufferAttribute(v,j)).y*model.scale.y))))
 }
 return [Math.min(...results.flat()),Math.max(...results.map(pair=>Math.min(...pair)))]
 }
 window.capture=jog=>{
 a.userData.jog=jog
 const frames=[]
 for(let i=0;i<6;i++){
 for(let j=0;j<60;j++){
 a.position.x+=(jog?1.88:1.3)/360
 a.animate(1000*(i*60+j)/300,1/300,camera)
 }
 camera.position.x=a.position.x
 r.render(scene,camera)
 if(Math.abs(model.skeleton.boneMatrices[12]-model.skeleton.bones[0].matrixWorld.elements[12])>.001)throw Error('Stale body pose')
 const canvas=document.createElement('canvas');canvas.width=340;canvas.height=720
 canvas.getContext('2d').drawImage(r.domElement,-470,0)
 frames.push(canvas)
 }
 const c=document.createElement('canvas');c.width=2040;c.height=720
 frames.forEach((f,i)=>c.getContext('2d').drawImage(f,i*340,0))
 return c.toDataURL('image/jpeg',.94).split(',')[1]
 }
 }""")
 import sys,base64
 for jog,name in [(False,'walk'),(True,'run')]:
  print(name,t.evaluate('sample',jog))
  open('../review/prototype/'+name+'-'+sys.argv[1]+'.jpg','wb').write(base64.b64decode(t.evaluate('capture',jog)))
 if '--video' in sys.argv:
  import subprocess
  t.evaluate("""async()=>{
    {
     const T=await import('/three.module.min.js')
     const {member}=await import('/crew.mjs')
     const {scene,camera,r,sun,a}=window.studio
     a.visible=false
     r.setSize(960,540)
     sun.shadow.mapSize.set(1024,1024)
     sun.shadow.map.dispose();sun.shadow.map=null
     const grid=new T.GridHelper(80,80,0x565756,0x565756)
     grid.position.y=.002;scene.add(grid)
     const actors=['raven','sand','jump'].map(id=>member(scene,id,-2,0,Math.PI/2))
     await new Promise(resolve=>setTimeout(resolve,80))
     window.frameAt=(take,i)=>{
      const jog=take===2
      actors.forEach((o,k)=>o.visible=k===take)
      const o=actors[take]
      o.userData.jog=jog
      o.position.x+=(jog?2.77:1.25)/24
      const x=o.position.x
      const pan=take===1?1.04-.5*i/72:.12
      camera.position.set(x+4.6*Math.sin(pan),1.14,4.6*Math.cos(pan))
      camera.lookAt(x+.15,.95,0)
      sun.position.set(x+4,6,4);sun.target.position.x=x;sun.target.updateMatrixWorld()
      o.animate(1000*i/24,1/24,camera)
      if(i<0)return
      r.render(scene,camera)
      return r.domElement.toDataURL('image/jpeg',.94).split(',')[1]
     }
    }
  }""")
  pipe=subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','image2pipe','-vcodec','mjpeg','-framerate','24','-i','-','-threads','3','-pix_fmt','yuv420p','-c:v','libx264','-crf','17','-movflags','+faststart','../review/prototype/stride.mp4'],stdin=subprocess.PIPE)
  for k in range(3):
   for i in range(-12,72):
    data=t.evaluate('([k,i])=>frameAt(k,i)',[k,i])
    if data:pipe.stdin.write(base64.b64decode(data))
   print('Shot',k+1)
  pipe.stdin.close()
  assert pipe.wait()==0
