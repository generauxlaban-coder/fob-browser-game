import * as T from './three.module.min.js'
import {parts,weathering} from './outfit.mjs'

let sample
export function carbine(){
 if(sample)return sample.clone()
 const weapon=new T.Group(),metal=parts()
 const {box:b,cyl:c,add}=metal
 const body=0x826d50,shadow=0x131618,rail=0x323735,lip=0x666661,edge=0xb59b76,caseColor=0x524d41
 const pi=Math.PI
 // Coordinates are local to the animated viewmodel. Negative Z faces the scene.
 b(body,0,0,0,.077,.094,.267,.009)
 b(rail,0,-.033,.014,.08,.05,.223,.005)
 b(rail,0,-.092,.095,.046,.146,.053,.009,-.24)
 b(shadow,0,-.112,-.074,.054,.19,.092,.006,.14)
 for(let i=0;i<4;i++)b(rail,0,-.146,-.122+i*.02,.057,.099,.007,.002,.14)
 b(shadow,0,-.085,.036,.016,.009,.081,.003)
 b(rail,0,-.07,.018,.008,.034,.01,.002,.26)
 b(body,0,.001,-.248,.073,.086,.24,.012)
 for(let j of [-1,1]){
  b(caseColor,.038*j,.004,-.247,.006,.03,.221,.002)
  for(let i=0;i<8;i++){
   b(shadow,.042*j,.005,-.343+.027*i,.004,.013,.019,.002)
   b(lip,.042*j,-.004,-.343+.027*i,.004,.002,.017)
  }
  b(rail,.04*j,.017,.035,.006,.022,.122,.002)
  b(shadow,.044*j,.018,.032,.005,.012,.101)
  b(lip,.048*j,.02,.043,.003,.005,.038)
  for(const z of [.091,-.038,-.157,-.322]){
   c(rail,.039*j,-.017,z,.007,.011,0,pi/2)
   c(shadow,.045*j,-.017,z,.003,.003,0,pi/2,6)
  }
  b(rail,j*.052,.036,.116,.042,.018,.022,.003,0,j*.17)
  for(let i=0;i<5;i++)b(lip,j*(.047+i*.005),.036,.128,.002,.014,.003)
 }
 c(rail,0,.008,-.411,.015,.119,pi/2)
 c(shadow,0,.008,-.476,.023,.115,pi/2)
 for(let i=0;i<5;i++)c(rail,0,.008,-.425-.008*i,.024,.003,pi/2)
 c(rail,0,.004,.226,.026,.214,pi/2)
 b(caseColor,0,-.027,.283,.061,.117,.138,.012,-.16)
 b(shadow,0,-.04,.352,.066,.172,.026,.008)
 b(rail,0,.051,-.123,.048,.012,.484)
 for(let k=0;k<35;k++){
  const z=.108-k*.0137
  b(rail,0,.061,z,.056,.009,.009)
  b(lip,0,.066,z+.004,.052,.0015,.0013)
 }
 // Open optic with recessed fasteners, windage housing and coated glass.
 b(shadow,0,.074,.012,.094,.019,.107,.004)
 b(caseColor,0,.085,.015,.084,.014,.092,.004)
 for(const j of [-1,1]){
  b(rail,j*.046,.078,.015,.011,.022,.081,.003)
  for(const z of [-.012,.041])c(lip,j*.053,.077,z,.007,.008,0,pi/2,8)
  if(j===1)for(const z of [.05,-.036]){
   add(new T.TorusGeometry(.044,.005,8,32),shadow,0,.136,z)
   add(new T.TorusGeometry(.041,.0013,6,32),lip,0,.136,z+.004)
  }
 }
 add(new T.CylinderGeometry(.046,.046,.085,36,1,true),rail,0,.136,.007,pi/2)
 const bore=new T.CylinderGeometry(.04,.04,.085,36,1,true)
 const faces=bore.index.array
 for(let i=0;i<faces.length;i+=3)[faces[i],faces[i+2]]=[faces[i+2],faces[i]]
 const normals=bore.attributes.normal.array
 for(let i=0;i<normals.length;i++)normals[i]*=-1
 add(bore,shadow,0,.136,.007,pi/2)
 c(rail,.053,.136,.001,.021,.031,0,pi/2,24)
 c(shadow,.068,.136,.001,.018,.005,0,pi/2,24)
 c(rail,0,.19,.004,.016,.021)
 for(let i=0;i<16;i++){
  const angle=i*pi/8
  b(lip,Math.sin(angle)*.016,.193,.004+Math.cos(angle)*.016,.002,.011,.002)
 }
 // Rubberized ocular trim, witness marks, dust cap hinges and tether.
 add(new T.TorusGeometry(.048,.0032,6,36),shadow,0,.136,.041)
 add(new T.TorusGeometry(.046,.0016,6,36),lip,0,.136,.048)
 for(let i=0;i<36;i++){
  const a=i*pi/18
  b(i===0?0xd99644:rail,Math.sin(a)*.048,.136+Math.cos(a)*.048,.037,.0035,.004,.014,0,0,0,-a)
 }
 for(const j of [-1,1]){
  b(shadow,j*.033,.082,.061,.016,.013,.009,.002)
  c(lip,j*.033,.082,.067,.004,.004,pi/2,0,8)
  c(shadow,j*.033,.082,.069,.002,.002,pi/2,0,6)
 }
 metal.tube(shadow,[[.066,.132,.008],[.067,.103,.04],[.063,.064,.013],[.047,.073,-.027]],.0027)
 for(let i=0;i<12;i++)b(i%4===0?edge:lip,(i-5.5)*.0035,.081,.069,.0012,i%4===0?.008:.004,.002)
 // Equipment light and its braided lead.
 c(shadow,-.058,.021,-.255,.021,.151,pi/2)
 for(const z of [-.317,-.302,-.204,-.193])c(rail,-.058,.021,z,.023,.008,pi/2)
 c(caseColor,-.058,.021,-.176,.017,.014,pi/2)
 metal.tube(shadow,[[-.058,.021,-.169],[-.062,.045,-.132],[-.041,.063,-.17],[-.018,.063,-.193]],.0037)
 b(shadow,0,.068,-.211,.039,.013,.093,.003)
 for(let i=0;i<7;i++)b(rail,0,.076,-.245+i*.011,.028,.005,.005)
 const mesh=metal.mesh(.45,.46)
 weathering(mesh.material,true)
 weapon.add(mesh)
 const lens=new T.Mesh(new T.CircleGeometry(.04,32),new T.MeshBasicMaterial({color:0x428c94,transparent:true,opacity:.105,depthWrite:false,side:T.DoubleSide}))
 lens.position.set(0,.136,.035);weapon.add(lens)
 const mark=parts()
 for(let i=0;i<3;i++)mark.box(edge,-.043,-.006,.011+i*.009,.003,.014,.005,0,-.29)
 const tape=mark.mesh()
 tape.name='marking';weapon.add(tape)
 sample=weapon
 return weapon.clone()
}
export function viewmodel(gun){
 const model=carbine()
 const tape=model.getObjectByName('marking')
 tape.material=tape.material.clone()
 gun.add(model)
 const support=parts(),{box:b,cyl:c}=support
 const glove=0x383931,pad=0x5c5647,trim=0x171b19
 // Supporting hand wraps around the handguard.
 b(glove,-.052,-.051,-.192,.081,.089,.13,.025,-.12,.25)
 for(let i=0;i<4;i++){
  const z=-.25+i*.026
  b(glove,.008,-.062,z,.104,.035,.027,.012)
  b(pad,.048,-.04,z,.032,.053,.026,.011,0,0,.19)
  b(trim,-.072,-.051,z,.034,.022,.021,.006)
 }
 b(pad,-.053,.001,-.178,.036,.051,.096,.014,.29)
 b(trim,-.053,.014,-.206,.039,.033,.037,.01,.29)
 const from=new T.Vector3(-.077,-.073,-.15),to=new T.Vector3(-.31,-.245,.116)
 const axis=to.clone().sub(from),mid=from.clone().lerp(to,.5)
 const g=new T.CylinderGeometry(.083,.06,axis.length(),16)
 g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),axis.normalize()))
 support.add(g,0x665e48,...mid.toArray())
 for(let i=0;i<4;i++){
  const cuff=new T.CylinderGeometry(.069,.067,.019,16)
  cuff.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),axis))
  support.add(cuff,i===1?pad:trim,...from.clone().addScaledVector(axis,.018*i).toArray())
 }
 const sleeve=support.mesh()
 weathering(sleeve.material,false)
 gun.add(sleeve)
 const pulse=new T.Mesh(new T.OctahedronGeometry(.041),new T.MeshBasicMaterial({color:0xffe2a1}))
 pulse.position.set(0,.008,-.569);pulse.scale.z=2.13
 gun.add(pulse)
 return (ads,bob,reload,age,stun)=>{
  const rise=Math.max(0,1-age/180)**2
  const hip=1-Number(ads)
  const tilt=reload?Math.sin(Math.PI*Math.min(1,reload/1.2))**.7:0
  gun.position.set(.151*hip-.048*tilt,-.136+hip*(-.042+bob)-tilt*.17,-.456+rise*.045+.062*tilt)
  gun.rotation.set(rise*.056+.18*tilt,.12*hip-.43*tilt,-.071*hip+.77*tilt)
  pulse.visible=age<52&&!stun
  tape.material.color.set(stun?0x69e8ff:0xffffff)
 }
}
