"""Native-raster measurement kernels from the 20-film study."""
import cv2 as c
import numpy as np
import math,zlib
w,h=1080,1920
c.setNumThreads(1)
def measure(k,p):
 h,w=p.shape[:2]
 y=c.cvtColor(p,c.COLOR_BGR2GRAY)
 mask=c.inRange(p,(184,184,184),(255,255,255))
 cnts,_=c.findContours(mask,c.RETR_EXTERNAL,c.CHAIN_APPROX_SIMPLE)
 best=None;conf=0;count=0
 for contour in cnts:
  x,t,a,b=c.boundingRect(contour)
  if b<35 or a<42 or a>990 or b>940 or not .61<a/b<2.45 or 1305<t<1390 and b<92:continue
  area=c.contourArea(contour)
  if not .46<area/(a*b)<.95:continue
  patch=y[t:t+b,x:x+a];ink=c.inRange(patch,0,86)
  cc,_,stats,centers=c.connectedComponentsWithStats(ink,8)
  parts=[(u,v,X,Y,A,B,S)for (u,v),(X,Y,A,B,S) in zip(centers[1:],stats[1:]) if a*.08<u<a*.92 and .08*b<v<.86*b and S>=max(3,a*b*.0009) and A<a*.76 and B<b*.75]
  if not 2<=len(parts)<=32:continue
  pairs=[(l,r) for l in parts for r in parts if .12*a<r[0]-l[0]<.67*a and abs(l[1]-r[1])<b*.23 and .22<l[6]/r[6]<4.6 and l[1]<.65*b and r[1]<.65*b and l[0]<a*.64 and r[0]>a*.36]
  if not pairs:continue
  def score(pair):
   l,r=pair
   return abs(l[1]-r[1])/b+abs((l[0]+r[0])/a-1)+abs((l[1]+r[1])/b-.75)+abs(math.log(l[6]/r[6]))*.1
  l,r=min(pairs,key=score)
  lips=[z for z in parts if z[1]>max(l[1],r[1])+.06*b and abs(z[0]-(l[0]+r[0])/2)<.25*a]
  mouth=max(lips,key=lambda z:z[6],default=None)
  value=a*b*(1+bool(lips))/(1+score((l,r)))**2
  count+=1
  if value>conf:
   conf=value;best=(x,t,a,b,l,r,mouth)
 lower=y[2*h//3:]
 sx=c.Sobel(lower,c.CV_16S,1,0);sy=c.Sobel(lower,c.CV_16S,0,1)
 ax=c.convertScaleAbs(sx);ay=c.convertScaleAbs(sy)
 edge=c.inRange(c.max(ax,ay),96,255)
 hor=c.countNonZero(c.bitwise_and(edge,c.compare(ay,ax,c.CMP_GT)))
 vert=c.countNonZero(edge)-hor
 dark=c.inRange(y,0,48)
 thin=c.countNonZero(dark)-c.countNonZero(c.morphologyEx(dark,c.MORPH_OPEN,np.ones((5,5),np.uint8)))
 bands=[c.mean(y[j*h//6:(j+1)*h//6])[0] for j in range(6)]
 vals=[k,thin,hor,vert,*bands,count]
 roi=None
 if best:
  x,t,a,b,l,r,m=best
  vals+=[x,t,a,b,l[4],l[5],r[4],r[5],*(list(m[2:]) if m else ['']*5)]
  roi=p[t:t+b,x:x+a].copy()
 else:vals+=['']*13
 return vals,roi
header='frame thin_dark_px lower_horizontal lower_vertical band0 band1 band2 band3 band4 band5 candidates x y width height left_w left_h right_w right_h mouth_x mouth_y mouth_w mouth_h mouth_px'.split()

def read(k,a):
 if a is None or a.shape!=(h,w,3):raise ValueError(k)
 y=c.cvtColor(a,c.COLOR_BGR2GRAY)
 hist=c.calcHist([y],[0],None,[256],[0,256]).ravel().astype(np.int64).cumsum()
 q=np.searchsorted(hist,np.ceil(w*h*np.array([.01,.05,.5,.95,.99])))
 hsv=c.cvtColor(a,c.COLOR_BGR2HSV)
 lap=c.Laplacian(y,c.CV_16S)
 edges=c.Canny(y,60,160)
 values=[k,k/30,zlib.crc32(a),*c.mean(a)[:3],*c.mean(hsv)[1:3],c.mean(y)[0],c.meanStdDev(y)[1].item(),*q,hist[39],hist[79],w*h-hist[239],c.countNonZero(edges),c.meanStdDev(lap)[1].item()**2]
 for tile in (y[:h//3],y[h//3:2*h//3],y[2*h//3:]):
  values.extend([c.mean(tile)[0],c.meanStdDev(c.Laplacian(tile,c.CV_16S))[1].item()**2])
 pts=c.goodFeaturesToTrack(y,450,.01,18,blockSize=5)
 v,roi=measure(k,a)
 return values,y,pts,v
def motion(prev,cur):
 _,a,p,_=prev;_,b,_,_=cur
 delta=c.absdiff(a,b)
 out=[c.mean(delta)[0],c.countNonZero(c.compare(delta,30,c.CMP_GT))]
 if p is None:return out+[0]+['']*7
 q,ok,_=c.calcOpticalFlowPyrLK(a,b,p,None,winSize=(21,21),maxLevel=0)
 valid=ok.ravel()>0
 x=p[valid,0];y=q[valid,0]
 if len(x)<3:return out+[len(x)]+['']*7
 M,mask=c.estimateAffinePartial2D(x,y,ransacReprojThreshold=2)
 if M is None:return out+[len(x)]+['']*7
 u,v=M[:,:2]@[w/2,h/2]+M[:,2]-[w/2,h/2]
 residual=np.linalg.norm(x@M[:,:2].T+M[:,2]-y,axis=1)
 return out+[len(x),int(mask.sum()),u,v,math.hypot(*M[0,:2]),math.atan2(M[1,0],M[0,0]),*np.percentile(residual,[50,95])]
headers='frame seconds bgr_crc32 B G R S V gray gray_sd p01 p05 p50 p95 p99 lt40 lt80 ge240 canny_pixels lap_var top_gray top_lap middle_gray middle_lap bottom_gray bottom_lap mad changed_gt30 tracked inliers dx dy scale radians residual50 residual95'.split()
def inspect(y,a,old):
 hsv=c.cvtColor(a,c.COLOR_BGR2HSV);h,s,v=c.split(hsv)
 lap=c.Laplacian(y,c.CV_16S);cny=c.Canny(y,60,160);m={}
 for j in range(3):
  z=s[j*640:(j+1)*640];l=lap[j*640:(j+1)*640];g=y[j*640:(j+1)*640]
  t=['top','mid','base'][j]
  m[t+'_sat']=c.mean(z)[0];m[t+'_strong_pct']=100*c.countNonZero(c.compare(c.convertScaleAbs(l),64,c.CMP_GE))/g.size
  m[t+'_edges']=c.countNonZero(cny[j*640:(j+1)*640])
  m[t+'_flat_pct']=100*np.mean(np.std(g.reshape(16,40,27,40),axis=(1,3))<6)
 m['nearwhite_pct']=c.countNonZero(c.inRange(a,(245,245,245),(255,255,255)))*100/y.size
 m['rich_pct']=c.countNonZero(c.inRange(hsv,(0,128,64),(179,255,255)))*100/y.size
 m['cool_pct']=c.countNonZero(c.inRange(hsv,(85,72,55),(135,255,255)))*100/y.size
 m['warm_pct']=(c.countNonZero(c.inRange(hsv,(0,72,55),(30,255,255)))+c.countNonZero(c.inRange(hsv,(170,72,55),(179,255,255))))*100/y.size
 m['chroma_bins']=int((c.calcHist([hsv],[0,1],c.inRange(v,55,255),[36,8],[0,180,0,256])>=y.size/1000).sum())
 m['tracks']=m['travel']=m['far_travel']=m['lower_travel']=m['upper_travel']=m['still_pct']=m['active_pct']=None
 if old is not None:
  diff=c.absdiff(y,old);m['still_pct']=100*c.countNonZero(c.inRange(diff,0,2))/y.size;m['active_pct']=100*c.countNonZero(c.inRange(diff,20,255))/y.size
  a1=[]
  for py in range(120,1840,120):
   if 1280<=py<1440:continue
   for px in range(120,1000,120):
    q=old[py-24:py+24,px-24:px+24]
    if c.meanStdDev(q)[1][0,0]<10:continue
    r=c.matchTemplate(y[py-104:py+104,px-104:px+104],q,c.TM_CCOEFF_NORMED)
    _,v,_,(x1,y1)=c.minMaxLoc(r)
    if v<.8 or x1 in (0,160) or y1 in (0,160):continue
    r[max(0,y1-5):y1+6,max(0,x1-5):x1+6]=0
    if c.minMaxLoc(r)[1]>v-.04:continue
    a1.append((py,np.hypot(x1-80,y1-80)))
  m['tracks']=len(a1)
  if a1:
   v=[a[1]for a in a1];m['travel']=np.median(v);m['far_travel']=np.percentile(v,90)
   for t,subset in [('lower',[l for py,l in a1 if py>=1440]),('upper',[l for py,l in a1 if py<640])]:
    if subset:m[t+'_travel']=np.median(subset)
 return m

from scipy.signal import find_peaks
def events(r,z):
 n=len(r)
 tags=[[]for _ in r];c.setNumThreads(1)
 def add(field,tag,mode='plain'):
  v=np.array([float(a[field] or 0) for a in r])
  if mode=='diff':v=np.abs(np.diff(v,prepend=v[0]))
  for k in find_peaks(v,prominence=np.percentile(v,90))[0]:tags[k].append(tag)
 add('mad','image');add('gray','light','diff');add('residual95','motion')
 for k,a in enumerate(z):
  if not a['width']:continue
  if k==0 or not z[k-1]['width']:tags[k].append('enter');continue
  b=z[k-1];w,h=int(a['width']),int(a['height'])
  if abs(int(a['x'])-int(b['x']))>w*.5 or abs(int(a['y'])-int(b['y']))>h*.5 or abs(w/int(b['width'])-1)>.4:tags[k].append('switch');continue
  def ratio(u,key):return float(u[key] or 0)/int(u['height' if key.endswith('_h')else 'width'])
  if abs(sum(ratio(a,x)-ratio(b,x) for x in ('left_h','right_h')))>.115:tags[k].append('eye')
  if abs(ratio(a,'mouth_h')-ratio(b,'mouth_h'))>.055 or abs(ratio(a,'mouth_w')-ratio(b,'mouth_w'))>.09:tags[k].append('mouth')
 return tags
def lines(t):
 g=t[0];r=[]
 # Measure runs across every scanline in both directions. Exclude clipped intervals at image edges.
 for a in (g,g.T):
  d=c.compare(np.ascontiguousarray(a),64,c.CMP_LT)
  j,i=np.nonzero(d[:,1:]!=d[:,:-1])
  idx=np.where((j[:-1]==j[1:])&(a[j[:-1],i[:-1]]>=96)&(a[j[1:],i[1:]+1]>=96))[0]
  width=i[idx+1]-i[idx]
  r.extend([int(((width>=x)&(width<=y)).sum()) for x,y in [(1,3),(4,7),(8,18),(19,10000)]])
 # Background and subject regions are spatial proxies.
 for z in [g[:480],g[480:1280,270:810],g[480:1280,:270],g[480:1280,810:]]:
  e=c.Canny(z,60,160);r.extend([c.countNonZero(e)/z.size,c.meanStdDev(c.Laplacian(z,c.CV_16S))[1].item()**2])
 return r
