import {fins} from './slats.mjs'
// Command occupies the gap between two administrative wings. Dimensions in metres.
// The box helper maps the grain along each run. Slab UVs below are in metres.
export function command({T,B,put,rod,sky,barrier,mat,dark,steel,hot,cool,decal,base}){
 const stone=mat('concrete_floor_02',0xe7e8e2,.82,0)
 const wood=mat('oak_veneer_01',0xc6b39f,.56,0)
 const slat=fins(T,B,wood)
 const trim=wood.clone()
 const alloy=new T.MeshStandardMaterial({color:0x31444d,metalness:.43,roughness:.43})
 const zinc=mat('@grey_plaster',0x9ca8ae,.52,.4)
 const membrane=mat('@grey_plaster',0x69777e,.83)
 membrane.normalScale.setScalar(.12)
 const pane=new T.MeshStandardMaterial({color:0x6198ad,roughness:.12,metalness:.5,transparent:true,opacity:.28,depthWrite:false,side:T.DoubleSide,envMapIntensity:1.4})
 pane.forceSinglePass=true
 pane.onBeforeCompile=sh=>{
  // Use the same cloud azimuth and daylight mix as the sky dome.
  for(const key of ['day','dusk','morning','evening','time'])sh.uniforms[key]=sky[key]
  sh.fragmentShader='uniform float day,dusk,time;uniform sampler2D morning,evening;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
   float grazing=pow(1.-abs(dot(normalize(vViewPosition),normal)),3.);
   vec3 ray=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
   float az=atan(ray.x,-ray.z)*.159155;
   vec2 coord=vec2(.618+az-time*.00015,clamp(.436+asin(clamp(ray.y,-1.,1.))*.449,.502,.995));
   vec3 cloud=mix(texture2D(morning,coord+vec2(.017,0.)).rgb,texture2D(evening,coord).rgb,dusk);
   float skyBand=smoothstep(.015,.32,ray.y);
   diffuseColor.a+=.39*grazing+skyBand*.18*day;
   outgoingLight=outgoingLight*.64+vec3(.009,.031,.049)+cloud*day*skyBand*vec3(.46,.59,.72);
   #include <opaque_fragment>
  `)
 }
 const rad=Math.PI/2
 // Oriented runs share endpoints between frames, glass, parapets and collision.
 function run(m,a,b,y,h,d,solid=false){
  const x=(a[0]+b[0])/2,z=(a[1]+b[1])/2,dx=b[0]-a[0],dz=b[1]-a[1]
  const angle=Math.atan2(-dz,dx),w=Math.hypot(dx,dz)
  if(solid)barrier(x,z,w,d,angle)
  if(m===pane){
   const g=new T.PlaneGeometry(w,h)
   const o=put(g,m,x,y,z);o.rotation.y=angle;o.castShadow=false
   return o
  }
  const o=B(m,x,y,z,w,h,d);o.rotation.y=angle;return o
 }
 function slab(m,outline,y,h){
  const path=new T.Shape(outline.map(([x,z])=>new T.Vector2(x,-z)))
  const g=new T.ExtrudeGeometry(path,{depth:h,bevelEnabled:false})
  const uv=g.attributes.uv
  for(let i=0;i<uv.count;i++){
   if(m===trim)uv.setXY(i,uv.getY(i)/1.28,-uv.getX(i)/3.2)
   else{
    const span=m===stone?2.56:3.5
    uv.setXY(i,uv.getX(i)/span,uv.getY(i)/span)
   }
  }
  g.rotateX(-rad);put(g,m,0,y,0)
 }
 function bay(a,b,n,lo,hi,ground=false){
  run(pane,a,b,(lo+hi)/2,hi-lo,.31,ground)
  for(const y of [lo,hi])run(alloy,a,b,y,.078,.18)
  run(alloy,a,b,hi-.48,.035,.112)
  if(!ground)run(zinc,a,b,lo+.099,.016,.038)
  for(let j=0;j<=n;j++){
   const x=a[0]+(b[0]-a[0])*j/n,z=a[1]+(b[1]-a[1])*j/n
   B(alloy,x,(lo+hi)/2,z,.068,hi-lo,.104)
  }
  if(ground){
   // Etched safety bands and a break at each upright.
   run(zinc,a,b,1.067,.014,.014)
   for(let i=0;i<n;i++){
    const point=f=>[a[0]+(b[0]-a[0])*f/n,a[1]+(b[1]-a[1])*f/n]
    run(zinc,point(i+.09),point(i+.91),1.123,.036,.012)
   }
   run(stone,a,b,lo/2,lo,.29)
   run(alloy,a,b,.084,.168,.31)
   run(alloy,a,b,(3.64+hi)/2,3.64-hi,.24)
  }
 }
 // A glazed, splayed vestibule projects from two recessed public bays.
 for(const s of [-1,1]){
  B(stone,6.02*s,1.82,-4.03,.32,3.64,10.45)
  barrier(6.02*s,-4.03,.32,10.45)
  bay([s*1.42,2.24],[s*2.64,1.1],1,.16,2.82,true)
  bay([s*2.64,1.1],[s*5.58,1.1],3,.33,2.7,true)
  B(stone,5.88*s,1.82,1.13,.6,3.64,.52)
  barrier(5.88*s,1.13,.6,.52)
  B(stone,s*1.46,1.82,2.24,.29,3.64,.38)
  barrier(s*1.46,2.24,.29,.38)
  B(alloy,s*1.46,.14,2.24,.31,.28,.4)
  B(steel,s*1.307,1.325,2.24,.025,2.65,.36)
  for(const y of [.37,1.85,2.699])B(zinc,s*1.46,y,2.432,.28,.009,.006)
  B(alloy,s*1.46,1.34,2.439,.138,.249,.042)
  B(dark,s*1.46,1.34,2.457,.115,.223,.041)
  for(let k=0;k<3;k++)B(zinc,s*1.46,1.281+k*.019,2.479,.039+.011*k,.006,.004)
  B(cool,s*1.46,1.397,2.473,.069,.012,.004)
  for(const y of [.36,1.92,3.33]){
   B(zinc,s*5.88,y,1.392,.595,.012,.006)
   for(const i of [-1,1])rod(zinc,[5.88*s+i*.19,y+.1,1.39],[5.88*s+i*.19,y+.1,1.396],.019)
  }
  for(let j=0;j<5;j++){
   const x=s*(5.53-j*.142)
   slat(x,1.54,1.27,.044,2.31,.24,s*.42)
  }
  for(const y of [.383,2.675])B(alloy,s*5.25,y,1.244,.8,.048,.277)
  // Glazed intake screens, with a clear centre aisle and side passages.
  bay([s*1.74,-2.37],[s*4.08,-2.37],2,.37,2.88,true)
  for(let i=0;i<8;i++)B(wood,s*(1.8+i*.132),1.525,-2.24,.045,2.29,.126)
  B(hot,s*2.32,2.846,-2.232,1.15,.021,.037)
  decal(s>0?'DUTY    /    WATCH':'VISITOR    LOUNGE',s*2.91,3.16,-2.237,1.66,.114,'#ebecd8')
  const light=new T.PointLight(0xffe6c6,7,6.1)
  light.position.set(s*2.74,2.84,3.15);base.add(light)
 }
 B(alloy,0,3.15,2.24,2.8,.98,.29)
 B(hot,0,2.65,2.37,2.56,.022,.054)
 B(steel,0,2.711,2.397,2.61,.024,.021)
 // Backlit transom with a recessed sensor and two end caps.
 B(dark,0,2.757,2.408,.253,.076,.083)
 B(zinc,0,2.752,2.45,.115,.028,.004)
 for(const x of [-1.233,1.233])B(zinc,x,3.04,2.394,.015,.379,.013)
 // Dimensional name plaque (correction 2): a dark plaque stands proud
 // of the panel on the existing end caps and the letters sit on its
 // face, instead of a flat print on the metal.
 B(dark,0,3.036,2.402,2.34,.32,.05)
 B(steel,0,2.862,2.41,2.34,.018,.02)
 decal('CAPT   /   GENERAUX',0,3.036,2.429,2.07,.159,'#f3ebd4')
 decal('NAVAL   SPECIAL   OPERATIONS',-4.1,3.03,1.23,2.59,.145)
 B(dark,3.67,3.025,1.3,2.47,.65,.24)
 B(steel,0,.031,2.27,2.6,.024,.29)
 // Recessed ribbed mat. Dust catches along the perimeter while the two
 // busiest tracks wear the rubber smooth.
 const matting=mat('rubber_tiles',0x444343,.94,0)
 matting.onBeforeCompile=sh=>{
  sh.fragmentShader=sh.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
   vec2 matPos=vMapUv*3.5-vec2(1.29,.82);
   float soil=texture2D(map,matPos*.68).r;
   float border=smoothstep(.66,.79,abs(matPos.y))+smoothstep(1.11,1.28,abs(matPos.x));
   float worn=1.-smoothstep(.07,.28,abs(abs(matPos.x)-.31));
   diffuseColor.rgb*=1.+soil*(.55+border*1.6+worn*1.3);
  `)
 }
 B(matting,0,.023,3.24,2.58,.029,1.64)
 for(let j=0;j<28;j++)B(zinc,0,.039,2.48+j*.056,2.53,.003,.008)
 const lobby=[[-2.66,1.07],[-1.45,2.31],[1.45,2.31],[2.66,1.07]]
 slab(alloy,lobby,.003,.022)
 for(let i=0;i<5;i++)B(zinc,0,.026,1.187+i*.206,2.57,.002,.011)
 slab(stone,lobby,3.6,.32)
 B(stone,0,3.78,-3.87,12.39,.29,10.48)
 B(membrane,0,3.958,-3.85,12.41,.083,10.55)
 B(alloy,0,3.66,1.32,12.36,.112,.145)
 // Ceiling rafts with inset perimeter channels and recessed task strips.
 const acoustic=mat('@grey_plaster',0xb7bab9,.91,0)
 acoustic.normalScale.setScalar(.14)
 for(const x of [-4.19,0,4.19]){
  const span=x?3.44:4.69
  B(alloy,x,3.606,-4,span,.046,9.81)
  B(acoustic,x,3.56,-4,span-.09,.057,9.72)
  for(let i=0;i<5;i++)B(zinc,x,3.531,-7.25+i*1.63,span-.09,.009,.011)
  for(const side of [-1,1]){
   const u=x+side*(span*.5-.235)
   B(alloy,u,3.52,-4,.112,.04,8.89)
   B(x?cool:hot,u,3.496,-4,.047,.012,8.7)
  }
 }
 // Rear signal riser and service access. The sealed service door is scenery.
 B(stone,0,1.82,-9,12.38,3.64,.3);barrier(0,-9,12.38,.3)
 const core=-1.38
 B(stone,core,5.84,-7.97,3.62,3.68,4.95)
 B(stone,core,2,-9.72,3.62,4,1.45)
 barrier(core,-9.8,3.62,1.31)
 B(alloy,core,7.71,-7.97,3.76,.104,5.07)
 B(zinc,core,7.78,-7.97,3.81,.05,5.12)
 for(const s of [-1,1]){
  B(alloy,s*3.28,.18,-9.16,5.8,.36,.084)
  for(let i=0;i<4;i++)B(zinc,s*(.55+1.52*i),1.99,-9.155,.016,3.28,.018)
  for(const y of [1.41,2.85,3.57])B(zinc,s*3.28,y,-9.156,5.8,.018,.018)
  B(steel,s*5.87,1.98,-9.236,.103,3.87,.118)
  B(alloy,s*5.87,.176,-9.237,.166,.352,.166)
  for(let j=0;j<3;j++)B(alloy,s*5.87,.49+j*1.28,-9.24,.137,.055,.15)
  B(alloy,s*5.32,2.74,-9.262,.309,.165,.24)
  B(cool,s*5.32,2.65,-9.262,.262,.029,.154)
  B(zinc,s*6.12,4.105,-3.94,.12,.264,10.6)
  B(alloy,s*4.75,3.92,-9.166,2.85,.56,.1)
  B(steel,s*4.75,4.21,-9.166,2.89,.036,.17)
 }
 B(alloy,1.88,3.92,-9.166,2.91,.56,.1)
 B(steel,1.88,4.21,-9.166,2.94,.036,.17)
 for(let i=1;i<=6;i++)B(zinc,core,i*1.11,-10.452,3.62,.014,.016)
 for(let i=-1;i<=1;i++)B(zinc,core+i*1.05,4,-10.455,.015,7.3,.016)
 B(alloy,core,1.25,-10.525,2.08,2.5,.18)
 for(const s of [-1,1]){
  B(acoustic,core+s*.49,1.215,-10.624,.96,2.38,.057)
  B(alloy,core+s*.49,1.78,-10.661,.49,.38,.022)
  B(steel,core+s*.49,.24,-10.662,.91,.343,.025)
  B(steel,core+s*.49,1.78,-10.68,.396,.303,.018)
  for(const y of [.55,1.25,2.17])B(steel,core+s*.96,y,-10.66,.036,.162,.042)
  B(dark,core+s*.113,1.133,-10.69,.042,.34,.102)
 }
 B(alloy,core+1.28,1.32,-10.508,.166,.293,.11)
 B(cool,core+1.28,1.393,-10.567,.106,.022,.013)
 for(const s of [-1,1]){
  rod(steel,[core+s*1.38,3.131,-10.45],[core+s*1.38,2.88,-11.231],.022)
  B(alloy,core+s*1.38,3.14,-10.474,.104,.124,.048)
 }
 B(alloy,core,2.83,-10.84,3.16,.121,.9)
 B(cool,core,2.76,-10.94,1.74,.022,.065)
 // Louver sills and drip flashings terminate the joints at the service bay.
 B(zinc,core,4.71,-10.586,2.85,.07,.292)
 B(alloy,core,3.45,-10.493,2.6,.46,.085)
 decal('01   /   SIGNALS',core,3.45,-10.543,1.93,.18,'#eef5ef','',Math.PI)
 B(alloy,core,5.8,-10.5,2.77,2.14,.14)
 for(let i=0;i<19;i++)B(zinc,core,4.84+i*.108,-10.594,2.62,.039,.157).rotation.x=-.36
 for(const s of [-1,1])B(alloy,core+s*.476,5.81,-10.68,.048,2.11,.11)
 for(let i=0;i<3;i++){
  const x=1.57+i*1.14
  B(alloy,x,1.75,-9.26,1.092,1.775,.22)
  for(let j=0;j<15;j++)B(zinc,x,1.032+j*.101,-9.409,.982,.047,.129).rotation.x=-.45
  B(zinc,x,2.688,-9.328,1.135,.065,.39)
 }
 for(const s of [-1,1])barrier(s*5.87,-9.236,.14,.17)
 barrier(2.72,-9.313,3.48,.426)
 B(steel,core,.045,-10.7,2.52,.084,.57)
 barrier(core,-10.53,2.09,.381)
 // Glazed watch bridge. Chamfered wings, projecting brow and recessed soffit.
 const outline=[[-3.12,.07],[-1.51,1.78],[3.81,1.78],[5.71,.055],[5.71,-7.63],[.43,-7.63],[.43,-5.47],[-3.12,-5.47]]
 const brow=[[-3.65,.34],[-1.71,2.39],[4.03,2.39],[6.13,.26],[6.13,-7.99],[.43,-7.99],[.43,-5.47],[-3.65,-5.47]]
 slab(alloy,outline,3.975,.668)
 slab(trim,brow,6.582,.106)
 slab(stone,brow,6.689,.252)
 slab(membrane,brow,6.942,.042)
 const counts=[2,5,2,6,4,0,0,5]
 for(let i=0;i<8;i++){
  if(!counts[i])continue
  const j=(i+1)%8,a=outline[i],b=outline[j]
  bay(a,b,counts[i],4.635,6.61)
  run(steel,a,b,4.48,.058,.199)
  run(alloy,brow[i],brow[j],6.972,.111,.125)
  run(hot,brow[i],brow[j],6.642,.029,.068)
  if(i===3||i===4||i===7){
   const s=i===7?-1:1
   for(let k=0;k<=counts[i];k++){
    const f=k/counts[i],x=a[0]+(b[0]-a[0])*f,z=a[1]+(b[1]-a[1])*f
    if(i===4)B(alloy,x,5.61,z-.158,.08,1.98,.35)
    else B(alloy,x+s*.158,5.61,z,.35,1.98,.08)
   }
  }
 }
 B(alloy,1.1,4.97,.61,6.54,.087,.81)
 for(let i=0;i<4;i++){
  const x=-1.175+i*1.505
  B(alloy,x,4.53,.66,.772,.93,.53)
  B(steel,x,5.17,.687,.073,.38,.062)
  B(dark,x,5.36,.72,.823,.45,.062).rotation.x=.125
  B(zinc,x,5.33,.76,.552,.03,.012)
  B(alloy,x,4.95,-.54,.526,.872,.183)
  B(steel,x,4.382,-.54,.066,.746,.066)
  B(alloy,x,4.625,-.325,.51,.082,.497)
  B(zinc,x,4.06,-.54,.44,.071,.38)
  B(cool,x,6.55,-1.18,.057,.041,3.85)
 }
 // Service walk, rooftop drainage, equipment curbs, feed lines and lightning rail.
 for(let j=0;j<12;j++){
  const x=-3.03+.748*j
  B(steel,x,6.997,-2.51,.027,.028,5.344)
  if(x>.54)B(steel,x,6.997,-6.51,.027,.028,2.65)
 }
 for(let j=0;j<10;j++){
  const y=j>=4&&j<=5?7.164:7.013
  B(zinc,1.81,y,-5.91+j*.64,.87,.059,.618)
  if(y>7.1)B(alloy,1.81,7.072,-5.91+j*.64+(j===4?-.216:.216),.806,.165,.106)
 }
 for(const [x,z,y,r] of [[-4.63,-1,4,.48],[4.47,-3.1,6.99,.43]]){
  B(alloy,x,y+.092,z,r*2,.184,r*2)
  rod(zinc,[x,y+.184,z],[x,y+.334,z],r*.78)
  for(const d of [-1,1])for(const e of [-1,1])rod(steel,[x+d*r*.82,y+.17,z+e*r*.82],[x+d*r*.82,y+.222,z+e*r*.82],.032)
 }
 B(alloy,-.19,7.057,-3,2.79,.151,.41)
 for(let j=0;j<3;j++){
  const z=-3.18+j*.17
  rod(steel,[1.15,7.09,z],[4.35,7.09,z],.036)
 }
 B(alloy,-4.64,4.54,-5.5,1.84,1.08,2.91)
 for(let i=0;i<11;i++)for(const d of [-1,1])
  B(zinc,-4.64+d*.931,4.121+i*.081,-5.5,.081,.035,2.75).rotation.z=d*.46
 for(const z of [-6.16,-4.82]){
  rod(dark,[-4.64,5.07,z],[-4.64,5.105,z],.586,.586,32)
  for(let j=0;j<12;j++)B(steel,-4.64,5.119,z,1.16,.022,.019).rotation.y=j*Math.PI/12
  rod(zinc,[-4.64,5.12,z],[-4.64,5.17,z],.135)
 }
 // Recessed louver on the west riser, roof access ladder and grab rails.
 B(alloy,-3.205,5.815,-6.78,.055,2.935,2.19)
 for(let j=0;j<18;j++)B(zinc,-3.27,5.815,-7.79+j*.119,.142,2.87,.049).rotation.y=.39
 for(const y of [4.32,7.31])B(alloy,-3.28,y,-6.78,.24,.075,2.28)
 for(const y of [4.54,5.69,6.84])B(zinc,-3.195,y,-9.18,.012,.013,2.48)
 // Port identification panel under the antenna deck.
 B(alloy,-3.215,6.19,-8.433,.077,1.343,1.002)
 decal('01',-3.262,6.255,-8.433,.722,.546,'#f3e8d5','',-rad)
 B(hot,-3.258,5.776,-8.433,.014,.038,.689)
 for(const z of [-9.68,-9.08]){
  rod(steel,[-3.57,4.22,z],[-3.57,8.46,z],.033)
  rod(steel,[-3.57,8.46,z],[-3.05,8.46,z],.033)
  rod(steel,[-3.05,8.46,z],[-3.05,7.79,z],.033)
  for(let i=0;i<4;i++)rod(alloy,[-3.19,4.42+i*.968,z],[-3.57,4.42+i*.968,z],.032)
 }
 // Landing projects over the rear parapet on steel brackets.
 B(alloy,-3.833,3.919,-9.51,1.299,.17,1.45)
 for(const x of [-4.36,-3.31]){
  B(alloy,x,3.116,-9.186,.165,.285,.09)
  rod(steel,[x,3.11,-9.153],[x,3.85,-10.134],.047)
 }
 for(let k=0;k<12;k++)rod(steel,[-3.57,4.293+k*.3,-9.68],[-3.57,4.293+k*.3,-9.08],.022)
 // Guard the exposed edge of the service deck, leaving the sight lines clear.
 for(const [x1,z1,x2,z2,n] of [[-6.12,-9,-6.12,.86,6],[-6.12,-9,-4.45,-9,1],[.85,-9,6.12,-9,4],[6.12,-9,6.12,.86,6]]){
  for(let i=0;i<=n;i++){
   const x=x1+(x2-x1)*i/n,z=z1+(z2-z1)*i/n
   B(alloy,x,4.506,z,.045,1.04,.045)
   B(steel,x,4.055,z,.169,.113,.167)
  }
  for(const y of [4.516,5.021])run(steel,[x1,z1],[x2,z2],y,.037,.037)
 }
 // Parapet flashing terminates the high roof. A pair of isolated feeds
 // runs from the riser to the antenna plinth rather than across the walkway.
 for(const x of [core-1.82,core+1.82])B(alloy,x,7.867,-7.97,.077,.142,5.02)
 for(const z of [-10.45,-5.49])B(alloy,core,7.867,z,3.66,.142,.068)
 for(let j=0;j<2;j++){
  const x=.51+j*.118
  rod(zinc,[x,7.111,-6.42],[x,7.111,-3.08],.041)
  rod(zinc,[x,7.111,-6.42],[x,7.516,-6.42],.041)
  rod(zinc,[x,7.516,-6.42],[.43,7.516,-6.42],.041)
 }
 for(const z of [-8.83,-7.73]){
  B(steel,core-.847,7.991,z,.122,.105,.188)
  B(alloy,core+.731,8.085,z,.106,.08,.146)
 }
 B(alloy,core,7.863,-8.28,1.79,.173,1.54)
 B(zinc,core,7.991,-8.28,1.64,.113,1.398)
 for(let i=0;i<5;i++)B(steel,core,8.064,-8.82+i*.27,1.59,.04,.038)
 return {stone,wood,trim,alloy}
}
