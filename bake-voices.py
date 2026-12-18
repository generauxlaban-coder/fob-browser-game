from pathlib import Path
import re,subprocess,tempfile
root=Path(__file__).parent/'dist'
lines=re.findall(r"\['([^']+?)','([^']+?)'\]",(root/'dialogue.mjs').read_text().split('export function dialogue')[0])
with tempfile.TemporaryDirectory() as work:
 for i,pair in enumerate(lines):
  for j,text in enumerate(pair):
   Path(work,'line.txt').write_text(text.replace('’',"'"))
   subprocess.run(['ffmpeg','-loglevel','error','-y','-f','lavfi','-i',f"flite=textfile={work}/line.txt:voice={['rms','awb'][j]}",'-af','loudnorm=I=-17:TP=-2:LRA=9','-ar','24000','-b:a','64k',str(root/'voices'/f'{i}-{j}.mp3')],check=True)
print(len(lines),'pairs')
