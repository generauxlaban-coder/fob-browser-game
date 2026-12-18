"""Offline transfer check for the original, unmodified handoff. Python 3.9+."""
from pathlib import Path
from hashlib import sha256
from urllib.parse import unquote
from struct import unpack_from
import json
import re
import sys

root = Path(__file__).resolve().parent
def check(ok, name):
    if not ok:
        sys.exit('Verification failed: ' + str(name))
manifest=(root/'SHA256SUMS').read_text('utf-8').splitlines()
for row in manifest:
    key, name=row.split('  ',1)
    path=(root/name).resolve()
    check(root in path.parents and path.is_file(),name)
    check(sha256(path.read_bytes()).hexdigest()==key, name)
print('SHA-256 matched for',len(manifest),'files.')
base=root/'dist'
def local(p):
    check(root in p.resolve().parents and p.is_file(),p)
    return p
for location in [base,root/'work-in-progress/dist']:
    for module in list(location.glob('*.mjs'))+list(location.glob('*.js')):
        text=module.read_text('utf-8')
        for link in re.findall(r"(?:from\s*|import\s*)['\"](\.[^'\"]+)['\"]",text):
            local(module.parent/link)
    for page in location.glob('*.html'):
        for link in re.findall(r'(?:src|href)=["\']([^"\']+)',page.read_text('utf-8')):
            local(page.parent/link)
glbs=list(root.glob('**/*.glb'))
models=list(root.glob('**/*.gltf'))
for model in models+glbs:
    data=model.read_bytes()
    if model.suffix=='.glb':
        magic, version, size, h, kind=unpack_from('<4sIIII',data)
        check(magic==b'glTF' and version==2 and size==len(data) and kind==0x4e4f534a,model)
        parsed=json.loads(data[20:20+h])
        if 20+h<len(data):
            n,b=unpack_from('<II',data,20+h)
            check(28+h+n==len(data) and b==0x004e4942,model)
            check(parsed['buffers'][0]['byteLength']<=n,model)
    else:
        parsed=json.loads(data)
    for item in parsed.get('buffers',[])+parsed.get('images',[]):
        link=item.get('uri','')
        if link and not link.startswith('data:'):
            a=local(model.parent/unquote(link))
            if 'byteLength' in item:
                check(a.stat().st_size>=item['byteLength'],a)
    for view in parsed.get('bufferViews',[]):
        check(view.get('byteOffset',0)+view['byteLength']<=parsed['buffers'][view['buffer']]['byteLength'],model)
src='\n'.join(f.read_text('utf-8') for f in base.glob('*.mjs'))
for link in re.findall(r"['\"]((?:materials|ridge)/[\w.]+\.(?:jpg|png|webp))['\"]",src):
    local(base/link)
for item in re.findall(r"prop\((?:base|site),'(\w+)'",src)+['rock_face_01','shrub_03']:
    local(base/item/'model.gltf')
for item in re.findall(r"mat\(['\"](@?\w+)['\"]",src):
    for end in ('_diff.jpg','_nor_gl.jpg'):
        local(base/('materials' if item.startswith('@') else 'ridge')/(item.lstrip('@')+end))
for item in re.findall(r"'(\w+)'",src.split('const sources=[')[1].split(']')[0]):
    for end in ('_diff.jpg','_nor_gl.jpg'):
        local(base/'materials'/(item+end))
field=(base/'airfield.mjs').read_text('utf-8')
for name in set(re.findall(r"\['(\w+)',",field.split('export const districts=')[0])+re.findall(r"staff\('(\w+)'",field)+['pickup','generaux','civ','guard','sand','raven','jump']):
    local(base/'field'/(name+'.glb'))
for f in json.loads((root/'history/snapshots.json').read_text('utf-8')).values():
    for path in f.values():
        local(root/path)
print('Local modules, texture references, source snapshots,',len(models),'glTF and',len(glbs),'GLB files checked.')
