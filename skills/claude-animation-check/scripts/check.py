"""Run from any directory. Every frame is decoded at delivery resolution."""
import argparse,csv,hashlib,json,subprocess as sp,zlib
from fractions import Fraction
from pathlib import Path
import cv2 as cv
import numpy as np
import pandas as pd
from kernels import read,motion,headers,header,events,lines,inspect

REF=Path(__file__).resolve().parents[1]/'references'
def require(test,why):
    if not test: raise ValueError(why)

def decode(movie,n,source=False):
    cmd=['ffmpeg','-nostdin','-v','error','-xerror','-threads','2','-i',movie,
         '-map','0:v:0','-an','-fps_mode','passthrough','-pix_fmt','bgr24','-f','rawvideo','-']
    if source:
        cmd[cmd.index("-fps_mode"):cmd.index("-fps_mode")+2]=["-vf",f"setpts=PTS-STARTPTS,fps=30:round=near,tpad=stop_mode=clone:stop={n}","-frames:v",str(n)]
        cmd[cmd.index("bgr24")]="rgb24"
    with sp.Popen(cmd,stdout=sp.PIPE) as p:
        try:
            for i in range(n):
                b=p.stdout.read(6220800)
                require(len(b)==6220800,f'Missing frame {i}')
                a=np.frombuffer(b,np.uint8).reshape(1920,1080,3)
                yield i,cv.cvtColor(a,cv.COLOR_RGB2BGR) if source else a
            require(not p.stdout.read(1) and p.wait()==0,'Excess frames or decode error')
        finally:
            if p.poll() is None:p.kill()

def write(path,a):
    require(cv.imwrite(str(path),a),str(path))

def compare(t,out):
    fields='gray gray_sd S V lt40 ge240 canny_pixels lap_var top_gray middle_gray bottom_gray top_lap middle_lap bottom_lap mad dx dy scale radians residual95'.split()
    n=len(t)
    def pair(k,src,left,right):
        v={'reference':k,'frame':left,'source_frame':right}
        for key in fields:
            v['delta_'+key]=t[key].to_numpy()[left]-src[key].to_numpy()[right]
        return pd.DataFrame(v)
    def index(n,m):return ((2*np.arange(n)+1)*m)//(2*n)
    meta=pd.read_csv(REF/'verified.csv')
    require(len(meta)==meta.id.nunique()==20 and meta.target_N.sum()==38110,'Reference manifest')
    full=[]
    for j,r in enumerate(meta.itertuples()):
        a=pd.read_csv(REF/'data/frames'/f'{r.id}_every_frame.csv')
        m=len(a)
        require(m==r.target_N and np.array_equal(a.frame,np.arange(m)),r.id)
        full.append(a[fields])
        for name,left,right in [('by-render',np.arange(n),index(n,m)),('by-reference',index(m,n),np.arange(m))]:
            pair(r.id,a,left,right).to_csv(out/(name+'.csv'),mode='a' if j else 'w',header=not j,index=False)
    allrefs=pd.concat(full)
    ranges=[]
    for key in fields:
        q=allrefs[key].quantile([.1,.5,.9]).tolist()
        ranges.append([key,*q,t[key].median(),t[key].count(),(t[key]<q[0]).sum(),(t[key]>q[-1]).sum()])
    pd.DataFrame(ranges,columns='metric ref_p10 ref_p50 ref_p90 median valid below above'.split()).to_csv(out/'ranges.csv',index=False)
    for name,field,size in [('by-render','frame',n*20),('by-reference','source_frame',38110)]:
        df=pd.read_csv(out/(name+'.csv'),usecols=['reference',field])
        require(len(df)==size and not df.duplicated().any(),name)
    return n*20

