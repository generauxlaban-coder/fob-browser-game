import {texture} from './weather.mjs'
// Second surface layer for the HQ Plaza block. One draw multiplies baked
// breakup over the ground after it has been lit, so patches, stains and
// joints follow the sun, the lamps and the shadows without any light of
// their own. bake-plaza-ground.py writes both maps and explains them.
const X=-24,Z=.1,W=48,D=36
export function plazaGround(T,put){
 const xyz=[]
 // Leave out the memorial lawn and Medical, which cover the ground there.
 for(const [a,b,c,d] of [[-24,24,.1,11],[-24,-20.45,11,22],[-5.55,10,11,22],[-24,10,22,25],[-24,24,25,36.1]])
  xyz.push(a,0,c,a,0,d,b,0,d,b,0,d,b,0,c,a,0,c)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 const m=new T.ShaderMaterial({
  uniforms:{breakup:{value:texture('ridge/plaza_breakup.jpg',true)},grain:{value:texture('ridge/plaza_grain.jpg',true)}},
  // Twice source times destination. Mid grey changes nothing.
  transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.DstColorFactor,blendDst:T.SrcColorFactor,
  blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,
  polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,
  vertexShader:`varying vec2 at;varying float away;
  void main(){
   vec4 world=modelMatrix*vec4(position,1.),view=viewMatrix*world;
   at=world.xz;away=-view.z;gl_Position=projectionMatrix*view;
  }`,
  fragmentShader:`uniform sampler2D breakup,grain;varying vec2 at;varying float away;
  float seam(float near,float ragged,float width){
   float d=(1.-near)*.1+ragged,aa=max(fwidth(d)*.75,.0015);
   return (1.-smoothstep(width-aa,width+aa,d))*min(1.,width*1.6/aa);
  }
  void main(){
   vec3 b=texture2D(breakup,vec2((at.x-(${X.toFixed(1)}))/${W.toFixed(1)},1.-(at.y-${Z.toFixed(1)})/${D.toFixed(1)})).rgb;
   vec3 close=texture2D(grain,mat2(.744,.236,-.236,.744)*at).rgb-.5;
   float tone=b.r*2.*(1.+.27*close.r);
   tone*=1.-.52*seam(b.g,close.g*.012,.007);
   tone*=1.-.40*seam(b.b,close.g*.016,.010+.011*smoothstep(-.12,.12,texture2D(grain,at*.11).g-.5));
   // Haze sits in front of the ground, so let the wear sink into it.
   tone=mix(1.,tone,exp(-away*away*.000064));
   gl_FragColor=vec4(.5*pow(vec3(max(tone,.05)),vec3(.97,1.,1.07)),1.);
  }`})
 const o=put(g,m,0,.0012,0)
 o.name='plaza ground';o.receiveShadow=false
 return o
}
