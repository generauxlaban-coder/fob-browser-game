// Modular seat walls with salt-tolerant grass, recessed light and a channel drain.
export function plaza({T,B,barrier,mat,put,rod,steel,dark,hot,wood,cement}){
 let seed=5703
 const random=()=>((seed=seed*16807%2147483647)/2147483647)
 const points=[],colors=[]
 const soil=mat('@gravelly_sand',0x4a453b)
 const stone=mat('chipped_concrete',0xd2cfc4,.89)
 const palette=[0x74773d,0x949856,0xb6aa69,0xb7ac73,0x666b40]
 function clump(x,z,r){
  for(let n=0;n<34;n++){
   const a=random()*6.283,spread=random()*.36,h=r*(.48+random()*.68)
   const u=Math.cos(a),v=Math.sin(a),w=.007+.013*random()
   const color=new T.Color(palette[Math.floor(random()*palette.length)])
   const pt=(s,j)=>{
    const reach=spread*(.2+s*s)
    points.push(x+reach*u+j*w*v,.436+h*s,z+reach*v-j*w*u)
    const lum=.32+s*.86
    colors.push(color.r*lum,color.g*lum,color.b*lum)
   }
   pt(0,-1);pt(0,1);pt(.54,-.62)
   pt(.54,-.62);pt(0,1);pt(.54,.62)
   pt(.54,-.62);pt(.54,.62);pt(1,0)
  }
 }
 // Seat-wall planters hug the arcade line and building faces, never the
 // promenade or the road (walk-around corrections 3, 4, 9).
 for(const [x,z] of [[-6.1,6.35],[6.1,6.35],[-10.65,20.7],[10.65,20.7],[28.6,10.5],[44,26.2]]){
  barrier(x,z+.17,4.35,1.39)
  B(dark,x,.09,z,4.21,.18,.91)
  B(stone,x,.284,z,4.35,.398,1.04)
  B(soil,x,.473,z,4.1,.032,.83)
  for(let i=-7;i<=7;i++)clump(x+i*.265,z+random()*.38-.19,.28+random()*.45)
  for(const j of [-1,1]){
   B(steel,x+j*1.28,.26,z+.69,.105,.43,.44)
   B(dark,x+j*1.28,.056,z+.69,.23,.099,.49)
   B(steel,x+j*1.28,.431,z+.68,.15,.049,.54)
  }
  for(let i=0;i<4;i++){
   B(wood,x,.482,z+.55+i*.113,3.39,.052,.102)
   for(const j of [-1,1])B(steel,x+j*1.28,.509,z+.55+i*.113,.018,.004,.018)
  }
  B(hot,x,.393,z+.52,2.4,.022,.032)
  for(const j of [-1,1])B(dark,x+j*.76,.275,z-.522,.012,.395,.017)
 }
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(points,3))
 geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geometry.computeVertexNormals()
 const grass=put(geometry,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.91}),0,0,0)
 grass.castShadow=true
 for(const x of [-3.33,3.33]){
  B(dark,x,.009,12.3,.241,.017,13.6)
  for(const j of [-1,1])B(steel,x+j*.122,.02,12.3,.023,.011,13.6)
  for(let i=0;i<215;i++)B(steel,x,.019,5.54+i*.063,.224,.012,.025)
  for(let i=0;i<10;i++)B(cement,x,.021,5.54+i*1.46,.258,.011,.045)
 }
}
