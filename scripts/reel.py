"""Run before publishing. Each public study contributes its videos. Optional
scripts/highlights/<study>-<filename>.mp4 replaces the default centred excerpt.
Use a silent 1080x878 highlight at 20 fps, with 12 frames of overlap at each end.
"""
from pathlib import Path
import subprocess as sp,json,itertools,os
from PIL import Image
root=Path(__file__).resolve().parents[1]
dist=root/'dist'
# Start with a clean, tightly framed contact shot. Interleave athletes as the index grows.
def clips():
 groups=[]
 for folder in sorted((dist/'athletes').iterdir(),reverse=True):
  if not (folder/'index.html').is_file():continue
  files=sorted((folder/'assets/videos').glob('*.mp4'))
  if folder.name=='A001':files.sort(key=lambda f: {f'attack-{n}':i for i,n in enumerate([5,1,2,3,4])}.get(f.stem,5))
  if files:groups.append(files)
 return [f for group in itertools.zip_longest(*groups) for f in group if f]
size=(1080,878)
def frames(f):
 key=f.parents[2].name+'-'+f.stem
 src=root/'scripts/highlights'/(key+'.mp4')
 if src.exists():
  filt='scale=1080:878'
 else:
  src=f
  duration=float(sp.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',str(src)]))
  start=max(0,duration*.5-1.05)
  xpos='.5'
  if key=='A001-attack-1':start=2.33;xpos='.75'
  if key=='A001-attack-4':start=2.19;xpos='.38'
  filt=f'trim=start={start}:duration=2.2,setpts=PTS-STARTPTS,fps=30,scale=1080:878:force_original_aspect_ratio=increase,crop=1080:878:(iw-ow)*{xpos}:(ih-oh)/2,hue=s=0'
 with sp.Popen(['ffmpeg','-v','error','-i',str(src),'-vf',filt,'-an','-frames:v','100','-pix_fmt','rgb24','-f','rawvideo','-'],stdout=sp.PIPE) as p:
  result=[]
  while data:=p.stdout.read(1080*878*3):
   result.append(Image.frombytes('RGB',size,data))
  if p.wait() or len(result)<4:raise ValueError(src)
 return result
def dissolve(a,b):
 for j,(u,v) in enumerate(zip(a,b)):
  t=(j+1)/(len(a)+1)
  yield Image.blend(u,v,t*t*(3-2*t))
def sequence():
 # Place the file boundary in the middle of a moving shot. The final-to-first
 # dissolve is encoded inside the file so the player never seeks during a fade.
 shots=clips()
 tail=None
 for f in shots:
  shot=frames(f)
  print(f.relative_to(dist),len(shot),flush=True)
  if tail is None:
   k=min(12,len(shot)//3)
   start=shot[:k]
  else:
   k=min(len(tail),len(shot)//3)
   yield from tail[:-k]
   yield from dissolve(tail[-k:],shot[:k])
  overlap=min(12,len(shot)//3)
  yield from shot[k:-overlap]
  tail=shot[-overlap:]
  del shot
 k=min(len(start),len(tail))
 yield from tail[:-k]
 yield from dissolve(tail[-k:],start[:k])
 yield from start[k:]
if __name__=='__main__':
 target=dist/'motion/reel.mp4'
 tmp=target.with_suffix('.tmp.mp4')
 with sp.Popen(['ffmpeg','-loglevel','error','-y','-f','rawvideo','-s','1080x878','-r','20','-pix_fmt','rgb24','-i','-','-an','-vf','scale=864:702','-c:v','libx264','-threads','4','-crf','22','-preset','medium','-movflags','+faststart','-pix_fmt','yuv420p',str(tmp)],stdin=sp.PIPE) as p:
  for i,im in enumerate(sequence()):
   if i==0:im.save(dist/'motion/cover.jpg',quality=90)
   p.stdin.write(im.tobytes())
  p.stdin.close()
  assert p.wait()==0
 tmp.replace(target)
 print(i+1,'frames')
