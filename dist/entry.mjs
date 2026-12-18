// Both leaves use the same aperture. The moving stops follow the actual stiles.
// Keep the route grid open through automatic doors while the player sweep sees them.
export const track=1.43, width=1.30
export function automaticEntry(leaves){
 let progress=0,hold=0
 function set(){
  const open=progress*progress*(3-2*progress)
  for(const leaf of leaves)
   leaf.box.x=leaf.mesh.position.x=leaf.sign*(width*.5+open*width)
 }
 set()
 function near(p){return Math.abs(p.x)<2.35&&Math.abs(p.z-track)<3.55}
 return function tick(dt,player,people){
  const present=near(player)||people.some(a=>!a.absent&&near(a.o.position))
  hold=present?1.25:Math.max(0,hold-dt)
  const old=progress
  progress=hold?Math.min(1,progress+dt/.68):Math.max(0,progress-dt/.98)
  if(progress!==old)set()
  return old!==progress
 }
}

export function entrance({T,base,B,blocks,pane,steel,dark,cool,blue,hot,batch}){
 const leaves=[]
 const stripe=new T.MeshStandardMaterial({color:0xd9e3de,roughness:.52})
 const glass=pane.clone()
 glass.opacity=.39
 glass.side=T.DoubleSide
 glass.forceSinglePass=true
 const rail=new T.MeshStandardMaterial({color:0x485458,roughness:.36,metalness:.64})
 // Shallow pelmet with removable end covers, dual motion sensors and sill.
 B(rail,0,2.53,track,5.38,.20,.22,.014)
 B(dark,0,2.437,track,5.26,.026,.12)
 B(steel,0,.026,track,5.22,.018,.139)
 for(const s of [-1,1]){
  B(dark,0,2.515,track+s*.125,.32,.105,.079,.021)
  B(cool,0,2.504,track+s*.166,.043,.009,.005)
  B(dark,0,.037,track+s*.043,5.13,.005,.009)
  B(dark,s*2.63,2.526,track+.115,.018,.167,.012)
  const mesh=new T.Group()
  base.add(mesh)
  mesh.position.z=track
  const box={o:mesh,x:0,z:track,w:width,d:.082,automatic:true}
  blocks.push(box)
  leaves.push({mesh,box,sign:s})
  function part(m,x,y,z,w,h,d,b=0){
   const o=B(m,x,y,z,w,h,d,b)
   mesh.add(o)
   o.castShadow=false
  }
  const panel=new T.Mesh(new T.PlaneGeometry(width-.09,2.24),glass)
  panel.position.y=1.255
  mesh.add(panel)
  for(const k of [-1,1]){
   part(rail,k*.623,1.235,0,.054,2.39,.082,.005)
   part(steel,k*.602,1.24,.042,.008,2.33,.003)
   part(dark,0,1.206,k*.007,1.19,.077,.003)
   part(stripe,0,1.266,k*.007,1.19,.012,.003)
   for(let i=0;i<9;i++)part(stripe,(i-4)*.126,1.206,k*.011,.046,.018,.003)
   for(let i=0;i<2;i++)part(hot,-s*.526,1.18+i*.052,k*.011,.031,.016,.003)
  }
  part(rail,0,2.396,0,width,.071,.079,.006)
  part(rail,0,.093,0,width,.11,.079,.006)
  part(steel,0,.118,.04,1.18,.013,.003)
  part(dark,-s*.644,1.223,0,.012,2.36,.085)
  batch(mesh)
 }
 // Fixed badge reader and exposed conduit beside the entrance.
 B(dark,1.538,1.323,1.302,.146,.257,.073,.011)
 B(steel,1.538,1.32,1.343,.126,.23,.012,.005)
 B(blue,1.538,1.35,1.353,.103,.13,.01)
 B(cool,1.538,1.379,1.36,.055,.012,.004)
 B(steel,1.538,1.946,1.288,.021,.99,.026)
 return automaticEntry(leaves)
}
