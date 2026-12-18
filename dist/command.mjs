// HQ coordinates are shared with the office, exterior clock and covered arcade.
export function command({T,B,barrier,mat,dark,steel,blue,hot,cool,decal,base}){
 const stone=mat('smooth_concrete_floor',0xf9f7ed,.74)
 stone.color.multiplyScalar(1.8)
 const oak=mat('oak_veneer_01',0xe1bb8b,.53)
 const pane=new T.MeshStandardMaterial({color:0x68929b,roughness:.12,metalness:.35,
  transparent:true,opacity:.28,depthWrite:false,envMapIntensity:1.15})
 function glazing(x,y,z,w,h,d=.018){
  B(pane,x,y,z,w,h,d).castShadow=false
 }
 // Set the watch floor back from the public face. The parapet conceals
 // wiring and the service deck, with a continuous metal coping above.
 B(stone,0,3.78,-3.73,12.64,.29,10.99)
 B(dark,0,3.94,-3.5,12.8,.12,11)
 const cx=1.51
 B(stone,cx,6.71,-3.5,9.49,.24,8.72)
 B(dark,cx,6.84,-3.5,9.58,.073,8.76)
 B(blue,cx,5.3,-7.35,8.62,2.6,.18)
 B(blue,5.73,5.3,-3.45,.18,2.6,7.8)
 B(blue,cx,4.32,.38,8.62,.64,.18)
 B(blue,-2.71,4.32,-3.44,.18,.64,7.82)
 for(let i=0;i<8;i++){
  const x=-2.75+i*1.065
  glazing(x+.5325,5.61,.43,1.065,1.96)
  B(dark,x,5.59,.45,.069,2,.15)
  if(i>4)B(oak,x,5.57,.645,.062,2.01,.32)
 }
 for(let i=0;i<6;i++){
  const z=.43-i*1.3
  glazing(-2.75,5.61,z-.65,.018,1.96,1.3)
  B(dark,-2.75,5.59,z,.15,2,.069)
 }
 for(const y of [4.64,6.08,6.54]){
  B(dark,cx,y,.45,8.6,.063,.15)
  B(dark,-2.75,y,-3.46,.15,.063,7.82)
 }
 // Console silhouettes behind the glazing and recessed task lights.
 B(steel,cx,4.79,-.63,7.85,.08,.88)
 for(const x of [-1.6,.45,2.5,4.55]){
  B(blue,x,4.39,-.63,.51,.78,.73)
  B(steel,x,5,-.57,.09,.38,.09)
  B(dark,x,5.19,-.57,.9,.49,.069).rotation.x=.1
  B(cool,x,6.58,-1.73,1.53,.024,.09)
  B(blue,x,4.84,-1.69,.55,.89,.16)
 }
 // Rear service elevation and ground-floor envelope.
 barrier(0,-9,12,.3)
 B(stone,0,1.82,-9,12,.3+3.4,.3)
 for(let x=-5;x<=5;x+=2) B(dark,x,1.82,-9.154,.018,3.62,.012)
 for(const s of [-1,1]){
  B(stone,6.02*s,1.8,-4.03,.32,3.64,10.45)
  barrier(6.02*s,-4,.32,10.31)
  barrier(s*3.72,1.06,4.74,.42)
  B(stone,5.76*s,1.82,1.06,.66,3.65,.42)
  B(stone,1.53*s,1.82,1.06,.36,3.65,.42)
  B(dark,1.32*s,1.82,1.07,.09,3.64,.33)
  B(steel,1.32*s,1.21,1.244,.046,2.4,.02)
  B(stone,3.57*s,.22,1.06,3.72,.44,.42)
  B(dark,3.57*s,.46,1.11,3.75,.055,.45)
  B(blue,3.57*s,3.15,1.06,3.72,1,.27)
  for(let j=0;j<3;j++){
   const x=s*(2.33+j*1.24)
   glazing(x,1.56,1.11,1.24,2.17)
   B(steel,x,1.25,1.13,1.24,.025,.014)
  }
  for(let j=0;j<=3;j++)B(dark,s*(1.71+j*1.24),1.56,1.12,.055,2.2,.17)
  for(let j=0;j<8;j++)B(oak,s*(5.38-j*.145),1.56,1.33,.049,2.17,.32)
  B(dark,s*3.57,2.65,1.13,3.78,.08,.4)
  B(steel,s*5.96,1.81,-9.21,.09,3.63,.11)
  const light=new T.PointLight(0xffdeaf,20,8)
  light.position.set(s*2.63,3.14,3.01)
  base.add(light)
 }
 B(blue,0,3.15,1.06,2.7,1,.27)
 B(dark,0,2.65,1.1,2.71,.08,.4)
 B(hot,0,2.602,1.24,2.45,.028,.043)
 decal('CAPT   /   GENERAUX',0,3.02,1.204,2.12,.157,'#fff0ca')
 decal('NAVAL   SPECIAL   OPERATIONS',-3.57,3.03,1.204,3.16,.18)
 B(dark,3.67,3.025,1.3,2.47,.65,.24)
 // Flush threshold and non-slip inset runner.
 B(steel,0,.019,1.27,2.55,.013,.2)
 B(dark,0,.017,2.17,2.54,.02,1.55)
 for(let j=0;j<22;j++)B(steel,0,.028,1.46+j*.067,2.5,.002,.009)
}
