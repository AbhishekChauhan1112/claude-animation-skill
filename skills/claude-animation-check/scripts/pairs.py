"""Stream one reference and one reviewed movie in lockstep. Full raster before tiling."""
import argparse, hashlib, json, zlib
from pathlib import Path
import cv2 as cv
import numpy as np
import pandas as pd
from check import decode, REF, require, write

def sha(path):
    with path.open('rb') as f:
        return hashlib.file_digest(f,'sha256').hexdigest()

def pair(movie,qa,source,out):
    report=json.loads((qa/'check.json').read_text())
    require(sha(movie)==report['sha256'],'Movie changed')
    row=pd.read_csv(REF/'verified.csv').set_index('id').loc[source.stem]
    require(sha(source)==row.sha256,'Wrong source file')
    n,m=report['frames'],int(row.target_N)
    out.mkdir(parents=True,exist_ok=False)
    streams=[decode(movie,n),decode(source,m,True)]
    tables=[pd.read_csv(qa/'frames.csv'),pd.read_csv(REF/'data/frames'/(source.stem+'_every_frame.csv'))]
    frames=[None,None]
    last=[-1,-1]
    count=max(n,m)
    for k in range(count):
        if k%25==0:sheet=np.zeros((1600,1800,3),np.uint8)
        for side,total in enumerate([n,m]):
            j=((2*k+1)*total)//(2*count)
            if j!=last[side]:
                idx,a=next(streams[side])
                require(idx==j and zlib.crc32(a)==int(tables[side].bgr_crc32.iloc[j]),f'CRC mismatch {side} frame {j}')
                last[side]=j
                frames[side]=a
            tile=cv.resize(frames[side],(180,320),interpolation=cv.INTER_AREA)
            for val,w in [(0,4),(255,1)]:
                cv.putText(tile,('R' if side else 'D')+str(j),(4,310),0,.6,(val,)*3,w)
            x=(k%5)*360+side*180
            y=((k%25)//5)*320
            sheet[y:y+320,x:x+180]=tile
        if k%25==24 or k==count-1:write(out/f'{k//25:04}.jpg',sheet)
    for stream in streams:require(next(stream,None) is None,'Excess frames')
    (out/'coverage.json').write_text(json.dumps(dict(id=source.stem,draft=n,reference=m,pairs=count)))

if __name__=='__main__':
    p=argparse.ArgumentParser()
    for key in ('movie','qa','source','out'):p.add_argument(key,type=Path)
    pair(**vars(p.parse_args()))
