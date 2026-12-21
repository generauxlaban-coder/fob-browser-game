// Boxes in vehicle-local metres. Rotate each centre with the mesh so the
// pedestrian solver and the navigation grid see the same footprint.
export function footprint(blocks,object,rectangles){
 const {x,z}=object.position,yaw=object.rotation.y,c=Math.cos(yaw),s=Math.sin(yaw)
 for(const [u,v,w,d] of rectangles)blocks.push({x:x+c*u+s*v,z:z-s*u+c*v,w,d,c,s,o:object})
}
// Only the lower fuselage, steps, wheels and tail strut are at walking height.
// The stabilator, main rotor and raised end of the boom can be walked under.
export const helicopter=[
 [0,4.18,.91,.44],[0,3.85,1.48,.31],[0,3.57,1.71,.32],[0,3.05,2.12,.84],
 [0,.54,2.66,4.28],[0,-.18,2.81,2.42],
 [0,-2.07,2.24,1.06],[0,-2.92,1.77,.64],[0,-3.55,1.32,.67],
 [0,-4.55,.99,1.37],[0,-5.89,.77,1.33],[0,-6.87,.47,.63],
 [0,-7.74,.45,1.33]
]
for(const side of [-1,1]){
 helicopter.push([side*1.48,1.39,.59,.78],[side*1.35,2,.34,.5],[side*1.47,-1.72,.77,.17])
}

export const ltvBounds=[
 [0,0,2.32,4.54],[0,.68,2.62,.37],[0,-2.39,2.22,.40],
 [0,2.31,1.99,.23],[0,2.49,1.58,.20]
]

export const liftBounds=[
 [0,-1.09,1.62,1.77],[0,.14,1.74,.82],[0,.65,1.3,.23],
 [-.36,1.34,.23,1.29],[.36,1.34,.23,1.29]
]

// Envelope of cargo.glb triangles clipped at 1.8 m, in half-metre
// longitudinal slices. The gear projects beyond the fuselage on both sides.
export const cargoBounds=[
 [-3.77,-3.5,1.15],[-3.5,-3,1.59],[-3,-2.5,1.65],[-2.5,-2,2.08],
 [-2,-1.5,2.5],[-1.5,-1,2.89],[-1,-.5,3.08],[-.5,0,3.19],
 [0,.5,3.28],[.5,3,3.92],[3,3.5,3.32],[3.5,4,3.25],
 [4,4.5,3.16],[4.5,5,3.03],[5,5.5,2.92],[5.5,6,2.52],
 [6,6.5,1.91],[6.5,7.5,1.74],[7.5,8.5,1.61],[8.5,10.5,1.70],
 [10.5,11,1.65],[11,11.5,1.58],[11.5,12,1.43],[12,12.5,1.35],
 [12.5,13,1.20],[13,13.5,1.06],[13.5,13.9,.88]
].map(([a,b,r])=>[0,(a+b)/2,2*r,b-a])

export const generatorBounds=[
 [0,-.65,1.29,.75],[0,-.04,.98,.55],[0,.269,.72,.14],
 [0,.405,.46,.17],[0,.74,.136,.58],[0,.76,.17,.14],[.09,.76,.21,.14]
]
// Both sizes of towable light tower share one mesh and triangular drawbar.
export function towerBounds(w,d){
 return [[0,-.39,1.42,1.61],[0,.45,1.24,.12],[0,.56,.95,.12],[0,.707,.76,.212],
  [0,.92,.44,.24],[0,1.11,.31,.17]].map(([x,z,width,length])=>
   [x,z*d/2.37,width*w/1.41,length*d/2.37])
}

// Include the projecting mirror caps, side steps, tread and licence plate.
export const pickupBounds=[
 [0,0,2.078,5.852],[0,0,2.28,2.65],[0,.96,2.506,.28],
 [0,-1.82245,2.39,.91],[0,1.82245,2.39,.91]
]
