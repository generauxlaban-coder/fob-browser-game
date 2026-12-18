"""Package the captured game frames without editing them."""
from pathlib import Path
import base64
root=Path(__file__).resolve().parent/'review'
def photo(path):
 data=(root/path).read_bytes()
 return 'data:image/'+('jpeg' if path.endswith('.jpg') else 'png')+';base64,'+base64.b64encode(data).decode()
html='''<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>BLACKLINE • Equipment review</title>
<style>
*{box-sizing:border-box}body{margin:auto;max-width:1120px;padding:4vw;background:#091218;color:#edf4f4;font:16px/1.45 system-ui}
h1{font-size:clamp(27px,4vw,48px);margin:6px 0}h2{font-size:20px;margin:30px 0 10px}
small,b{color:#ffcb85;letter-spacing:.15em;font-size:12px}
p{color:#bacad3;max-width:64ch}section{position:relative;overflow:hidden;border:1px solid #4b5c64}
img{width:100%;display:block}section img+img{position:absolute;inset:0;clip-path:inset(0 0 0 var(--split))}
section:after{content:'';position:absolute;left:var(--split);width:2px;inset-block:0;background:#ffe4b8}
label{display:flex;align-items:center;gap:12px;margin:6px 0}
input{accent-color:#ffcb85;flex:1;min-width:0;height:42px}
</style>
<small>BLACKLINE &nbsp; / &nbsp; FOB</small><h1>Operator and weapon detail</h1>
<p>Drag each slider to compare the original on the left with the updated version on the right.</p>'''
for title,old,new,split in [('Uniforms and equipment','detail/original.jpg','detail/front.jpg',33),('Range practice','detail/before.png','detail/after.png',20)]:
 html+=f'''<h2>{title}</h2><section style="--split:{split}%"><img alt="Original {title}" src="{photo(old)}"><img alt="Updated {title}" src="{photo(new)}"></section>
 <label><b>BEFORE</b><input type="range" min="0" max="100" value="{split}" aria-label="{title} comparison" oninput="this.parentNode.previousElementSibling.style.setProperty('--split',this.value+'%')"><b>AFTER</b></label>'''
html+='<p>The lineup uses controlled studio lighting. The range captures show live gameplay at 844 × 390 in Chromium with adaptive resolution. Character posture and lighting vary.</p>'
for title,path in [('First person · ready','detail/ready.png'),('First person · aiming','detail/aim.png')]:
 html+=f'<h2>{title}</h2><img alt="{title}" src="{photo(path)}">'
(root/'equipment.html').write_text(html+'</html>')
