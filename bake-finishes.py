"""Bake the local FOB finish maps from the repository root with Python, NumPy, SciPy and Pillow.

Run python3 bake-finishes.py to regenerate the JPEG pairs. The game only reads
the checked-in files. Lengths and UV orientation live in dist/finishes.mjs.
"""
# Original periodic PBR fields. No source images or runtime dependencies.
from pathlib import Path
import numpy as np
from scipy.ndimage import gaussian_filter, map_coordinates, zoom
from PIL import Image
out=Path('dist/finishes')
out.mkdir(exist_ok=True)
rng=np.random.default_rng(853)
def grid(width,height):
 global x,y,h,w
 w,h=width,height
 y,x=np.indices((h,w),dtype=np.float32)
def noise(s=0,t=None):
 a=rng.standard_normal((h,w),dtype=np.float32)
 if s:a=gaussian_filter(a,(t or s,s),mode='wrap')
 return a/a.std()
def map_pair(name,base,v,z):
 dx=np.roll(z,1,1)-np.roll(z,-1,1)
 dy=np.roll(z,-1,0)-np.roll(z,1,0)
 n=np.stack((dx,dy,np.ones_like(dx)),2)
 # Keep the high resolution colour, band-limit fine relief for mobile.
 scale={'course':2/3,'cast':2/3,'rift':.75}.get(name,1)
 if scale!=1:
  n=zoom(gaussian_filter(n,(.46,.46,0),mode='wrap'),(scale,scale,1),order=1,grid_mode=True,mode='grid-wrap')
 n/=np.linalg.norm(n,axis=2,keepdims=True)
 for suffix,data in [('_diff',np.array(base)+v[:,:,None]),('_nor_gl',127.5+127.5*n)]:
  Image.fromarray(np.uint8(data.clip(0,255))).save(out/(name+suffix+'.jpg'),quality=94,subsampling=0)
grid(1536,1536)
# Slip form streaks, paste, fine sand and pinholes.
sand=noise()
pit=np.maximum(0,noise(.85)-2.16)
paste=noise(4)
form=noise(1.2,57)
v=1.45*noise(43)+1.35*noise(13)+paste*1.9+form*2.1+5.4*sand-73*pit+3*noise(.58)
map_pair('cast',[161,160,156],v,.044*sand+.076*paste+.037*form-.62*pit)
# Graded aggregate in a charcoal binder.
chip=noise(.85)
gravel=np.clip((chip-.72)*2,0,1)
fine=noise()
v=3.4*noise(32)+3.4*noise(6)+6*chip+gravel*(14+8*noise(1.6))+8*fine
map_pair('course',[81,83,84],v,.093*fine+.136*chip+.24*gravel)
grid(1024,2048)
# Eight quarter-sawn strips with independent runout and pores.
u=x+noise(20,100)*2.6+noise(7,54)*.9+noise(2,14)*.21
# A few small pin knots. Each bends the surrounding growth rings.
knots=np.zeros_like(x)
for cx,cy,radius in ((69,468,8),(351,1290,5),(580,906,11),(826,1751,6),(944,337,4)):
 dx=(x-cx)/radius
 dy=(y-cy)/radius
 radial=dx*dx+.26*dy*dy
 u-=radius*dx*.86*np.exp(-radial*.085)
 knots+=np.exp(-radial*1.6)+.26*np.exp(-abs(radial-1.65)*3)
