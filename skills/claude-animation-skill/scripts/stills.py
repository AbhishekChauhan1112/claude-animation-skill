"""Draw chosen frames of a compiled job and join them into one numbered sheet. Seconds, not minutes: use it before every render.
usage: stills.py JOB OUT 0,48,120 [--columns 6]   Frames are output frames, so a retimed film uses its new numbering.
Set ANIMATION_GL (swangle by default, angle-egl for a Linux GPU, angle on macOS) and ANIMATION_TABS."""
import argparse,json,os,re,shutil,subprocess
from pathlib import Path

def browser():
    return ['--gl='+os.getenv('ANIMATION_GL','swangle'),'--concurrency='+os.getenv('ANIMATION_TABS','2'),'--timeout=120000','--log=error']

def bundle(job,out):
    if not (out/'index.html').is_file():
        subprocess.run(['node_modules/.bin/remotion','bundle','src/index.tsx','--out-dir='+str(out.resolve()),'--log=error'],cwd=job,check=True)
    return str(out.resolve())

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('job',type=Path);p.add_argument('out',type=Path);p.add_argument('frames');p.add_argument('--columns',type=int,default=6)
    a=p.parse_args();import cv2,numpy as np
    frames=[int(k) for k in a.frames.split(',')]
    if a.out.exists() and any(a.out.iterdir()) and not (a.out/'stills.json').is_file():raise SystemExit('Choose an empty folder for the stills')
    shutil.rmtree(a.out,ignore_errors=True);a.out.mkdir(parents=True)
    (a.out/'stills.json').write_text(json.dumps(dict(preview=frames)))
    for name in ('voice.wav','foley.wav'):
        if not (a.job/'public'/name).is_file():raise SystemExit(f'public/{name} is missing. A silent WAV is enough for stills.')
    subprocess.run(['node_modules/.bin/remotion','render',bundle(a.job,a.out/'bundle'),'Episode',str((a.out/'frames').resolve()),'--sequence','--image-format=jpeg',
                    '--props='+str((a.out/'stills.json').resolve()),f'--frames=0-{len(frames)-1}',*browser()],cwd=a.job,check=True)
    files=sorted((a.out/'frames').glob('*.jp*g'),key=lambda q:int(re.findall(r'(\d+)\.jpe?g',q.name)[0]))
    c=min(a.columns,len(files));sheet=np.zeros((-(-len(files)//c)*711,c*400,3),np.uint8)
    for i,f in enumerate(files):
        m=cv2.resize(cv2.imread(str(f)),(400,711),interpolation=cv2.INTER_AREA)
        for w,k in ((6,(0,0,0)),(2,(255,255,255))):cv2.putText(m,str(frames[i]),(8,34),0,1,k,w)
        y,x=divmod(i,c);sheet[y*711:y*711+711,x*400:x*400+400]=m
    cv2.imwrite(str(a.out/'sheet.jpg'),sheet,[1,88]);print(len(files),'stills',a.out/'sheet.jpg')

if __name__=='__main__':main()
