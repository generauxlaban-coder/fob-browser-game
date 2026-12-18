// Western quay. Share the sky clock, haze and solar direction with the apron.
export function coast({T,base,B,rod,steel,dark,concrete,soot,white,red,hot,skyTime}){
 const sea=new T.Mesh(new T.PlaneGeometry(236,430),new T.ShaderMaterial({
  uniforms:skyTime.uniforms,
  vertexShader:`varying vec3 wp;
  void main(){wp=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}`,
  fragmentShader:`varying vec3 wp; uniform float time,day,dusk; uniform vec3 haze,sunDir;
  void main(){
   vec2 p=wp.xz;float t=time;
   vec3 eye=normalize(cameraPosition-wp);
   float d=distance(cameraPosition,wp);
   float chop=sin(p.x*1.7+p.y*.6+t*1.6+sin(p.y*1.1+t*.7));
   float swell=cos(p.x*.55-p.y*.19+t*.68);
   float crest=sin(p.y*4.8+p.x*7.2+t*2.4+chop*2.);
   vec3 n=normalize(vec3(.09*chop+.08*swell,1.,.044*crest+.06*chop));
   float f=pow(1.-max(0.,dot(n,eye)),4.);
   vec3 water=mix(vec3(.006,.022,.032),vec3(.025,.145,.18),day);
   vec3 c=mix(water,haze*.84,.13+.61*f);
   c+=day*vec3(1.,.79,.55)*pow(max(0.,dot(reflect(-eye,n),sunDir)),125.)*2.;
   c+=vec3(.27,.33,.32)*(1.-smoothstep(.1,1.6,-70.-p.x+.27*chop))*(.5+.4*crest)*day;
   gl_FragColor=vec4(mix(c,haze,smoothstep(42.,170.,d)),1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`
 }))
 sea.position.set(-188,-1.32,0);sea.rotation.x=-Math.PI/2
 sea.userData.ground=true;base.add(sea)
 B(concrete,-68,-1,0,4,2,116)
 for(let z=-51;z<=51;z+=3){
  B(soot,-66,.22,z,.45,.44,3)
  B(steel,-66,.79,z,.08,1.08,.08)
  if(z%12===0){
   B(dark,-70.14,-.73,z,.35,1.68,.53)
   rod(dark,[-68.55,0,z],[-68.55,.41,z],.17)
   B(steel,-68.55,.41,z,.69,.105,.36)
  }
 }
 for(const y of [.69,1.05,1.33])B(steel,-66,y,0,.06,.057,108)
 // Breakwater with a striped harbour light and maintenance platform.
 B(soot,-113,-1,-29,9,1.88,56)
 B(concrete,-113,.01,-29,5,.63,56)
 for(let i=0;i<5;i++)rod(i%2?red:white,[-113,.31+i*1.46,-4],[-113,1.77+i*1.46,-4],1.36-i*.12,1.24-i*.12,16)
 rod(dark,[-113,7.61,-4],[-113,7.83,-4],1.48,1.48,16)
 rod(hot,[-113,7.83,-4],[-113,8.95,-4],.67,.67,12)
 rod(red,[-113,8.95,-4],[-113,9.59,-4],.92,.08,16)
 for(let j=0;j<8;j++){
  const a=j*Math.PI/4
  B(dark,-113+.68*Math.sin(a),8.39,-4+.68*Math.cos(a),.07,1.12,.07)
 }
}