def bend(a):return map_coordinates(a,[y,u],mode='grid-wrap',order=1)
ring=bend(noise(2,70))
ray=bend(noise(.58,12))
pores=np.maximum(0,bend(noise(.44,3.5))-1.25)
seam=np.minimum(x%128,128-x%128)
joint=np.maximum(0,1-seam/1.65)
tone=np.array([-3,6,0,-7,4,-1,8,-5])[np.int32(x//128)]
v=tone*1.35+ring*8+ray*7+noise()*3-30*pores+bend(noise(9,128))*6-44*joint-72*knots
map_pair('rift',[141,110,83],v,.025*ray+.024*ring-.13*pores-.3*joint)
grid(1024,512)
# 300 x 100 mm satin glazed rectangular tile with a 3 mm grout.
edge=np.minimum.reduce([x%128,128-x%128,y%(h/12),h/12-y%(h/12)])
joint=np.clip((2.4-edge)*.66,0,1)
tone=rng.normal(0,2.4,(12,8))[np.int32(y*12/h),np.int32(x/128)]
map_pair('ceramic',[202,205,201],noise()*1.4+tone+noise(6)*1.8-joint*61,-.62*joint+noise(6)*.038)
# Folded metal, 150 mm pitch, slight rolled finish.
edge=np.abs(x%64-32)
rib=np.clip((edge-17)/6,0,1)
stripe=noise(.6,17)
map_pair('rib',[164,171,174],stripe*2.9+noise()*3+noise(14)*3-20*rib,.026*stripe+.025*noise()-.87*rib)
grid(512,512)
brushing=noise(5,.4)
map_pair('rolled',[191,194,196],brushing*5+noise(23)*2+noise()*3,.04*brushing+.018*noise())

# Colour for the two finishes whose source photographs are almost blank
# (5th-95th percentile spread: plaster 7, rubber 4). The normal maps are
# sound and stay as they are. Their joints, tooth and pinholes are recovered
# as height, so the new colour sits on the relief already in the build.
# A separate stream leaves the finishes above byte-for-byte repeatable.
rng=np.random.default_rng(1221)
def relief(name):
 """Integrate a tangent-space normal map into a periodic height field."""
 n=np.asarray(Image.open(out/(name+'_nor_gl.jpg')).convert('RGB'),np.float32)/127.5-1
 dx,dy=-n[:,:,0]/n[:,:,2],n[:,:,1]/n[:,:,2]
 fy=2*np.pi*np.fft.fftfreq(dx.shape[0])[:,None]
 fx=2*np.pi*np.fft.fftfreq(dx.shape[1])[None]
 square=fx*fx+fy*fy;square[0,0]=1
 spectrum=(-1j*fx*np.fft.fft2(dx-dx.mean())-1j*fy*np.fft.fft2(dy-dy.mean()))/square
 return np.real(np.fft.ifft2(spectrum)).astype(np.float32)
def band(a,small,large):
 b=gaussian_filter(a,small,mode='wrap')-gaussian_filter(a,large,mode='wrap')
 return b/b.std()
def linear(a):
 a=a/255
 return np.where(a<=.04045,a/12.92,((a+.055)/1.055)**2.4)
def recolour(name,v,tint=0):
 """Vary the source colour by v levels and hold its mean linear albedo."""
 source=np.asarray(Image.open(Path('dist/ridge')/(sources[name]+'_diff.jpg')).convert('RGB'),np.float32)
 base=source.mean((0,1))
 target=linear(base).mean()
 shade=v[:,:,None]*(1+np.array([.10,0,-.12],np.float32)*tint)
 offset=0.
 for _ in range(12):
  data=(base+offset+shade).clip(0,255)
  offset+=(target-linear(data).mean())*255/max(.25,2.2*(base.mean()/255)**1.2)
 Image.fromarray(np.uint8(data+.5)).save(out/(name+'_diff.jpg'),quality=94,subsampling=0)
sources={'plaster':'plastered_wall_02','rubber':'rubber_tiles'}
# Two-metre plaster sheet in four 500 mm lifts. Trowel passes burnish the
# high spots and leave lime-rich clouds 60-250 mm across; dust and shade
# settle in the tooth and along each joint.
grid(1024,1024)
height=relief('plaster')
tooth=band(height,.6,5)
pass_=noise(26,9)
clouds=noise(34)
lift=np.array([1.5,-2.5,2,-1])[np.int32((x-4)//256)%4]
seam=np.minimum((x-4)%256,256-(x-4)%256)
joint=np.exp(-(seam/2.6)**2)+.32*np.exp(-seam/13)
fleck=np.maximum(0,noise(1.1)-2.5)
recolour('plaster',5.2*clouds+3.6*pass_+2.7*noise(9)+4.1*tooth.clip(-3,3)+lift-24*joint-15*fleck,.35)
# 300 mm pressed crumb tiles, 1.6 mm to the pixel. Pale EPDM and buffed
# granules sit in the black binder; traffic greys the face of each tile
# and the bevels stay dark.
grid(768,768)
height=relief('rubber')
bevel=np.clip(-band(height,.6,9),0,5)
column=np.int32(x//192)
row=np.int32((y-np.array([12,100,10,97])[column])//192)%4
tone=rng.normal(0,2.2,(4,4))[row,column]
granule=noise(.72)
pale=np.clip((granule-.78)*1.5,0,1.7)
dark_=np.clip((-granule-1.05)*1.2,0,1.2)
scuff=np.clip(noise(30,7)+.7*noise(20),-1.6,2.4)
recolour('rubber',tone+15*pale-7*dark_+3.2*scuff+1.8*noise(3)-3.5*bevel)

# Roughness, one greyscale map per finish at half the colour resolution.
# Stored relative to the scalar in finishes.mjs or material.mjs with its mean
# at ROUGH, so average sheen stays where it was and only the variation is new.
# Darker, recessed texels (grout, joints, pores, grime) read rougher.
# amount is the 5th-95th percentile swing as a share of the mean.
ROUGH=.8
rough={
 'finishes':dict(cast=.24,rift=.34,ceramic=.62,whitetile=.62,rib=.30,rolled=.34,
  rubber=.16,terrazzo=.42,largetile=.46,plaster=.20,oakveneer=.32,
  clinictile=.46,curtainfabric=.14),
 'materials':dict(asphalt_03=.16,concrete_wall_007=.18,gravelly_sand=.10,
  corrugated_iron_02=.40,old_wood_floor=.34,green_metal_rust=.44,metal_plate=.44,
  denim_fabric=.12,grey_plaster=.22,painted_metal_shutter=.36,
  fabric_leather_01=.34,wood_table_worn=.36)}
for folder,entries in rough.items():
 for name,amount in entries.items():
  a=np.asarray(Image.open(Path('dist')/folder/(name+'_diff.jpg')).convert('L'),np.float32)
  a=gaussian_filter(a,.8,mode='wrap')
  low,mid,high=np.percentile(a,[5,50,95])
  r=ROUGH*(1-amount*(a-mid)/max(high-low,1)).clip(.45,1.25)
  r=(r*ROUGH/r.mean()).clip(0,1)
  image=Image.fromarray(np.uint8(r*255+.5))
  image=image.resize((image.width//2,image.height//2),Image.LANCZOS)
  image.save(Path('dist')/folder/(name+'_rough.jpg'),quality=90)
