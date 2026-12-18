import * as T from './three.module.min.js'
// A static, vertex-lit copy of the large surfaces. Only the reflection camera
// sees layer 21. The regular camera retains detailed physically based materials.
export function buildMirror(base,sky,day,sunDir,haze) {
 const p=[],colors=[],norm=[],q=new T.Vector3(),u=new T.Vector3(),v=new T.Vector3(),w=new T.Vector3()
 base.updateMatrixWorld(true);sky.layers.enable(21)
 let filtered=0
 base.traverse(o=>{
  if(!o.isMesh||o.isSkinnedMesh||o.userData.ground||o.material.transparent||o.material.alphaTest||o.material.map?.isCanvasTexture)return
  const g=o.geometry,at=g.attributes.position,index=g.index,count=index?index.count:at.count
  if(g.type==='PlaneGeometry'&&at.count>6000)return
  let m=o.material,c=m.color;if(!c)return
  let fac=m.isMeshBasicMaterial?1.15:m.metalness>.7?.23:.37
  let lit=m.isMeshBasicMaterial||m.emissiveIntensity>0&&m.emissive?.r>.35
  let clr=lit&&m.emissive?.r>.35?m.emissive:c
  function read(out,j){out.fromBufferAttribute(at,index?index.getX(j):j).applyMatrix4(o.matrixWorld)}
  for(let i=0;i<count;i+=3){
   read(u,i);read(v,i+1);read(w,i+2)
   q.subVectors(v,u);v.subVectors(w,u);q.cross(v);read(v,i+1)
   if(q.lengthSq()<(lit?.000002:.00073)||Math.max(u.y,v.y,w.y)<.155){filtered++;continue}
   q.normalize()
   for(let a of [u,v,w]){
    p.push(a.x,a.y,a.z);colors.push(clr.r*fac,clr.g*fac,clr.b*fac,lit?1:0);norm.push(q.x,q.y,q.z)
   }
  }
 })
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
 geo.setAttribute('tint',new T.Float32BufferAttribute(colors,4))
 geo.setAttribute('normal',new T.Float32BufferAttribute(norm,3))
 const m=new T.ShaderMaterial({uniforms:{day,sunDir,haze},side:T.DoubleSide,
 vertexShader:`attribute vec4 tint;uniform float day;uniform vec3 sunDir,haze;varying vec3 col;
 void main(){
 vec4 vp=modelViewMatrix*vec4(position,1.);
 float diffuse=max(dot(normal,sunDir),0.);
 vec3 base=tint.rgb*mix(vec3(.105,.142,.211),vec3(.5,.55,.7)+vec3(1.2,.92,.54)*diffuse,day);
 col=mix(mix(base,tint.rgb,tint.a),haze,min(.65,dot(vp.xyz,vp.xyz)*.000052));
 gl_Position=projectionMatrix*vp;}`,
 fragmentShader:'varying vec3 col;void main(){gl_FragColor=vec4(col,1.);}'})
 const proxy=new T.Mesh(geo,m);proxy.layers.set(21);proxy.matrixAutoUpdate=false;base.add(proxy)
 return {triangles:p.length/9,filtered}
}
