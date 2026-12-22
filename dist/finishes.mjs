// Physical repeats in metres. Each finish shares one colour/normal pair
// across all its tints. Variant selection only changes texture coordinates.
const profiles={
 cast:[2.56,2.56,.84,.0,.52],
 rift:[1.28,3.2,.57,.0,.38],
 ceramic:[2.4,1.2,.39,.0,.63],
 whitetile:[2.4,1.2,.39,0,.5],
 rib:[2.4,1.2,.61,.32,.88],
 rolled:[.72,.72,.43,.69,.47],
 rubber:[1.2,1.2,.92,0,.5],
 terrazzo:[2,2,.42,0,.55],
 clinictile:[2.4,2.4,.39,0,.5],
 curtainfabric:[1.2,1.2,.92,0,.4],
 largetile:[2.4,2.4,.42,0,.55],
 plaster:[2,2,.85,0,.3],
 oakveneer:[1.8,1.8,.55,0,.4]
}
const types={
 smooth_concrete_floor:'cast',concrete_floor_02:'cast',concrete_panels:'cast',
 chipped_concrete:'cast',oak_veneer_01:'oakveneer','@old_wood_floor':'rift',
 long_white_tiles:'whitetile','@corrugated_iron_02':'rib',rolled:'rolled',
 rubber_tiles:'rubber',terrazzo_tiles:'terrazzo',large_floor_tiles_02:'largetile',plastered_wall_02:'plaster',
 clinictile:'clinictile',curtain_fabric:'curtainfabric'
}
// Roughness maps are baked with this mean, so a profile's scalar stays the
// average sheen and the map only carries the variation around it.
export const roughMean=.8
export function finishType(name,color){
 return name==='chipped_concrete'&&color===0xff9522?undefined:types[name]
}
export function finish(m,type,name){
 const [,,roughness,metalness,relief]=profiles[type]
 m.roughness=roughness/roughMean;m.metalness=metalness
 m.normalScale.setScalar(relief)
 m.userData.finish=type
 if(name==='smooth_concrete_floor')m.color.multiplyScalar(.64)
 if(type==='rift')m.color.lerp(m.color.clone().set(0xf3efea),.62)
 if(type==='cast'){
  // A second, rotated sample varies cement paste over larger pours.
  m.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec3 pour;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    pour=(modelMatrix*vec4(position,1.)).xyz;
   `)
   shader.fragmentShader='varying vec3 pour;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
    #include <map_fragment>
    vec3 axis=abs((vec4(normalize(vNormal),0.)*viewMatrix).xyz);
    vec2 plane=vec2(axis.x>axis.z?pour.z:pour.x,pour.y);
    vec2 coarse=mat2(.092,.042,-.042,.092)*(axis.y>.7?pour.xz:plane);
    float paste=texture2D(map,coarse).g;
    diffuseColor.rgb*=clamp(.86+.39*paste,.92,1.06);
    // Keep the CO's wall finish intact. A damp dust line outside the
    // office is tallest where grime collects at the foot of verticals.
    if(pour.y<.38 && (abs(pour.x)>6.2 || pour.z>1.1 || pour.z< -9.1)){
     float granule=texture2D(map,plane*.91).r;
     float skirt=(1.-smoothstep(.03,.14+.25*paste,pour.y))*(1.-axis.y);
     diffuseColor.rgb*=1.-skirt*clamp(.43-.45*granule,.11,.34);
     // Wheel-stop shoulders and both portal returns see the most knocks.
     float rim=abs(pour.y-.24);
     if(abs(pour.z-4.59)<.2){
      float corner=max(abs(abs(abs(pour.x)-3.)-.155),abs(abs(pour.z-4.59)-.155));
      rim=min(rim,corner);
      diffuseColor.rgb*=1.-.32*(1.-smoothstep(.235,.37,pour.y))*smoothstep(.16,.45,granule);
     }
     float edge=1.-smoothstep(.007,.026,rim);
     diffuseColor.rgb*=1.+edge*.23*smoothstep(.32,.55,granule);
    }
    // Form ties and a faint lift line. Filter the small marks at distance.
    vec2 cell=fract(plane/vec2(1.2,.9))-.5;
    vec2 tie=cell*vec2(1.2,.9);
    float footprint=max(fwidth(plane.x),fwidth(plane.y));
    float hole=1.-smoothstep(.009,.014+footprint,length(tie));
    float lip=1.-smoothstep(.016,.019+footprint,length(tie));
    float lift=1.-smoothstep(.001,.003+footprint,.45-abs(tie.y));
    float wear=1.-smoothstep(.01,.38,pour.y+paste*.15);
    float marks=(.49*hole-.095*lip)*min(1.,.014/max(footprint,.001))
                +.16*lift*min(1.,.003/max(footprint,.001));
    diffuseColor.rgb*=1.-(1.-axis.y)*(.12*wear+marks);
   `)
  }
 }
 if(type!=='cast'&&name!=='@old_wood_floor'){
  // Every other finish tiles at its physical repeat with a constant sheen,
  // so large areas read flat, clean and printed at distance. Give them the
  // cast treatment in world space: a broad tonal drift and matching sheen
  // variation sampled from the material's own sheet, a mid-frequency mottle
  // that fades before it can shimmer, and a faint grime line at the foot of
  // vertical faces. No new textures; the sheet is already loaded.
  m.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec3 macroW;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    macroW=(modelMatrix*vec4(position,1.)).xyz;
   `)
   shader.fragmentShader=('varying vec3 macroW;\n'+shader.fragmentShader)
   .replace('#include <map_fragment>',`
    #include <map_fragment>
    vec3 mAxis=abs((vec4(normalize(vNormal),0.)*viewMatrix).xyz);
    vec2 mPlane=vec2(mAxis.x>mAxis.z?macroW.z:macroW.x,macroW.y);
    vec2 mWP=mAxis.y>.7?macroW.xz:mPlane;
    float mLow=texture2D(map,mat2(.8,.6,-.6,.8)*mWP*.021).g;
    float mFoot=max(fwidth(mWP.x),fwidth(mWP.y));
    float mMid=texture2D(map,mWP*.23).r;
    diffuseColor.rgb*=clamp(.88+.24*mLow,.9,1.1)*(1.+(mMid-.5)*.07*min(1.,.05/max(mFoot,.001)));
    float mSkirt=(1.-smoothstep(.02,.5,macroW.y))*(1.-mAxis.y);
    diffuseColor.rgb*=1.-mSkirt*.13*(.4+.6*mMid);
   `)
   .replace('#include <roughnessmap_fragment>',`
    #include <roughnessmap_fragment>
    roughnessFactor*=clamp(.9+.2*mLow,.88,1.12);
   `)
  }
 }
 if(name==='@old_wood_floor'){
  m.color.set(0xbfa995)
  m.onBeforeCompile=shader=>{
   shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
    #include <map_fragment>
    float board=floor(vMapUv.x*8.+.001);
    float lengthwise=vMapUv.y*1.6+fract(board*.618);
    float cut=abs(fract(lengthwise+.5)-.5);
    float filterWidth=max(fwidth(vMapUv.y)*1.6,.001);
    float seam=1.-smoothstep(.0004,.0004+filterWidth,cut);
    float batchTone=fract(board*.317+floor(lengthwise)*.473);
    diffuseColor.rgb*=(.90+.2*batchTone)*(1.-.52*seam*min(1.,.002/filterWidth));
   `)
  }
 }
}
// Cache a bounded set of offsets even on repeated slats. Turn boards so
// their longitudinal grain follows the long dimension of each face.
export function variant(x,y,z){
 return Math.abs(Math.round(x*997+y*641+z*379))%31
}
export function finishUV(uv,type,index,w,h,d){
 const [width,height]=profiles[type]
 for(let j=0;j<uv.count;j++){
  const face=Math.floor(j*6/uv.count)
  const a=face<2?d:w,b=face===2||face===3?d:h
  const seed=index+face*7
  let u=uv.getX(j)*a,v=uv.getY(j)*b
  if((type==='rift'&&a>b)||(type==='cast'&&seed%2))[u,v]=[v,-u]
  const phase=type==='ceramic'?0:type==='rift'?(seed%8+.04)/8:seed*.391
  uv.setXY(j,u/width+phase,v/height+(type==='ceramic'?0:seed*.257))
 }
}
