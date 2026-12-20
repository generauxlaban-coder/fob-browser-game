// One packed atlas with a distinct binding and accession number per volume.
export function archive(T,put){
 const c=document.createElement('canvas');c.width=c.height=1024
 const g=c.getContext('2d')
 const palette=['#213745','#614439','#243332','#813c33','#504c44','#4b5b5c','#87734f','#283951','#303138']
 const series=['PILOT','TIDES','SURVEY','GAZETTE','PORTS','WATCH','FLEET','SIGNALS','METEO','CHARTS','ARCHIVE']
 const texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4
 const m=new T.MeshStandardMaterial({map:texture,color:0xdad6ce,roughness:.86})
 let id=0
 return (x,y,z,w,h)=>{
  const i=id++,u=i%32*32,v=Math.floor(i/32)*102
  if(v>=1020)throw Error('Reference shelf full')
  g.save();g.translate(u,v)
  g.fillStyle=palette[(i*7+Math.floor(i/9))%palette.length];g.fillRect(0,0,32,102)
  g.fillStyle='#fff2cc30';g.fillRect(3,1,2,100)
  g.fillStyle='#100f145c';g.fillRect(27,0,5,102)
  g.fillStyle=i%3?'#efd39b':'#faf3df'
  const band=7+i%6
  g.fillRect(4,band,24,2)
  if(i%4)g.fillRect(4,band+4,24,1)
  g.fillRect(4,72+i%5,24,2)
  g.font='bold 11px monospace';g.textAlign='center'
  g.fillText(String(i+1).padStart(3,'0'),16,91)
  g.translate(12,44);g.rotate(-Math.PI/2)
  g.fillText(series[(i*5)%series.length],0,0,48)
  g.restore()
  const book=new T.BoxGeometry(w,h,.313),uv=book.attributes.uv
  for(let j=0;j<uv.count;j++){
   const a=uv.getX(j),b=uv.getY(j)
   uv.setXY(j,(u+1+a*30)/1024,1-(v+2+(1-b)*(j>=16&&j<20?98:3))/1024)
  }
  put(book,m,x,y,z)
 }
}

export function watchLog(T,put,B,steel,dark,white,blue){
 // A clipped duty roster, three incoming messages and an uncapped pen.
 const c=document.createElement('canvas');c.width=384;c.height=512
 const g=c.getContext('2d')
 g.fillStyle='#e6e2cf';g.fillRect(0,0,384,512)
 g.fillStyle='#182737';g.font='bold 28px monospace';g.fillText('WATCH BILL   /   HQ',28,58)
 g.fillRect(24,68,331,9);g.font='bold 18px monospace'
 const departments=['OPERATIONS','SECURITY','MEDICAL','AIRFIELD','SUPPLY','INTEL']
 for(let j=0;j<12;j++){
  const y=105+j*26
  g.fillStyle='#1f363c';g.fillText(departments[j%6],27,y)
  g.fillText(j<6?'0600':'1800',165,y)
  g.fillRect(26,y+6,331,3)
  if(j%4!==1){
   g.strokeStyle='#20488e';g.lineWidth=4;g.beginPath()
   g.moveTo(252,y);g.bezierCurveTo(279,y-62,243,y+29,301,y-14);g.lineTo(326,y-2);g.stroke()
  }
 }
 g.fillStyle='#8d3531';g.strokeStyle='#8d3531';g.strokeRect(204,441,150,38);g.fillText('DUTY OFFICER',211,466)
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
 B(blue,-.08,.969,-5.14,.262,.016,.348)
 const sheet=put(new T.PlaneGeometry(.243,.316),new T.MeshStandardMaterial({map:t,color:0xbab7aa,roughness:.93,envMapIntensity:.22}),-.08,.979,-5.14)
 sheet.rotation.set(-Math.PI/2,0,Math.PI)
 B(steel,-.08,.985,-5.294,.105,.012,.036)
 B(dark,.106,.967,-5.146,.012,.013,.145,.005).rotation.y=-.18
 B(steel,.094,.967,-5.072,.009,.01,.019)
 for(let i=0;i<3;i++)B(white,.684+i*.022,.964+i*.005,-4.695+i*.01,.222,.005,.156).rotation.y=.17-i*.094
 B(blue,.73,.981,-4.69,.166,.005,.013)
 B(steel,.66,.984,-4.625,.017,.009,.058)
}