def check(movie,out,n,shots=()):
    require(n>=2 and all(0<=k<n for k in shots),'Expected frames or cut positions invalid')
    info=json.loads(sp.check_output(['ffprobe','-v','error','-show_streams','-of','json',movie]))
    v=next(i for i in info['streams'] if i['codec_type']=='video')
    aud=next(i for i in info['streams'] if i['codec_type']=='audio')
    require((v['width'],v['height'],Fraction(v['avg_frame_rate']))==(1080,1920,30),'Need 1080x1920 at 30 fps')
    require(int(aud['sample_rate'])==48000 and abs(float(aud['duration'])-n/30)<=1/30,'Check audio duration or rate')
    ticks=sp.check_output(['ffprobe','-v','error','-select_streams','v:0','-show_frames','-show_entries','frame=best_effort_timestamp','-of','json',movie])
    pts=[int(i['best_effort_timestamp']) for i in json.loads(ticks)['frames']]
    require(len(pts)==n and all((b-a)*Fraction(v['time_base'])==Fraction(1,30) for a,b in zip(pts,pts[1:])),'Irregular frame timing')
    out.mkdir(parents=True,exist_ok=False)
    linekeys=(REF/'depth/windows/7dGWuCeZ8Ic.csv').read_text().splitlines()[0].split(',')[1:]
    rows=[];faces=[];prev=None;cuts=set(shots)|{0}
    for k,a in decode(movie,n):
        cur=read(k,a)
        datum=cur[0]+(motion(prev,cur) if prev else ['']*10)
        row=dict(zip(headers,datum,strict=True))
        row.update(dict(zip(linekeys,lines((cur[1],)),strict=True)))
        row.update(inspect(cur[1],a,None if k in cuts else prev[1]))
        rows.append(row);faces.append(dict(zip(header,cur[3],strict=True)));prev=cur
        for stride,cols,width,height,name in [(1,10,90,160,'all'),(6,5,180,320,'dense')]:
            if k%stride:continue
            j=k//stride;count=cols*cols;pos=j%count
            if not pos:
                canvas=np.zeros((height*cols,width*cols,3),np.uint8)
                if stride==1:every=canvas
                else:dense=canvas
            canvas=every if stride==1 else dense
            x=pos%cols*width;y=pos//cols*height
            tile=cv.resize(a,(width,height),interpolation=cv.INTER_AREA)
            for val,w in [(0,3),(255,1)]:cv.putText(tile,str(k),(3,height-6),0,.46,(val,)*3,w)
            canvas[y:y+height,x:x+width]=tile
            if pos==count-1 or k+stride>=n:write(out/f'{name}-{j//count:04}.jpg',canvas)
    t=pd.DataFrame(rows).replace('',np.nan)
    for key in headers:t[key]=pd.to_numeric(t[key])
    require(np.array_equal(t.frame,np.arange(n)),'Gap in measurement table')
    t.to_csv(out/'frames.csv',index=False);pd.DataFrame(faces).to_csv(out/'features.csv',index=False)
    tags=events(rows,faces)
    for i in cuts:tags[i].append('planned')
    tags[-1].append('last')
    for i in range(1,n):
        if rows[i]['bgr_crc32']==rows[i-1]['bgr_crc32']:tags[i].append('repeat')
    folder=out/'events';folder.mkdir()
    previous=None
    with open(out/'events.csv','w')as fp:
        writer=csv.writer(fp);writer.writerow(['frame','candidates','crop_x','crop_y','note'])
        for i,a in decode(movie,n):
            require(zlib.crc32(a)==rows[i]['bgr_crc32'],'Decode changed')
            if tags[i]:
                r=faces[i];x,y=540,960
                if r['width'] and set(tags[i])&{'eye','mouth','switch','enter'}:
                    x=r['x']+r['width']//2;y=r['y']+r['height']//2
                elif previous is not None:
                    diff=cv.cvtColor(cv.absdiff(previous,a),cv.COLOR_BGR2GRAY)
                    y,x=np.unravel_index(diff.reshape(24,80,18,60).sum(axis=(1,3)).argmax(),(24,18))
                    x=x*60+30;y=y*80+40
                x=int(np.clip(x-270,0,540));y=int(np.clip(y-270,0,1380))
                crop=lambda u:u[y:y+540,x:x+540]
                pair=np.hstack((crop(previous if previous is not None else a),crop(a)))
                write(folder/f'{i:06}.png',pair)
                writer.writerow([i,' '.join(tags[i]),x,y,''])
            previous=a
    pairs=compare(t,out)
    digest=hashlib.file_digest(movie.open('rb'),'sha256').hexdigest()
    report=dict(frames=n,missing=0,reference_pairs=pairs,reference_frames=38110,
                repeated_adjacent=int((t.bgr_crc32==t.bgr_crc32.shift()).sum()),
                event_frames=sum(map(bool,tags)),sha256=digest,visual_review='pending')
    (out/'check.json').write_text(json.dumps(report,indent=2))
    print(json.dumps(report))

if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('movie',type=Path);p.add_argument('out',type=Path)
    p.add_argument('frames',type=int);p.add_argument('--cuts',nargs='*',type=int,default=[])
    a=p.parse_args();check(a.movie,a.out,a.frames,a.cuts)
