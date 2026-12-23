"""Bake the HQ Plaza ground breakup maps from the repository root.

Run python3 bake-plaza-ground.py with NumPy, SciPy and Pillow. The game only
reads the checked-in files. dist/plaza-ground.mjs multiplies them over the lit
campus ground, so the ground shader and the lighting stay as they are.

plaza_breakup.jpg covers x -24..24, z 0.1..36.1 at 2048 x 1536:
 red   tone, 128 leaves the ground alone, 0 is black, 255 doubles it
 green distance to the nearest crack or joint, 255 on it, 0 at 100 mm
 blue  distance to the nearest sealed crack or patch seam, same scale
plaza_grain.jpg is a tiling 1.28 m close-up layer:
 red   aggregate grain, green ragged edges for the seams
"""
from pathlib import Path
import numpy as np
from scipy.ndimage import gaussian_filter, distance_transform_edt, zoom
from PIL import Image, ImageDraw
out=Path('dist/ridge')
W,H,X0,Z0,PX=2048,1536,-24.,.1,2048/48
rng=np.random.default_rng(4127)
gz,gx=np.mgrid[0:H,0:W].astype(np.float32)
x=X0+(gx+.5)/PX
z=Z0+(gz+.5)/PX
def noise(metres,across=None):
 """Unit-variance noise with a feature size given in metres."""
 sx,sz=metres*PX,(across or metres)*PX
 k=max(1,int(min(sx,sz)/4))
 a=gaussian_filter(rng.standard_normal((H//k+2,W//k+2),dtype=np.float32),(sz/k,sx/k))
 if k>1:a=zoom(a,k,order=1)
 a=a[:H,:W]
 return a/a.std()
def ramp(a,b,v):
 t=np.clip((v-a)/(b-a),0,1)
 return t*t*(3-2*t)
def box(cx,cz,hw,hd,turn=0):
 """Signed distance in metres to a rectangle on the ground."""
 c,s=np.cos(turn),np.sin(turn)
 u=np.abs((x-cx)*c+(z-cz)*s)-hw
 v=np.abs((z-cz)*c-(x-cx)*s)-hd
 return np.hypot(np.maximum(u,0),np.maximum(v,0))+np.minimum(np.maximum(u,v),0)
def stain(field,cx,cz,rx,rz,amount,mottle=None):
 """Add a soft spot in place, touching only the pixels it reaches."""
 reach=2.6
 a,b=[int(np.clip((v-X0)*PX,0,W)) for v in (cx-reach*rx,cx+reach*rx+.05)]
 c,d=[int(np.clip((v-Z0)*PX,0,H)) for v in (cz-reach*rz,cz+reach*rz+.05)]
 part=(slice(c,d),slice(a,b))
 spot=amount*np.exp(-((x[part]-cx)/rx)**2-((z[part]-cz)/rz)**2)
 field[part]+=spot if mottle is None else spot*mottle[part]
def path_distance(points):
 """Distance to a polyline of (x,z) points."""
 best=np.full((H,W),1e9,np.float32)
 for (ax,az),(bx,bz) in zip(points,points[1:]):
  dx,dz=bx-ax,bz-az
  t=np.clip(((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz),0,1)
  best=np.minimum(best,np.hypot(x-ax-t*dx,z-az-t*dz))
 return best
class Lines:
 """Collects seams at twice the map resolution, then measures distance."""
 def __init__(self):
  self.image=Image.new('L',(W*2,H*2));self.draw=ImageDraw.Draw(self.image)
 def add(self,points):
  self.draw.line([((a-X0)*PX*2,(b-Z0)*PX*2) for a,b in points],fill=255)
 def crack(self,ax,az,bx,bz,wander=.07,forks=0):
  """A crack that wanders between two points, with optional side cracks."""
  length=np.hypot(bx-ax,bz-az);n=max(4,int(length/.11))
  t=np.linspace(0,1,n+1)
  drift=np.cumsum(rng.normal(0,wander*.55,n+1));drift-=t*drift[-1]
  px=ax+t*(bx-ax)-drift*(bz-az)/length
  pz=az+t*(bz-az)+drift*(bx-ax)/length
  self.add(list(zip(px,pz)))
  for _ in range(forks):
   k=rng.integers(1,n);a=np.arctan2(bz-az,bx-ax)+rng.choice([-1,1])*rng.uniform(.5,1.2)
   l=rng.uniform(.25,.95)
   self.crack(px[k],pz[k],px[k]+l*np.cos(a),pz[k]+l*np.sin(a),wander)
 def craze(self,cx,cz,rx,rz,count):
  """Fatigue cracking: small linked polygons, confined to one spot."""
  from scipy.spatial import Voronoi
  p=np.column_stack((cx+rx*rng.uniform(-1.3,1.3,count),cz+rz*rng.uniform(-1.3,1.3,count)))
  v=Voronoi(p)
  for a,b in v.ridge_vertices:
   if a<0 or b<0:continue
   (ax,az),(bx,bz)=v.vertices[a],v.vertices[b]
   if all(((u-cx)/rx)**2+((w-cz)/rz)**2<rng.uniform(.55,1) for u,w in ((ax,az),(bx,bz))):self.add([(ax,az),(bx,bz)])
 def rectangle(self,cx,cz,hw,hd,turn=0):
  c,s=np.cos(turn),np.sin(turn)
  self.add([(cx+u*c-v*s,cz+u*s+v*c) for u,v in ((-hw,-hd),(hw,-hd),(hw,hd),(-hw,hd),(-hw,-hd))])
 def field(self):
  d=distance_transform_edt(np.asarray(self.image)==0).astype(np.float32)/(PX*2)
  d=d.reshape(H,2,W,2).mean((1,3))
  return np.clip(1-d/.1,0,1)
tone=np.zeros((H,W),np.float32) # stops of brightness in display space
cracks,seams=Lines(),Lines()
repairs=[]

# Concrete already on the plan: slabs, the walk south and the arcade strip.
slabs=box(0,12,3.33,6.82)
walk=box(.02,24.5,2.33,5.55)
arcade=box(.02,2.6,18.07,2.5)
paved=np.minimum(np.minimum(slabs,walk),arcade)
asphalt=ramp(-.02,.03,paved)

def asphalt_breakup():
 global tone
 # Broad: lifts and batches that never line up with the 2.8 m source tile.
 t=.085*noise(2.6)+.062*noise(.85)+.032*noise(.22)
 # South road. Tyres polish two paths per lane and leave a dark drip line.
 road=ramp(26.7,27.3,z)*(1-ramp(32.8,33.4,z))
 sway=.13*noise(5,.9)
 for lane in (28.52,31.62):
  for side in (-.86,.86):
   t-=.19*road*np.exp(-((z-lane-side-sway)/.27)**2)*(.8+.28*noise(1.7,.25)).clip(0,1.6)
  t-=.14*road*np.exp(-((z-lane-sway)/.2)**2)*(.5+.5*noise(.8,.3)).clip(0,2)
 # The service cart run in front of the arcade.
 cart=ramp(4.4,5,z)*(1-ramp(10.3,10.9,z))
 for lane in (6.15,8.95):
  for side in (-.6,.6):
   t-=.12*cart*np.exp(-((z-lane-side-sway*.7)/.19)**2)*(.7+.4*noise(1.3,.2)).clip(0,1.6)
 # Vehicles swing off the south road, past the lawn corner and up the
 # east service lane. Both tyres of each pass, never the same arc twice.
 arcs=[(-21.9,29.6,-13,1),(-21.2,30.1,-11.5,.7),(6.6,28.9,17,.8),(7.5,29.5,15.4,1),(8.2,28.4,18.6,.6)]
 for cx,entry,run,weight in arcs:
  s=np.linspace(0,1,15)
  reach=5.2 if run>0 else 6.4
  px=cx+reach*(1-np.sin(s*np.pi/2)) if run<0 else cx-reach*(1-np.sin(s*np.pi/2))
  pz=entry-(1-np.cos(s*np.pi/2))*5.4
  px,pz=np.append(px,cx+.2),np.append(pz,abs(run)+3)
  heading=np.arctan2(np.gradient(pz),np.gradient(px))
  for side in (-.82,.82):
   d=path_distance(list(zip(px-side*np.sin(heading),pz+side*np.cos(heading))))
   t-=.2*weight*np.exp(-(d/.13)**2)*(.62+.5*noise(.5,.5)).clip(0,1.5)
 # Pale fines collect where nobody drives.
 idle=ramp(33.3,34.6,z)+ramp(20,22,z)*(1-ramp(25.6,26.7,z))*.45
 t+=.1*idle*(.6+.6*noise(1.1)).clip(0,1.8)
 # Repairs. Older ones have bleached, newer ones are still dark.
 repairs[:]=[(-13.9,28.02,5.3,.42,0,-.20),(-8.21,29.6,.40,2.0,0,-.17),(14.6,31.55,2.35,1.02,.012,-.23),
  (15.9,32.3,.8,.55,.03,-.13),(5.5,23.9,1.15,.8,-.05,-.15),(-19.6,24.3,1.55,1.25,.09,.11),(-6.9,24.9,.62,.62,.02,-.17),
  (-15.4,8.7,1.9,.7,-.02,-.16),(8.3,14.2,.7,1.6,.02,.12),(19.6,28.5,1.2,.75,-.03,.10),(12.2,8.4,1.25,.95,.04,-.12),(-21.7,12.6,.8,1.9,0,-.14)]
 for cx,cz,hw,hd,turn,shade in repairs:
  d=box(cx,cz,hw,hd,turn)+.012*noise(.12)
  inside=1-ramp(-.02,.02,d)
  # Compacted rim, a little tracked binder outside the cut.
  t=t*(1-.55*inside)+inside*(1.55*shade+.045*noise(.35)+.03*noise(1.1))
  t-=.055*np.exp(-np.abs(d)/.09)
  seams.rectangle(cx,cz,hw,hd,turn)
 # Lane joints from the paver, part sealed, part open.
 seams.crack(-24,30.62,-9.4,30.55,.012);cracks.crack(-7.6,30.55,24,30.66,.016)
 cracks.crack(-24,26.35,24,26.21,.014)
 seams.crack(11.4,33.6,11.1,36.1,.03)
 # Working cracks across the road, irregularly spaced, most of them sealed.
 for a,b,sealed in ((-22.7,-22.1,1),(-17.4,-16.6,0),(-4.7,-5.4,1),(4.2,3.5,1),(9.9,10.7,0),(17.9,17.5,1),(22.4,21.6,0)):
  (seams if sealed else cracks).crack(a,26.4,b,33.1+rng.uniform(-.8,2.2),.045,rng.integers(0,3))
 for a in ((-23.4,21.5,-18.2,20.6,0),(-4.9,19.4,-3.2,26.1,1),(3.6,20.1,9.4,22.7,0),(4.1,13.2,9.6,12.1,1),(-23.8,8.2,-18.9,10.4,0),
  (-13.2,5.3,-11.8,10.9,1),(13.6,5.4,14.9,10.8,0),(19.2,5.2,20.4,10.9,1),(-12,33.7,-3.6,35.4,0),(4.6,34.9,13.1,34.2,0)):
  (seams if a[4] else cracks).crack(*a[:4],.05,rng.integers(1,4))
 # Fatigue only where loads turn or stop.
 for a in ((-18.7,27.5,1.15,.6,46),(8.9,27.35,.85,.5,34),(20.9,31.9,.9,.45,30)):
  cracks.craze(*a);stain(t,*a[:4],-.09)
 mottle=(1+.35*noise(.13)).clip(.2,2)
 # Oil where vehicles wait at the crossing, diesel at the lane mouth.
 for cx,cz,r,power in ((-3.6,28.5,.42,.30),(-4.5,28.62,.2,.26),(3.7,31.6,.38,.28),(4.6,31.5,.16,.3),(9.1,20.6,.34,.24),
  (-20.6,22.4,.3,.22),(-10.4,8.95,.22,.24),(17.2,6.2,.26,.2),(13.4,28.5,.18,.2),(-15.5,31.7,.24,.22)):
  stain(t,cx,cz,r*1.5,r*1.2,-power*.8,mottle)
  for _ in range(26):
   a,l=rng.uniform(0,6.28),rng.random()**1.6*r*2.6
   s=.02+rng.random()**2*r*.22
   stain(t,cx+l*np.cos(a),cz+l*np.sin(a),s*1.3,s,-power*rng.uniform(.5,1.3))
 # Tide marks of dried puddles in the low spots.
 for cx,cz,r in ((-17.2,34.6,1.2),(15.3,35,1.5),(-21.3,18.9,.8),(9.2,17.3,.7)):
  d=np.hypot((x-cx)/1.5,z-cz)+.16*noise(.7)
  t+=.05*np.exp(-((d-r)/.055)**2)-.045*(1-ramp(r-.2,r,d))
 tone+=t*asphalt

def concrete_edges():
 """Slab joints, kerbs and the dirt that settles against them."""
 global tone,rng
 rng=np.random.default_rng(9052)
 t=np.zeros((H,W),np.float32)
 mottle=(.75+.45*noise(.45)).clip(.1,2)
 on=lambda d:1-ramp(-.015,.015,d)
 # Plaza slabs. The offsets match the joints drawn by the ground shader.
 row=np.floor(z/1.2)
 u=(x+.825)/1.65+.5*(row%2)
 column=np.floor(u)
 near=np.minimum(np.abs(u-np.round(u))*1.65,np.abs(z/1.2-np.round(z/1.2))*1.2)
 batch=rng.normal(0,.034,(40,40))
 # A handful were lifted for services and relaid from a later pour.
 for a,b,shade in ((7,1,-.13),(11,-1,.09),(13,2,-.10),(9,0,.07),(15,-2,-.11)):batch[a,b+10]=shade
 plaza=batch[row.astype(int).clip(0,39),(column.astype(int)+10).clip(0,39)]
 plaza-=.20*np.exp(-near/.035)*(.55+.5*noise(.6)).clip(.05,1.7)
 plaza+=.030*noise(1.4)+.022*noise(.3)
 # Boots: a soft lane to the doors that spreads where people wait.
 lane=.62+.55*ramp(9,5.4,z)+.25*ramp(15,18.8,z)
 plaza-=.12*np.exp(-((x-.12-.2*np.sin(z*.55))/lane)**2)*(.7+.4*noise(.5,1.4)).clip(0,1.7)
 # Silt along the drains and where slab meets road.
 plaza-=.26*np.exp(-np.maximum(3.33-np.abs(x),0)/.16)*mottle
 plaza-=.22*np.exp(-np.maximum(18.82-z,0)/.2)*mottle+.18*np.exp(-np.maximum(z-5.18,0)/.17)*mottle
 t+=on(slabs)*plaza
 for cx,cz,rx,rz,a in ((-2.2,8.1,.13,.1,-.2),(1.5,10.4,.07,.08,-.24),(-.7,13.2,.1,.07,-.18),(2.4,15.7,.19,.13,-.2),(-1.6,17.2,.09,.1,-.22),(.9,7.0,.08,.06,-.2)):
  stain(t,cx,cz,rx,rz,a,mottle)
 for a in ((-1.65,12.0,-.55,13.2),(2.48,8.4,1.5,9.6),(-3.3,15.95,-2.48,16.8)):cracks.crack(*a,.02)
 # The walk south and the arcade strip, poured in bays with a broom finish.
 def pour(area,joints,run,lift):
  gap=np.min([np.abs(run-j) for j in joints],0)
  bay=np.searchsorted(joints,run)
  shade=rng.normal(0,.05,len(joints)+1)[bay]
  return on(area)*(lift+shade+.045*noise(1.2)+.03*noise(.18)-.20*np.exp(-gap/.04)*mottle)
 bays=np.array([20.55,22.3,24.05,25.8])
 t+=pour(walk,bays,z,.50)*(1-ramp(26.80,26.86,z))*on(-slabs)
 for j in bays:cracks.add([(-2.31,j),(2.35,j)])
 cracks.crack(-2.3,23.4,.5,22.35,.025);cracks.crack(1.2,25.8,2.33,25.1,.025)
 t-=.10*on(walk)*np.exp(-((x-.1)/.7)**2)*(1-ramp(26.5,26.86,z))*(.7+.4*noise(.5,1.2)).clip(0,1.7)
 piers=np.array([-15.,-12.,-9.,-6.,-3.,0.,3.,6.,9.,12.,15.])+.02
 t+=pour(arcade,piers,x,.30)*on(-slabs)
 for j in piers:cracks.add([(j,.1),(j,5.1)])
 t-=.24*on(arcade)*np.exp(-np.maximum(z-1.6,0)/.3)*mottle
 # Flush kerbs. Each length has its own joints, dirt sits on the road side.
 def kerb(ax,az,bx,bz,out_x,out_z,width=.17):
  """Edge from a to b. out points away from the slab or lawn it retains."""
  length=np.hypot(bx-ax,bz-az)
  along=((x-ax)*(bx-ax)+(z-az)*(bz-az))/length
  off=(x-ax)*out_x+(z-az)*out_z
  span=ramp(-.01,.01,along)*ramp(-.01,.01,length-along)
  strip=span*ramp(-.012,.012,off)*(1-ramp(width-.012,width+.012,off))
  joints=np.arange(rng.uniform(.4,1.1),length,1.22)+0.
  joints+=rng.normal(0,.03,len(joints))
  bay=np.searchsorted(joints,along)
  shade=rng.normal(0,.07,len(joints)+1)[bay]
  t[:]=t*(1-strip)+strip*(.44+shade+.05*noise(.25))
  for j in joints:
   px,pz=ax+(bx-ax)*j/length,az+(bz-az)*j/length
   cracks.add([(px,pz),(px+out_x*width,pz+out_z*width)])
  # Joint against the road, then silt and washed fines fading outward.
  cracks.add([(ax+out_x*width,az+out_z*width),(bx+out_x*width,bz+out_z*width)])
  gutter=span*ramp(width-.01,width+.01,off)*np.exp(-np.maximum(off-width,0)/.17)
  t[:]-=.34*gutter*mottle
  t[:]-=.16*strip*np.exp(-np.maximum(width-off,0)/.035)*mottle
 for edge_ in ((-20.5,11,-20.5,22,-1,0),(-5.5,11,-5.5,22,1,0),(-20.67,11,-5.33,11,0,-1),(-20.67,22,-5.33,22,0,1),
  (-2.33,18.95,-2.33,26.8,-1,0),(2.37,18.95,2.37,26.8,1,0),(-18.05,5.1,-3.5,5.1,0,1),(3.5,5.1,18.1,5.1,0,1)):kerb(*edge_)
 # Dirt against the drains, the Medical wall line, planters and lamp bases.
 out_of=lambda d,reach:np.exp(-np.maximum(d,0)/reach)*(d>-.03)
 road=ramp(-.02,.03,paved)
 t-=.30*road*out_of(box(0,12.2,3.47,6.95),.17)*mottle
 t-=.30*road*out_of(box(20,18,10,7),.24)*mottle
 for cx,cz in ((-6.1,6.35),(6.1,6.35),(7.5,20.7)):t-=.34*out_of(box(cx,cz+.17,2.2,.72),.2)*mottle
 for cx,cz in ((-7,9.5),(7,9.5),(-7,23),(7,23),(12,32)):t-=.36*out_of(box(cx,cz,.21,.21),.14)*mottle
 # Planter runoff finds the fall towards the drains.
 for cx,cz,dx in ((-4.7,7.2,1.1),(4.5,7.25,-1.0),(8.4,21.5,.5)):
  d=path_distance([(cx,cz),(cx+dx*.5,cz+.8),(cx+dx,cz+1.9)])+.05*noise(.3)
  t-=.16*np.exp(-(np.maximum(d,0)/.11)**2)*mottle
 tone+=t

asphalt_breakup()
concrete_edges()
# Wear runs out before it reaches the neighbouring districts.
edge=np.minimum(np.minimum(x+24,24-x),np.minimum(36.1-z,(z-.1)*4))+.35*noise(.9)
blend=ramp(0,2.2,edge)
crack,seam=cracks.field(),seams.field()
crack*=blend>.4;seam*=(blend>.4)*(paved>0)
# Keep a trace of each seam in the tone so it survives at distance.
tone=(tone-.05*crack**4-.06*seam**4)*blend
data=np.stack((127.5*np.exp2(tone.clip(-1.6,.95)),255*crack,255*seam),2)
Image.fromarray(np.uint8(data.clip(0,255)+.5)).save(out/'plaza_breakup.jpg',quality=93,subsampling=0)

# Close-up grain, periodic over 512 px.
g=np.random.default_rng(77)
def tile(s):
 a=gaussian_filter(g.standard_normal((512,512)),s,mode='wrap');return a/a.std()
stone=np.clip((tile(1.5)-.6)*1.4,0,2.2)
pit=np.clip((-tile(1.9)-1.1)*1.6,0,2)
grain=127.5+15*tile(.8)+34*stone-48*pit+9*tile(9)
grain+=127.5-grain.mean()
ragged=127.5+38*tile(3)+22*tile(1.1)
Image.fromarray(np.uint8(np.stack((grain,ragged,ragged*0+127),2).clip(0,255))).save(out/'plaza_grain.jpg',quality=92,subsampling=0)

# Road paint. markings.png stores white in red and yellow in green at 50 mm
# per pixel for the whole campus. Redraw this block from its setting-out,
# then wear it, so a second run starts from fresh paint again.
rng=np.random.default_rng(3306)
W,H,PX=960,720,20.
gz,gx=np.mgrid[0:H,0:W].astype(np.float32)
x,z=X0+(gx+.5)/PX,Z0+(gz+.5)/PX
def strips(rectangles):
 a=np.zeros((H,W),bool)
 for x0,x1,z0,z1 in rectangles:a|=(x>x0)&(x<x1)&(z>z0)&(z<z1)
 return a
dash=lambda k:(-27+4.5*k,-24.19+4.5*k)
lines=[(-24,24,line,line+.1) for line in (4.35,10.7,26.85,33.2)]
lines+=[(line,line+.1,0,19.25) for line in (5.15,10.65)]+[(-22.9,-22.75,0,19.25)]
bars=[(a,b,k+first,k+first+.45) for a,b,first in ((-1.6,1.65,4.35),(-1.6,1.65,26.85),(23.6,24.1,4.35)) for k in range(7)]
bars+=[(-23.8,-23.35,13.8,16.8),(-22.8,-22.35,13.8,16.8)]
white=strips(lines+bars)
yellow=strips([(*dash(k),line,line+.15) for k in range(12) for line in (7.5,30.)]+
 [(7.9,8.,4.5*k,4.5*k+2.85 if k<4 else 19.25) for k in range(5)])
edge=np.minimum(np.minimum(x+24,24-x),np.minimum(36.1-z,z+2))+.35*noise(.9)
blend=ramp(0,2.2,edge)
# Age everywhere, then tyres, turning traffic and boots on the crossing.
wear=.34+.10*noise(1.9)
for lane in (28.52,31.62):
 for side in (-.86,.86):wear+=.34*np.exp(-((z-lane-side-.1*noise(5,.9))/.3)**2)
for cx,cz,r,power in ((-19,27.4,3,.32),(8.4,27.2,2.6,.36),(5.4,20.5,3.5,.2),(-8.3,30,1.2,.25),(14.6,31.8,2.4,.2)):
 wear+=power*np.exp(-((x-cx)/r)**2-((z-cz)/r)**2)
wear+=.22*np.exp(-((x-.1)/.75)**2)*(np.abs(z-30)<3.6)
wear+=.10*np.exp(-((z-7.55)/.5)**2)
chips=.85*noise(.035)+.42*noise(.11)+.28*noise(.6,.3)
left=ramp(-1.25,.75,chips-3.4*(wear-.68))
# What survives has thinned and greyed as well.
film=(.93-.52*wear+.09*noise(.35)).clip(.3,.9)
cover=1-blend*(1-left*film)
# Crews did not repaint the two newest cuts.
for cx,cz,hw,hd,turn,shade in repairs:
 if shade<-.16:cover*=ramp(-.03,.04,box(cx,cz,hw,hd,turn))
marks=np.asarray(Image.open(out/'markings.png').convert('RGB')).copy()
part=marks[1162:1162+H,920:920+W]
# weather.mjs reads this through a .14 to .86 ramp. Undo that first.
level=lambda paint,full:np.uint8(np.where(paint,np.where(cover>.98,full,255*(.14+.72*(.5-np.sin(np.arcsin(1-2*(cover*.84).clip(0,1))/3)))),0)+.5)
part[:,:,0],part[:,:,1]=level(white,172),level(yellow,225)
# The concrete walk used to run on under half of the crossing. The road
# surface carries through, and the walk stops at its kerb line.
part[(z>26.85)&(np.abs(x)<2.6),2]=0
Image.fromarray(marks).save(out/'markings.png',optimize=True)
