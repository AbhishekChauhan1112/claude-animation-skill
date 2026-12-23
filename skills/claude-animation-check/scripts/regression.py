"""Compare equal-timing exports in presentation order without rescaling or frame selection."""
import argparse
import csv
import hashlib
import json
from pathlib import Path
import subprocess
import cv2 as cv
import numpy as np

def probe(path):
    out=subprocess.check_output(['ffprobe','-v','error','-select_streams','v:0','-show_entries',
        'stream=width,height,avg_frame_rate,nb_frames,time_base:frame=best_effort_timestamp','-of','json',path])
    info=json.loads(out)
    s=info['streams'][0]
    from fractions import Fraction
    if (s['width'],s['height'],Fraction(s['avg_frame_rate']))!=(1080,1920,30):
        raise ValueError('Need 1080 × 1920 at 30 fps')
    n=int(s['nb_frames'])
    ts=[int(r['best_effort_timestamp']) for r in info['frames']]
    if len(ts)!=n or any((t-ts[0])*Fraction(s['time_base'])!=Fraction(i,30) for i,t in enumerate(ts)):
        raise ValueError('Irregular time base')
    return n

def audio(path):
    cmd=['ffmpeg','-v','error','-i',path,'-map','0:a:0','-c:a','copy','-f','hash','-hash','sha256','-']
    return subprocess.check_output(cmd,text=True).strip()

def compare(old,new,folder,identical_audio=False,baseline=False):
    n=probe(old)
    if probe(new)!=n:raise ValueError('Length mismatch')
    a,b=audio(old),audio(new)
    if identical_audio and a!=b:raise ValueError('Audio payload changed')
    folder.mkdir(parents=True,exist_ok=False)
    left,right=cv.VideoCapture(str(old)),cv.VideoCapture(str(new))
    maxdiff=0
    with (folder/'differences.csv').open('w',newline='') as out:
        table=csv.writer(out)
        table.writerow(['frame','mean_absolute_channel_delta','max_channel_delta','changed_pixels','candidate_bgr_sha256'])
        for k in range(n):
            ok,x=left.read()
            ok2,y=right.read()
            if not(ok and ok2 and x.shape==y.shape==(1920,1080,3)):raise ValueError(k)
            diff=cv.absdiff(x,y)
            peak=int(diff.max())
            maxdiff=max(maxdiff,peak)
            table.writerow([k,float(diff.mean()),peak,int(cv.countNonZero(cv.max(cv.max(diff[:,:,0],diff[:,:,1]),diff[:,:,2]))),hashlib.sha256(y).hexdigest()])
        if left.read()[0] or right.read()[0]:raise ValueError('Extra decoded frames')
    left.release()
    right.release()
    report={'frames':n,'first':0,'last':n-1,'audio_before':a,'audio_after':b,'max_pixel_delta':maxdiff}
    (folder/'result.json').write_text(json.dumps(report,indent=2))
    print(report)
    if baseline and maxdiff:raise ValueError('Baseline pixels changed. Inspect before accepting new baseline.')

if __name__=='__main__':
    p=argparse.ArgumentParser()
    for name in ['old','new','folder']:p.add_argument(name,type=Path)
    p.add_argument('--identical-audio',action='store_true')
    p.add_argument('--baseline',action='store_true')
    compare(**vars(p.parse_args()))
