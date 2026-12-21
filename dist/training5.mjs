import {track} from './epdm.mjs'
// Physical training room. All fixtures share the room's material batches.
export function trainingProps({T,mat,B,rod,put,steel,dark,wood,blue,white,yellow,green,glass,mark,barrier,red,hot,cool,x:rx,z:rz}){
 const pi=Math.PI, sides=[-1,1],rubber=mat('rubber_tiles',0x2c3237,.87,.026),
       vinyl=mat('@grey_plaster',0x345576,.9,.025),alloy=mat('@grey_plaster',0xd0d5d7,.33,.52)
 const axle=(m,x,y,z,w,r,n=10)=>rod(m,[x-w*.5,y,z],[x+w*.5,y,z],r,r,n)
 const pipe=(m,a,b,r=.022)=>rod(m,a,b,r,r,7)
 function foot(x,z,w){
  axle(steel,x,.101,z,w,.043)
  for(let sign of sides)axle(rubber,x+sign*w*.46,.101,z,.091,.061)
 }
 function oval(m,x,y,z,a,b,c){
  const mesh=put(new T.SphereGeometry(1,10,6),m,x,y,z)
  mesh.scale.set(a,b,c)
 }
 // Narrow measured rubber strip, a full-width clear walkway between stations.
 // The strip sits a step west of room centre so the incline bench foot
 // stays clear of its east line.
 const cx=rx-.3
 track(T,put,cx,rz,9)
 for(let s of sides){
  B(white,cx+s*.931,.049,rz,.035,.002,14.16)
  for(let k=0;k<=28;k++){
   const w=k%2?.094:.251
   B(white,cx+s*(.931-w/2),.049,rz-7+k*.5,w,.002,k%2?.014:.039)
  }
  for(let zz of [rz-7,rz+7])B(white,cx+s*.354,.049,zz,.707,.002,.04)
 }
 // Two cushioned running decks. Each console is tilted toward its runner.
 function treadmill(x,z,active){
  barrier(x,z,.93,2.15)
  B(rubber,x,.108,z,.895,.126,2.071)
  B(dark,x,.194,z,.822,.087,2.068)
  B(rubber,x,.246,z+.176,.654,.027,1.746)
  for(let i=0;i<21;i++)B(dark,x,.26,z+.997-i*.079,.624,.004,.012)
  for(let s of sides){
   const a=x+s*.401
   B(steel,a,.252,z+.112,.108,.085,1.91)
   B(alloy,a,.298,z+.121,.051,.011,1.819)
   B(rubber,a,.213,z+1.032,.117,.122,.116)
   B(red,a,.225,z+1.096,.063,.041,.006)
   pipe(alloy,[a,.236,z-.886],[a,1.148,z-.518],.045)
   pipe(dark,[a,.237,z-.887],[a,.461,z-.798],.056)
   pipe(dark,[a,1.148,z-.518],[a,1.028,z+.074],.037)
   pipe(rubber,[a,1.105,z-.297],[a,1.026,z+.087],.039)
   pipe(steel,[a,1.129,z-.52],[x+s*.27,1.229,z-.648],.024)
   B(blue,a,.395,z-.689,.116,.047,.384).rotation.x=.387
  }
  B(dark,x,.307,z-.884,.815,.183,.399,.065)
  axle(dark,x,1.084,z-.428,.793,.04)
  axle(alloy,x,1.085,z-.427,.349,.044)
  B(red,x,1.099,z-.393,.089,.061,.042)
  function panel(m,dx,dy,depth,w,h,d){
   const a=-.458
   B(m,x+dx,1.324+Math.cos(a)*dy-Math.sin(a)*depth,z-.628+Math.sin(a)*dy+Math.cos(a)*depth,w,h,d).rotation.x=a
  }
  panel(dark,0,0,0,.744,.391,.125)
  panel(steel,0,.029,.068,.656,.274,.017)
  panel(glass,0,.029,.083,.619,.243,.021)
  if(active){
   for(let j=0;j<18;j++){
    const v=.021+.085*(.5+.5*Math.sin(j*.48+.2))+.023*Math.sin(2.5*j)
    panel(j===13?hot:cool,-.24+j*.028,-.054+v*.5,.096,.014,v,.005)
   }
   for(let i=0;i<3;i++)panel(i===0?hot:cool,-.192+i*.166,.112,.096,.099,.014,.005)
  }
  for(let j=-4;j<=4;j++)panel(j===0?red:Math.abs(j)===4?yellow:alloy,j*.062,-.146,.067,.044,.025,.024)
 }
 treadmill(52.24,.418,false)
 treadmill(53.69,.418,true)
 // Belts, flywheels, pedals and adjustable contact points.
 function cycle(x,z,phase){
  barrier(x,z,.78,1.55)
  for(let j of sides)foot(x,z+j*.531,.711)
  B(blue,x,.168,z,.122,.094,1.169)
  pipe(alloy,[x,.199,z+.557],[x,.92,z-.366],.051)
  pipe(dark,[x,.193,z-.655],[x,1.021,z-.358],.048)
  pipe(blue,[x,.207,z-.14],[x,.854,z+.288],.047)
  pipe(steel,[x,.815,z+.261],[x,.964,z+.352],.028)
  pipe(red,[x,.691,z+.172],[x,.826,z+.253],.052)
  B(dark,x,.986,z+.285,.071,.038,.278)
  oval(rubber,x,1.04,z+.321,.119,.041,.128)
  oval(rubber,x,1.031,z+.205,.071,.042,.138)
  axle(dark,x,.462,z-.461,.108,.294,22)
  axle(steel,x,.462,z-.461,.119,.251,22)
  axle(blue,x,.462,z-.461,.132,.222,22)
  axle(red,x,.462,z-.461,.136,.131,18)
  axle(alloy,x,.462,z-.461,.207,.06)
  axle(rubber,x,.385,z+.059,.18,.142,16)
  B(dark,x+.075,.411,z-.17,.048,.144,.573).rotation.x=.136
  for(let s of sides){
   let a=x+s*.124,y=.385+s*.184*Math.cos(phase),b=z+.059+s*.184*Math.sin(phase)
   pipe(steel,[a,.385,z+.059],[a,y,b],.019)
   B(dark,a+s*.054,y,b,.123,.039,.092)
   pipe(dark,[x+s*.251,1.145,z-.254],[x+s*.251,1.202,z-.549],.027)
   pipe(rubber,[x+s*.251,1.201,z-.549],[x+s*.175,1.294,z-.578],.028)
  }
  pipe(alloy,[x,.951,z-.388],[x,1.145,z-.254],.03)
  axle(rubber,x,1.145,z-.254,.552,.026)
  B(dark,x,1.249,z-.41,.187,.128,.051).rotation.x=-.63
  B(glass,x,1.272,z-.376,.164,.092,.018).rotation.x=-.63
 }
 cycle(59.422,.416,.65);cycle(61.124,.416,-1.38)
 // Incline bench and low, split pad inside the barbell cage.
 function bench(x,z,ang){
  for(let s of sides)foot(x,z+.51*s,.59)
  B(steel,x,.179,z,.087,.109,1.131)
  B(blue,x,.286,z+.28,.098,.244,.117)
  const len=.884,a=z+.141,top=a-len*Math.cos(ang),h=.466+len*Math.sin(ang)
  pipe(steel,[x,.189,z-.515],[x,.386+Math.sin(ang)*.65,a-Math.cos(ang)*.65],.032)
  pipe(dark,[x,.36,a],[x,h-.102,top],.048)
  axle(alloy,x,.353,a,.282,.052)
  B(vinyl,x,.466,z+.38,.363,.109,.407,.046)
  B(vinyl,x,(.466+h)*.5,(a+top)*.5,.326,.111,len,.045).rotation.x=ang
  B(dark,x,h+.068*Math.sin(ang),top-.068*Math.cos(ang),.326,.113,.134,.035).rotation.x=ang
  for(let s of sides)B(white,x+s*.165,(.466+h)*.5,(a+top)*.5,.003,.009,len-.081).rotation.x=ang
 }
 bench(59.45,-3.692,.878);barrier(59.45,-3.69,.674,1.47)
 function cage(x,z){
  barrier(x,z+.163,2.582,2.72)
  B(rubber,x,.058,z+.12,3.039,.038,2.973)
  B(wood,x,.081,z+.12,1.307,.013,2.941)
  bench(x,z+.426,0)
  for(let s of sides){
   const a=x+s*.579
   B(blue,a,.131,z,.113,.093,2.066)
   for(let j of sides){
    const b=z+.673*j
    B(alloy,a,1.328,b,.089,2.406,.093)
    B(dark,a,.152,b,.196,.155,.19)
    B(blue,a,2.413,b,.123,.184,.117)
    for(let k=0;k<16;k++)B(dark,a,.488+k*.107,b+.049,.028,.035,.007)
    pipe(steel,[a,1.979,b],[a,2.45,b-j*.433],.025)
   }
   B(blue,a,2.473,z,.085,.089,1.482)
   B(dark,a,.831,z,.079,.076,1.323)
   B(dark,a,1.268,z-.529,.118,.081,.39)
   B(yellow,a,1.331,z-.383,.13,.079,.093)
   for(let [j,m] of [blue,dark,red].entries()){
    const c=x+s*(.742+j*.072)
    axle(m,c,1.347,z-.467,.069,.228-j*.017,20)
    axle(rubber,c,1.347,z-.467,.073,.164-j*.011,16)
   }
   axle(alloy,x+s*.943,1.347,z-.467,.06,.082,12)
   axle(yellow,x+s*.999,1.347,z-.467,.054,.049)
  }
  axle(alloy,x,1.347,z-.467,2.25,.021,12)
  axle(dark,x,1.347,z-.467,.235,.022)
  axle(blue,x,2.451,z-.671,1.14,.052)
  axle(steel,x,2.41,z+.68,1.211,.025)
  for(let s of sides)axle(rubber,x+s*.399,2.41,z+.68,.235,.032)
 }
 cage(60.35,-8.594)
 // Dumbbell pairs face the room, organized by size on two staggered shelves.
 function bells(x,z){
  barrier(x,z,.767,3.64)
  for(let s of sides){
   const b=z+s*1.656
   B(blue,x,.09,b,.756,.094,.124)
   pipe(alloy,[x+.245,.122,b],[x-.251,1.087,b],.044)
  }
  for(let j=0;j<2;j++){
   const y=.531+.419*j,a=x+.113-.251*j
   for(let s of sides)B(steel,a+s*.12,y,z,.055,.076,3.46)
   for(let k=0;k<10;k++){
    const v=z+(k-4.5)*.324,r=.128-.034*j-.006*Math.floor(k/2)
    axle(alloy,a,y+.038+r,v,.279,.018,7)
    for(let s of sides)axle(rubber,a+.128*s,y+.036+r,v,.109,r,6)
    axle(j?blue:steel,a+.19,y+.036+r,v,.017,r*.47,6)
    B(yellow,a+.201,y+.036+r,v,.006,.01,.036)
   }
  }
 }
 bells(51.97,-4.365)
 function kettles(x,z){
  barrier(x,z,1.782,.511)
  for(let s of sides)B(steel,x+s*.754,.218,z,.098,.349,.421)
  B(blue,x,.381,z,1.777,.094,.453)
  for(let i=0;i<5;i++){
   const a=x+(i-2)*.331,r=.13-i*.009,y=.425+r
   oval(dark,a,y,z,r,r,r)
   axle([red,yellow,green,blue,steel][i],a,y+r*1.819,z,r*1.537,.024)
   for(let s of sides)pipe(rubber,[a+s*r*.62,y+r*.48,z],[a+s*r*.745,y+r*1.819,z],.023)
  }
 }
 kettles(54.381,-2.473)
 // A dual cable station, exposed plates, rails, pulleys and hanging grips.
 function cable(x,z){
  barrier(x,z,3.429,1.252)
  B(blue,x,2.455,z,2.918,.181,.144)
  B(alloy,x,.149,z-.399,2.934,.116,.149)
  for(let s of sides){
   const a=x+s*1.316
   B(dark,a,.103,z,.539,.122,1.227)
   B(blue,a,1.316,z-.401,.48,2.324,.091)
   B(blue,a,2.442,z,.524,.176,1.069)
   B(red,a,2.442,z+.539,.353,.073,.019)
   for(let v of [-.154,.154]){
    pipe(alloy,[a+v,.119,z],[a+v,2.39,z],.021)
    B(steel,a+v,1.275,z+.419,.046,2.34,.054)
   }
   for(let i=0;i<15;i++){
    const y=.201+i*.058
    B(dark,a,y,z,.418,.052,.241)
    B(steel,a-.113,y,z+.125,.044,.025,.009)
   }
   B(yellow,a,.55,z+.143,.058,.033,.066)
   pipe(steel,[a,1.052,z],[a,2.316,z],.008)
   pipe(steel,[a,2.316,z+.459],[a,1.574,z+.459],.008)
   for(let v of [0,.452])axle(dark,a,2.266,z+v,.054,.097,12)
   pipe(alloy,[a,2.344,z],[a,2.344,z+.455],.011)
   for(let v of sides)pipe(steel,[a,1.585,z+.459],[a+v*.119,1.348,z+.49],.013)
   axle(rubber,a,1.348,z+.49,.287,.022)
   pipe(steel,[x+s*1.083,2.443,z],[x+s*.567,2.228,z+.123],.032)
   axle(rubber,x+s*.444,2.228,z+.123,.306,.033)
  }
  mark('HUMAN   PERFORMANCE',x,2.456,z+.078,1.625,.116,'#172834','#efeee9')
 }
 cable(53.84,-9.352)
 // Free-standing striking bag and weighted base.
 const x=61.561,z=-3.462
 barrier(x,z,.823,.824)
 rod(rubber,[x,.044,z],[x,.41,z],.412,.344,18)
 rod(dark,[x,.408,z],[x,.688,z],.141,.119,14)
 rod(vinyl,[x,.62,z],[x,1.994,z],.227,.227,20)
 for(let y of [.667,.745,1.794,1.926])rod(y===1.794?red:rubber,[x,y,z],[x,y+.055,z],.233,.233,20)
 // East and north floor gained in the scale-up: rowers on the east
 // wall, plate storage and plyo boxes on the north wall, med balls,
 // stretching mats, water cooler, WOD board and wall clock.
 function rower(x,z){
  barrier(x,z,.92,2.5)
  B(dark,x,.32,z,.08,.5,.08)
  rod(dark,[x,.55,z-.95],[x,.55,z+.95],.19,.19,14)
  B(rubber,x,.58,z+.1,.34,.05,.5)
  B(dark,x,.5,z-.72,.3,.28,.06)
  B(steel,x,.78,z-.95,.5,.04,.04)
  pipe(alloy,[x-.2,.8,z-.95],[x,.62,z-.2],.02)
  B(dark,x,.64,z-.18,.26,.04,.09)
  for(let s of sides)B(dark,x+s*.3,.09,z+.95,.07,.18,.3)
 }
 rower(64.3,-6.5);rower(64.3,-9.6)
 barrier(62.5,-12.35,2.7,.62)
 for(let s of sides){
  const a=62.5+s*1.25
  pipe(steel,[a,.06,-12.6],[a,1.06,-12.1],.03)
  pipe(steel,[a,.06,-12.1],[a,1.06,-12.6],.03)
 }
 for(const [px,pr] of [[61.7,.28],[62.15,.25],[62.55,.28],[62.95,.22],[63.3,.25]]){
  rod(dark,[px,.62,-12.52],[px,.62,-12.18],pr,pr,18)
  rod(steel,[px,.62,-12.44],[px,.62,-12.26],.05,.05,10)
 }
 function plyo(x,z,h){
  B(wood,x,h/2,z,.76,h,.57)
  B(dark,x,h+.006,z,.78,.012,.59)
 }
 plyo(63.6,-11.7,.6);plyo(64.45,-11.7,.45);plyo(63.6,-11.05,.75)
 barrier(64,-11.4,1.9,1.3)
 barrier(64.55,-1.5,.62,2.3)
 for(const j of [-1,1])pipe(steel,[64.55,.25,-1.5+j*1.05],[64.55,1.15,-1.5+j*1.05],.026)
 for(const j of [-1,1])pipe(steel,[64.55,.25,-1.5+j*1.05],[64.55,.25,-1.5-j*1.05],.026)
 for(const [bz,br,bm] of [[-2.25,.17,red],[-1.75,.15,yellow],[-1.25,.17,green],[-.78,.14,blue]]){
  const ball=put(new T.SphereGeometry(br,14,10),bm,64.55,.98,bz);ball.castShadow=true
 }
 B(vinyl,63.1,.045,.9,1.85,.03,.62,.04)
 B(vinyl,63.1,.045,1.75,1.85,.03,.62,-.03)
 for(let i=0;i<3;i++)rod(green,[62.15,.5,.6+i*.34],[62.15,1.42,.6+i*.34],.068,.068,10)
 barrier(62.7,1,2.2,2.2)
 barrier(61.9,2.25,.46,.46)
 B(dark,61.9,.3,2.25,.4,.6,.4)
 rod(glass,[61.9,.62,2.25],[61.9,1.28,2.25],.145,.145,12)
 B(white,61.9,1.31,2.25,.1,.07,.1)
 B(dark,65.4,1.78,-4.6,.05,1.56,2.7)
 B(white,65.37,1.78,-4.6,.03,1.44,2.56)
 mark('WOD',65.35,2.32,-4.6,1.5,.3,'#f4f6f4','#223140',-pi/2)
 for(let i=0;i<4;i++)B(dark,65.35,1.98-i*.24,-5.35,0.012,.028,1.05)
 rod(dark,[65.4,2.9,-8.6],[65.28,2.9,-8.6],.2,.2,20)
 rod(white,[65.28,2.9,-8.6],[65.24,2.9,-8.6],.17,.17,20)
 pipe(dark,[65.23,2.9,-8.6],[65.23,3.02,-8.52],.012)
 pipe(dark,[65.23,2.9,-8.6],[65.23,2.82,-8.47],.012)
}
