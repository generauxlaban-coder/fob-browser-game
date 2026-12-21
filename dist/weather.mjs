import {lightLimits} from './light-limits.mjs'
import {rooms} from './campus.mjs'
import {buildMirror} from './mirror.mjs'
import * as T from './three.module.min.js'
const tex=new T.TextureLoader(), C=x=>new T.Color(x)
export function texture(src,linear=false){
 const m=tex.load(src);if(!linear)m.colorSpace=T.SRGBColorSpace
 m.wrapS=m.wrapT=T.RepeatWrapping;m.anisotropy=8;return m
}
const common=`
float hash(vec2 p) {
 vec3 b=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));b+=dot(b,b.yzx+33.33);return fract((b.x+b.y)*b.z);
}
float val(vec2 p){
 vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}`
export function weather({scene,base,sun,sky,cam,r,s,lamp}){
 const time={value:0},day={value:1},dusk={value:1},sunDir={value:new T.Vector3()},haze={value:C(0x849598)}
 const moon=texture('materials/qwantani_night_puresky_sky.jpg'),morning=texture('ridge/clouds.jpg'),evening=texture('ridge/dusk.jpg')
 // One continuous daylight curve. At 17:34 the sun altitude is .113,
 // below the ramp, so the sunset retains its original sky and illumination.
 const daylight={value:0}
 let ambient=0
 // Use r160's renderer-wide exposure hook. Roll off only bright highlights
 // when raising exposure. Unity exposure leaves the original sunset intact.
 T.ShaderChunk.tonemapping_pars_fragment=T.ShaderChunk.tonemapping_pars_fragment.replace(
  'vec3 CustomToneMapping( vec3 color ) { return color; }', `
  vec3 CustomToneMapping( vec3 color ) {
   if (toneMappingExposure <= 1.) return color;
   vec3 exposed=color*toneMappingExposure;
   vec3 excess=max(exposed-.62,0.);
   vec3 shoulder=excess/(1.+excess/.38);
   return exposed+(shoulder-excess)*smoothstep(1.,1.12,toneMappingExposure);
  }`)
 r.toneMapping=T.CustomToneMapping
 installRoomLighting()
 const uniforms={time,day,dusk,daylight,sunDir,haze,moon:{value:moon},morning:{value:morning},evening:{value:evening}}
 const dome=new T.Mesh(new T.SphereGeometry(205,48,28),new T.ShaderMaterial({uniforms,extensions:{derivatives:true,shaderTextureLOD:true},side:T.BackSide,depthWrite:false,
 vertexShader:`varying vec3 direction;void main(){direction=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec3 direction;uniform sampler2D moon,morning,evening;uniform vec3 sunDir,haze;uniform float time,day,dusk,daylight;
 void main(){
 vec3 v=normalize(direction);float tilt=asin(v.y)*.31831;
 float az=atan(v.x,-v.z)*.159155;
 vec2 a=vec2(.618+az-time*.00015,clamp(.436+tilt*1.41,.502,.995));
 // atan jumps one full turn at south. Use the short wrapped difference
 // for mip selection so adjacent pixels sample the same cloud detail.
 #if defined(texture2DGradEXT) || defined(GL_EXT_shader_texture_lod)
 vec2 dx=dFdx(a),dy=dFdy(a);
 dx.x-=floor(dx.x+.5);dy.x-=floor(dy.x+.5);
 vec3 cloud=texture2DGradEXT(evening,a,dx,dy).rgb;
 vec3 blue=texture2DGradEXT(morning,a+vec2(.017,0.),dx,dy).rgb;
 vec3 stars=texture2DGradEXT(moon,vec2(.39+az,.5+tilt),vec2(dx.x,dFdx(tilt)),vec2(dy.x,dFdy(tilt))).rgb;
 #else
 vec3 cloud=texture2D(evening,a).rgb;
 vec3 blue=texture2D(morning,a+vec2(.017,0.)).rgb;
 vec3 stars=texture2D(moon,vec2(.39+az,.5+tilt)).rgb;
 #endif
 stars*=vec3(.096,.17,.28);
 vec3 C=mix(stars,pow(blue,vec3(1.44))*vec3(.91,1.,1.19),day);
 // Add skylight to the unlit underside of the existing daytime clouds.
 vec3 scattering=vec3(.047,.202,.444)+vec3(.24,.18,.11)*C.g;
 C+=daylight*scattering*max(vec3(0.),1.-C);
 C=mix(C,pow(cloud,vec3(1.56))*vec3(1.52,1.17,.97),dusk);
 float l=max(dot(v,sunDir),0.);
 C+=vec3(1.,.51,.18)*(2.35*pow(l,414.)+.19*pow(l,20.)+10.*smoothstep(.99993,1.,l))*dusk;
 C+=vec3(1.,.96,.77)*pow(l,800.)*day*(1.-dusk);
 C=mix(haze,C,smoothstep(-.07,.115,v.y));
 gl_FragColor=vec4(C,1.);
 #include <colorspace_fragment>
 }`}))
 dome.renderOrder=2000;scene.add(dome)
 let env=tex.load('materials/reflection.jpg',t=>{t.mapping=T.EquirectangularReflectionMapping;t.colorSpace=T.SRGBColorSpace;scene.environment=t})
 r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;r.shadowMap.autoUpdate=false;sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);scene.add(sun.target)
 Object.assign(sun.shadow.camera,{left:-88,right:88,top:88,bottom:-88,near:1,far:208});sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.00032;sun.shadow.normalBias=.022
 function update(h,mission){
 let a=(h-6)*Math.PI/12,alt=Math.sin(a),d=T.MathUtils.smoothstep(alt,-.22,.18),e=1-T.MathUtils.smoothstep(Math.abs(alt-.09),.025,.43)
 const high=daylight.value=T.MathUtils.smoothstep(alt,.2,.72)
 day.value=d;dusk.value=e;sunDir.value.set(-.071,Math.max(.207,alt*1.15),Math.cos(a)).normalize()
 sun.position.copy(sunDir.value).multiplyScalar(104).add(sun.target.position)
 sun.color.set(0xfff1d1).lerp(C(0xffb063),e).lerp(C(0xfff6e5),high)
 sun.intensity=.04+d*(2.3+alt*.88)+2.2*e+1.71*high
 sky.color.set(0x7399ce).lerp(C(0xdbeaff),d*.72).lerp(C(0xb5c8ea),e).lerp(C(0xe2f1ff),high)
 sky.groundColor.set(0x747474).lerp(C(0xa38d7c),e).lerp(C(0xbabbbb),high)
 ambient=.33+1.61*d+.32*e+1.20*high
 sky.intensity=ambient
 haze.value.set(0x213445).lerp(C(0x9badb8),d).lerp(C(0xcfb59a),e*.42).lerp(C(0xb9d9f5),high)
 scene.fog.color.copy(haze.value);scene.fog.density=mission?.012:.008
 scene.background.copy(haze.value)
 if(Math.abs(h-(update.last||-9))>.038||update.prevMission!==mission){r.shadowMap.needsUpdate=true;update.last=h;update.prevMission=mission}
 }
 // Low resolution mirror pass for building and vehicle detail. World-space reflection rays
 // supplement the rasterized image by intersecting the individual emissive panels.
 let rt=new T.WebGLRenderTarget(384,192,{minFilter:T.LinearFilter,generateMipmaps:false})
 rt.texture.generateMipmaps=false;rt.texture.minFilter=T.LinearFilter
 const mirror=new T.PerspectiveCamera(),mt=new T.Matrix4(),v=new T.Vector3()
 const surf=new T.MeshStandardMaterial({map:texture('finishes/course_diff.jpg'),normalMap:texture('finishes/course_nor_gl.jpg',true),roughness:.96,metalness:0,color:0xd6d9da})
 surf.map.repeat.set(140/2.8,116/2.8);surf.normalMap.repeat.copy(surf.map.repeat);surf.normalScale.set(.66,.66)
 const floor=new T.Mesh(new T.PlaneGeometry(140,116),surf);floor.rotation.x=-Math.PI/2;floor.position.set(0,0,0);floor.receiveShadow=true;floor.renderOrder=1000;floor.userData.ground=true;base.add(floor)
 const u={marks:{value:texture('ridge/markings.png',true)},aoGround:{value:texture('ridge/occlusion.jpg',true)},noon:day,mirrorTex:{value:rt.texture},mVP:{value:mt},wet:{value:1},flakeTex:{value:texture('ridge/cracked_concrete_02_diff.jpg')},grit:{value:texture('ridge/hangar_concrete_floor_diff.jpg')},groundTime:time,truckHere:{value:1}}
 surf.onBeforeCompile=sh=>{
 Object.assign(sh.uniforms,u)
 sh.vertexShader='varying vec3 vGround;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvGround=(modelMatrix*vec4(position,1.)).xyz;')
 sh.fragmentShader=`
 varying vec3 vGround;uniform mat4 mVP;uniform sampler2D mirrorTex,flakeTex,grit,aoGround,marks;uniform float noon,wet,groundTime,truckHere;
 ${common}
 float sdRect(vec2 p,vec2 b){vec2 q=abs(p)-b;return length(max(q,0.0))+min(max(q.x,q.y),0.);}
 float rect(vec2 p,vec2 s){return 1.-smoothstep(-.012,.012,sdRect(p,s));}
 float shadowAt(vec2 p,vec2 b){return 1.-.83*exp(-max(sdRect(p,b),0.)*2.7);}
 // Single bounce: ray / rectangular area emitter intersection, softened by footprint
 vec3 lightRay(vec3 o,vec3 d,vec3 center,vec2 halfSize,vec3 emission,float spread){
 float t=(center.z-o.z)/(d.z+.00001);
 vec2 delta=(o+d*t-center).xy;
 float edge=max(0.,sdRect(delta,halfSize));
 return t<0.?vec3(0.):emission*exp(-edge/(spread*t+.008))*min(1.,5./t);
 }
 `+sh.fragmentShader.replace('#include <map_fragment>',`
 #include <map_fragment>
 vec2 xz=vGround.xz;
 vec2 groundUV=xz*vec2(1./140.,-1./116.)+.5;
 vec3 lines=texture2D(marks,groundUV).rgb;
 vec3 cc=texture2D(flakeTex,xz*.11).rgb;
 vec3 detail=texture2D(grit,mat2(.116,.081,-.081,.116)*xz).rgb;
 float contact=texture2D(aoGround,groundUV).r;
 float poolNoise=val(xz*.46)+.47*val(xz*1.15)+.39*cc.g;
 float paintwear=clamp(.62+(detail.r+cc.g)*1.08,.63,.97);
 // Stagger binder wear across the road without a square tile overlay.
 diffuseColor.rgb*=.90+.26*poolNoise+.23*cc.g;
 diffuseColor.rgb=mix(diffuseColor.rgb,detail*.9,lines.b);

 float white=smoothstep(.14,.86,lines.r),yellow=smoothstep(.14,.86,lines.g);
 // Ten centimetre stall stripes on the road itself. Filter the edges
 // in screen space to preserve coverage at grazing angles.
 vec2 lot=vec2(xz.x-23.25,xz.y+4.);
 float stripe=abs(mod(lot.x+1.75,3.5)-1.75);
 float aa=max(fwidth(lot.x)*.58,.003);
 if(lot.x>-.4&&lot.x<10.9&&abs(lot.y)<3.78)
  white=(1.-smoothstep(.05-aa,.05+aa,stripe))*min(1.,.08/aa);
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.63,.64,.57),min(1.,white)*paintwear*.81);
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.98,.51,.06),min(1.,yellow)*paintwear*.94);
 float apron=1.-smoothstep(-30.,-13.,xz.x);
 float puddle=smoothstep(.83,1.12,poolNoise+detail.g*.15)*wet*(1.-.69*apron);
 // Dry aggregate between wheel paths. The plaza carries a coarser
 // non-slip finish than the poured slabs under the covered entrances.
 vec3 aggregate=texture2D(grit,mat2(.62,-.37,.37,.62)*xz).rgb;
 vec2 course=(xz+vec2(.825,0.))/vec2(1.65,1.2);
 course.x+=.5*mod(floor(course.y),2.);
 vec2 slab=abs(fract(course)-.5);
 float plaza=1.-smoothstep(-.08,.04,sdRect(xz-vec2(0.,12.),vec2(3.33,6.82)));
 float joint=smoothstep(.496,.5,max(slab.x,slab.y));
 float batchTone=hash(floor(course));
 vec3 paving=(.225+detail*.32+aggregate*.51)*vec3(1.,.99,.96)*(.95+.1*batchTone)*(1.-joint*.34);
 diffuseColor.rgb=mix(diffuseColor.rgb,paving,plaza);
 diffuseColor.rgb*=.76+.69*aggregate.r;
 // Dual tracks bend as they leave the apron. A worn shortcut leads
 // from the pedestrian approach to the mat at the command doors.
 float scuff=.6+.4*smoothstep(.06,.44,aggregate.r);
 if(abs(xz.x-28.)<6.&&xz.y> -6.&&xz.y<4.){
  float t=mod(lot.x,3.5)-1.75+.042*lot.y+.042*max(lot.y-3.,0.)*max(lot.y-3.,0.);
  float track=1.-smoothstep(.045,.16,abs(abs(t)-.88));
  diffuseColor.rgb*=1.-.19*scuff*track*(1.-smoothstep(4.,8.,lot.y));
 }
 if(xz.y>24.&&xz.y<35.&&abs(xz.x+42.)<8.){
  float t=mod(xz.x+44.5,5.)-2.5+.015*(xz.y-25.)*(xz.y-25.);
  diffuseColor.rgb*=1.-.21*scuff*(1.-smoothstep(.05,.19,abs(abs(t)-.91)))*(1.-smoothstep(28.,35.,xz.y));
 }
 float walk=(1.-smoothstep(.28,1.51,abs(xz.x-.17)))*(1.-smoothstep(4.,16.,abs(xz.y-4.)));
 diffuseColor.rgb*=1.-walk*scuff*.126;
 if(abs(xz.x)<3.6&&xz.y>2.&&xz.y<5.5){
  float rim=abs(sdRect(xz-vec2(0.,3.24),vec2(1.29,.82)));
  float shoe=1.-smoothstep(.08,.6,abs(abs(xz.x)-.32));
  float drag=shoe*(1.-smoothstep(.03,1.12,abs(xz.y-4.1)));
  diffuseColor.rgb*=1.-(.34*(1.-smoothstep(.0,.16,rim))+.22*drag)*scuff;
 }
 puddle*=mix(.73,.21,plaza);
 float grime=contact;
 for(int k=0;k<3;k++){
  vec2 centre=k==0?vec2(6.1,9.52):k==1?vec2(10.65,20.7):vec2(38.3,28.3);
  grime*=shadowAt(vec2(k==2?xz.x:abs(xz.x),xz.y)-centre,vec2(2.11,.47));
 }
 grime*=shadowAt(xz-vec2(20.35,9.5),vec2(2.11,.47));
 grime*=mix(1.,shadowAt(xz-vec2(25.,-4.),vec2(1.12,2.79)),truckHere);

 // HQ projection, west/east returns and rear signals annex.
 grime*=shadowAt(xz-vec2(-1.38,-9.76),vec2(1.81,.69));
 grime*=shadowAt(vec2(abs(xz.x),xz.y)-vec2(1.46,2.24),vec2(.145,.19));
 grime*=shadowAt(xz-vec2(2.72,-9.313),vec2(1.74,.213));
 // Door threshold cuts through the old baked hangar wall shadow.
 grime=mix(grime,1.,(1.-smoothstep(1.65,2.43,abs(xz.x+6.)))*(1.-smoothstep(.4,1.5,abs(xz.y+48.))));
 diffuseColor.rgb*=grime*(1.-puddle*.59);
 `).replace('#include <opaque_fragment>',`
 vec3 eye=normalize(cameraPosition-vGround);
 vec3 n=normalize((vec4(normal,0.)*viewMatrix).xyz);
 vec2 ripple=cc.gb-.25;
 vec3 wn=normalize(mix(vec3(0.,1.,0.),n,.44-.36*puddle)+vec3(ripple.x,0.,ripple.y)*.016);
 vec3 rd=reflect(-eye,wn);
 vec4 projected=mVP*vec4(vGround,1.);
 vec2 coord=.5+.5*projected.xy/projected.w+wn.xz*.18;
 float face=pow(1.-clamp(dot(eye,wn),0.,1.),3.);
 vec3 refl=texture2D(mirrorTex,clamp(coord,.001,.999)).rgb;
 vec3 warm=vec3(1.,.52,.16);
 float spread=mix(.105,.017,puddle);
 vec3 emit=lightRay(vGround,rd,vec3(0.,2.65,2.37),vec2(1.32,.065),warm*2.,spread);
 emit+=lightRay(vGround,rd,vec3(-1.94,3.514,3.12),vec2(.68,.16),vec3(1.6,1.83,2.),spread);
 emit+=lightRay(vGround,rd,vec3(1.94,3.514,3.12),vec2(.22,.16),warm*2.6,spread);
 emit+=lightRay(vGround,rd,vec3(-38.35,.16,3.53),vec2(.125,.09),vec3(2.,.3,.04),spread);
 float strength=(.003+.028*face+.26*puddle)*(1.-.48*apron)*wet*grime*(1.-.58*clamp(yellow+white,0.,1.));
 vec2 bay=(vGround.xz-vec2(-6.,-37.))*vec2(.09,.092);
 vec2 cargo=(vGround.xz-vec2(-36.,-30.))*vec2(.063,.077);
 vec2 hotel=(vGround.xz-vec2(40.,23.))*vec2(.057,.19);
 vec3 flood=vec3(.09,.155,.235)*(max(0.,1.-dot(bay,bay)*.56)+max(0.,1.-dot(cargo,cargo)*.6));
 flood+=vec3(.45,.186,.044)*max(0.,1.-dot(hotel,hotel));
 outgoingLight+=diffuseColor.rgb*flood*mix(2.,.37,noon);
 outgoingLight=mix(outgoingLight,refl*1.25,strength)+emit*strength;
 #include <opaque_fragment>
 `)
 }
 let last=-1,shadowTime=0,prevDay=-1,prevFov=0,oldCam=new T.Vector3(999,999,999),oldOri=new T.Quaternion()
 // Interiors have opaque floors. When their only exterior opening is
 // outside the view frustum the apron and its second camera can both sleep.
 const portals=rooms.map(([name,x,z,w,d])=>[x,z,w/2,d/2,name==='Motor pool'?4.6:w/2])
 portals.push([0,-3.86,5.79,4.88,5.79],[-6,-37,11.72,11,12])
 const clip=new T.Frustum(),vp=new T.Matrix4(),door=new T.Box3()
 function apronVisible(){
  const c=cam.position
  if(c.y>3.4)return true
  for(const [x,z,hw,hd,span] of portals){
   if(Math.abs(c.x-x)>=hw-.12||Math.abs(c.z-z)>=hd-.18)continue
   cam.updateMatrixWorld()
   clip.setFromProjectionMatrix(vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
   door.min.set(x-span,-.1,z+hd-.21);door.max.set(x+span,span>10?10:3.16,z+hd+.39)
   if(clip.intersectsBox(door))return true
   if(x===-6){
    door.min.set(-8.5,-.1,-48.35);door.max.set(-3.5,3.85,-47.75)
    return clip.intersectsBox(door)
   }
   // Mess hall side glazing reaches down to table height.
   return x===40&&z===18
  }
  return true
 }
 const limits=lightLimits()
 lamp.color.setHex(0xffefd6);lamp.decay=1.39;lamp.distance=10
 function render(t,mission,truck,low){
 r.toneMappingExposure=1+.2*daylight.value
 time.value=t*.001;dome.position.copy(cam.position)
 // The origin and extent cover the whole campus even at grazing sun angles.
 if(t-shadowTime>(low?1600:mission?135:s.quality?350:740)){
  r.shadowMap.needsUpdate=true;shadowTime=t
 }
 if(mission)return
 floor.visible=apronVisible()
 if(!floor.visible){last=-1;return}
 u.truckHere.value=truck.visible?1:0
 // The apron mirror is composited after the material BRDF. Its mask must
 // dry out too. Preserve the wet preset at low sun, including 17:34.
 u.wet.value=s.dry?0:1-T.MathUtils.smoothstep(daylight.value,0,.65)
 if(u.wet.value===0){last=-1;return}
 const shift=cam.position.distanceToSquared(oldCam),turn=1-Math.abs(oldOri.dot(cam.quaternion))
 const lite=low||s.lite
 let width=lite?256:s.quality?576:384
 // Pure camera rotation uses the previous world projection within its overscan.
 // Any walking, strafing, or vertical motion updates the projection this frame.
 if(last>0&&shift<.000021&&turn<.00085&&Math.abs(day.value-prevDay)<.001&&prevFov===cam.fov&&width===rt.width&&t-last<450)return
 last=t;prevDay=day.value;prevFov=cam.fov;oldCam.copy(cam.position);oldOri.copy(cam.quaternion)
 if(rt.width!==width)rt.setSize(width,width/2)
 mirror.layers.set(21)
 mirror.position.copy(cam.position);mirror.position.y*=-1
 cam.getWorldDirection(v);v.y=-v.y;mirror.up.set(0,-1,0);mirror.lookAt(v.add(mirror.position));mirror.projectionMatrix.copy(cam.projectionMatrix);mirror.projectionMatrix.elements[0]*=.81;mirror.projectionMatrix.elements[5]*=.77
 mirror.updateMatrixWorld();mt.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse)
 const pending=r.shadowMap.needsUpdate;r.shadowMap.needsUpdate=false
 r.setRenderTarget(rt);r.render(scene,mirror);r.setRenderTarget(null)
 r.shadowMap.needsUpdate=pending
 }
 return {render,update,uniforms,limits,get settling(){return limits.pending},prepare:()=>buildMirror(base,dome,day,sunDir,haze)}
}
// Keep the preset sky and exterior exposure. Apply the indoor gains at
// the surface being shaded, including moving characters behind glass.
// Three r160 expands the point-light loop. Reject out-of-range lights
// before evaluating the BRDF rather than disabling fixtures at runtime.
function installRoomLighting(){
 const chunks=T.ShaderChunk
 const volumes=[...rooms.map(([name,x,z,w,d])=>[x,z,w/2,d/2,3.7,name==='Motor pool'?5.46:3.7]),
  [0,-3.86,5.79,4.88,3.7],[-6,-37,11.72,11,8]]
 const f=n=>n.toFixed(3)
 // All campus entrances face +Z. Depth and width are measured at the
 // shaded surface, so looking through glazing uses the same room response.
 const boxes=volumes.map(([x,z,w,d,h,ceiling=h])=>`
 if(all(lessThanEqual(abs(blWorld.xz-vec2(${f(x)},${f(z)})),vec2(${f(w)},${f(d)})))){
  blIndoor=float(blWorld.y<${f(h)});
  blDay=float(blWorld.y<${f(ceiling)});
  blRoom=vec2(abs(blWorld.x-(${f(x)}))/${f(w)},(${f(z+d)}-blWorld.z)/${f(2*d)});
 }`).join('\n')
 const condition='#if defined(STANDARD) && NUM_HEMI_LIGHTS == 1 && NUM_POINT_LIGHTS > 10 && defined(TONE_MAPPING)'
 const direct='RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );'
 chunks.lights_fragment_begin=chunks.lights_fragment_begin.replace(direct,'if(directLight.visible) '+direct)+`
 ${condition}
 vec3 blWorld=cameraPosition+(vec4(geometryPosition,0.)*viewMatrix).xyz;
 float blIndoor=0.,blDay=0.;
 vec2 blRoom=vec2(0.);
 ${boxes}
 float blHigh=clamp((toneMappingExposure-1.)*5.,0.,1.);
 irradiance+=blIndoor*(2.7-1.9*blHigh)*normalize(max(hemisphereLights[0].skyColor,vec3(.001)))*1.5;
 // Cool sky through the opening plus neutral room bounce. Retain
 // the direct lights and their shadows, with less fill on downward faces.
 blDay*=blHigh;
 if(blDay>0.){
  vec3 n=(vec4(geometryNormal,0.)*viewMatrix).xyz;
  float opening=(1.-.65*blRoom.y)*(1.-.48*blRoom.x);
  float facing=max(0.,dot(n,vec3(0.,.38,.925)));
  irradiance+=blDay*(vec3(1.30,1.42,1.54)*(1.+.35*n.y)
                  +vec3(3.5,4.,4.65)*opening*facing);
 }
 #endif
 `
 chunks.opaque_fragment=`
 ${condition}
 outgoingLight*=1.+blIndoor*.12/toneMappingExposure;
 // Shape indoor luminance in linear space before the exterior tone curve.
 // Lift shaded detail, then roll highlights off together to retain hue.
 if(blDay>0.){
  float y=dot(outgoingLight,vec3(.2126,.7152,.0722));
  float lift=1.+.83/(1.+10.*y);
  float excess=max(0.,lift*y-.27);
  float mapped=min(lift*y,.27)+excess/(1.+excess/.44);
  vec3 balanced=mix(outgoingLight,vec3(y),.14)*mapped/max(y,.00001);
  outgoingLight=mix(outgoingLight,balanced,blDay);
 }
 #endif
 `+chunks.opaque_fragment
}
