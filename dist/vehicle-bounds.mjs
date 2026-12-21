// Boxes in vehicle-local metres. Rotate each centre with the mesh so the
// pedestrian solver and the navigation grid see the same footprint.
export function footprint(blocks,object,rectangles){
 const {x,z}=object.position,yaw=object.rotation.y,c=Math.cos(yaw),s=Math.sin(yaw)
 for(const [u,v,w,d] of rectangles)blocks.push({x:x+c*u+s*v,z:z-s*u+c*v,w,d,c,s,o:object})
}
// Only the lower fuselage, steps, wheels and tail strut are at walking height.
// The stabilator, main rotor and raised end of the boom can be walked under.
export const helicopter=[
 [0,4.1,.87,.6],[0,3.58,1.66,.54],[0,2.88,2.11,.94],
 [0,.46,2.49,4.05],[0,-.27,2.78,2.16],
 [0,-2.07,2.24,1.06],[0,-2.92,1.77,.64],[0,-3.55,1.32,.67],
 [0,-4.55,.99,1.37],[0,-5.89,.77,1.33],[0,-6.87,.47,.63],
 [0,-7.65,.39,1.15]
]
for(const side of [-1,1]){
 helicopter.push([side*1.48,1.39,.52,.765],[side*1.35,2,.34,.5],[side*1.47,-1.72,.77,.17])
}

export const ltvBounds=[
 [0,0,2.32,4.54],[0,.68,2.62,.37],[0,-2.39,2.22,.40],
 [0,2.31,1.99,.23],[0,2.49,1.58,.20]
]

export const liftBounds=[
 [0,-1.09,1.62,1.77],[0,.14,1.74,.82],[0,.65,1.3,.23],
 [-.36,1.34,.23,1.29],[.36,1.34,.23,1.29]
]
