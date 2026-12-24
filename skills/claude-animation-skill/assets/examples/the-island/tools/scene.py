"""Shot data for The Island That Wasn't There Yesterday. Writes scene.json and cuts.json.
Hands are offsets from the hip in drawing units. Sea positions use W(ahead, right, height), the same view the chart has."""
import json,os,math
HERE=os.path.dirname(os.path.abspath(__file__))+'/../'
N=553
VX,VZ=.857,.514
W=lambda u,v,y:[VX*u-VZ*v,y,VZ*u+VX*v]
EXTRA=[*W(91,2,0)[::2],-.42]
CUTS=[0,45,84,110,139,192,207,226,248,277,305,340,390,430,480,520]
cast=dict(pilot=('pilot','#8a4f2b','#e0202c'),boss=('boss','#1f8a86','#ffc23a'),captain=('captain','#27407f','#ffc23a'),sailor=('sailor','#fbf7ee','#2b62c4'),mate=('sailor2','#fbf7ee','#2b62c4'),digger=('digger','#d9b679','#96683c'),docker=('docker','#4f86c6','#5b6078'))
def key(at,d=8,**k):return dict(at=at,d=d,**k)
def A(id,p,keys,seed=4,k=.95,prop='none',**o):
    s=START[0];return {'id':id,'role':cast[id][0],'from':p,'to':o.pop('to',p),'travel':o.pop('travel',[s,s+1]),'gait':10,'k':k,'keys':keys,'seed':seed,'prop':prop,**dict(hold=prop!='none',back=False,front=[0,0],open=[0,0],crop=False),**o}
START=[0];shots=[]
def shot(start,cam,cam2=None,move=None,fov=(46,46),focus=None,focus2=None,ap=1.0,caption=1610,set='sea',light='day',**state):
    def fill(staging=()):
        end=(CUTS+[N])[CUTS.index(start)+1]
        shots.append(dict(start=start,set=set,light=light,actors=[a['id'] for a in staging],staging=list(staging),camera=[list(cam),list(cam2 or cam)],move=move or [start,end-1],fov=list(fov),aperture=ap,
          focus=[list(focus or cam[3:]),list(focus2 or focus or (cam2 or cam)[3:])],caption=caption,state=state))
    START[0]=start;return fill
SEAT=[0,.02,-.62]
pilot=lambda *keys,**o:A('pilot',SEAT,list(keys),**o)
FLY=dict(ride=['pilot'],scarf='pilot',blow=-1,seed=1.4,swell=.10)
def level(a,b,p,q,yaw=0,pitch=0,roll=0,wob=.05):
    """Straight flight from p to q with a little air under the wings"""
    n=4;return [[round(a+(b-a)*i/n,2),*[p[k]+(q[k]-p[k])*i/n+(.10*math.sin(i*2.1) if k==1 else 0) for k in range(3)],yaw,pitch,roll+wob*math.sin(i*1.7)] for i in range(n+1)]

# 0 He counts the islands below him
shot(0,[-4.25,3.85,-2.95,.70,.72,.10],[-3.75,3.50,-3.05,.62,.80,.02],fov=(60,56),focus=[0,.9,-.6],ap=.5,mount=True,plane=level(0,46,[-4,22,-10],[-4,22,3],pitch=0,roll=-.14),ship=[[0,*EXTRA]],isles='all',far=True,shadow=[-4,22,-4,11],**FLY)([
 pilot(key(0,mood='plain',look=.2,down=1.2,tilt=.06,head=.05,h0=[-86,-132],h1=[190,-380],e=[.42,-.30]),key(4,4,look=.7,h1=[262,-452]),key(11,4,look=.3,h1=[214,-392]),key(17,4,look=.75,h1=[270,-446]),key(24,4,look=.45,h1=[216,-396]),key(30,4,look=.8,h1=[274,-456],head=.08),key(40,5,mood='doubt',look=.6,tilt=.09),prop='map',front=[1,1])])
# 45 One too many: all twelve from high above
shot(45,W(-47,-2,64)+W(76,1,0),W(-39,1,58)+W(78,1.5,0),fov=(54,52),focus=W(80,0,0),ap=.15,plane=[[45,*W(-2,-15,25),2.45,0,.12],[90,*W(6,8,25),2.45,0,.05]],ship=[[0,*EXTRA]],isles='all',far=True,shadow=[*W(95,0,2),62],**FLY)([pilot(key(45,mood='doubt',look=.5),crop=True)])
# 84 His map says eleven
shot(84,[.05,2.95,1.42,.05,.0,.05],[.05,2.72,1.26,.05,.0,.02],set='lap',fov=(46,46),focus=[0,.05,0],ap=.5,lap=dict(count=[82,101]),shadow=[0,0,0,3])()
# 110 He counts twelve
shot(110,[-3.30,1.78,-2.15,.30,1.10,-.42],[-3.05,1.70,-2.15,.30,1.14,-.42],fov=(50,49),focus=[0,1.2,-.62],ap=.9,mount=True,plane=level(110,140,[-4,22,-10],[-4,22,-1],roll=.05),ship=[[0,*EXTRA]],isles='all',far=True,shadow=[-4,22,-6,10],**FLY)([
 pilot(key(110,mood='doubt',look=.7,down=1,h0=[-150,-150],h1=[214,-396],e=[.30,-.22],tilt=.04),key(113,3,h1=[262,-458]),key(116,3,h1=[222,-400]),key(119,4,mood='oh',look=.8,head=.05,h1=[268,-470],up=10),key(127,5,up=0,look=-.2,down=0,head=-.04),key(133,4,look=.7,mood='doubt'))])
# 139 So he flies down
shot(139,W(-1,9,29)+W(66,0,9),W(8,6,26)+W(86,1,3),fov=(56,50),focus=W(30,2,18),focus2=W(80,2,4),ap=.35,plane=[[134,*W(-1,7.5,32.2),1.03,.10,.10],[146,*W(9,5.0,29.0),1.03,.26,.34],[166,*W(33,-.5,20.0),1.03,.32,.05],[194,*W(66,-3.0,10.5),1.03,.22,-.12]],ship=[[0,*EXTRA]],isles='all',far=True,shadow=[*W(60,0,6),46],**FLY)([pilot(key(139,mood='stern',look=.2,h0=[-120,-150],h1=[120,-150]),crop=True)])
HERE_={'sun':[.52,.62,.58],'ship':[[0,0,0,0]],'seed':2.2,'isles':[[52,-90,11,2],[-60,-70,9,4]],'shadow':[1,4,2,16]}
# 192 Rocks
shot(192,[6.2,.75,9.2,2.2,.95,1.0],[6.0,.70,7.4,2.2,.95,-.8],fov=(40,40),focus=[2.8,1,3],ap=1.4,**HERE_)()
# 207 Palm trees
shot(207,[8.0,5.0,6.8,.9,8.6,-1.2],[7.6,6.0,6.0,.9,9.6,-1.2],fov=(52,52),focus=[1,8.5,-1.2],ap=.6,**HERE_)()
# 226 Nobody home. He passes, seen from inside the leaves
shot(226,[3.62,3.0,1.2,20,5.4,-3.0],[3.62,3.0,1.2,20,5.4,-1.2],fov=(50,50),focus=[13,5.2,-1],ap=1.6,veil=[226,1.0,247,1.10],plane=[[222,17.0,5.6,-9.0,-.10,.0,.22],[250,15.6,5.9,6.8,-.10,-.02,.30]],**dict(FLY,blow=1,seed=6.0),**{k:v for k,v in HERE_.items() if k not in('seed','isles')},isles=[[70,6,9,2],[92,-34,8,5]])([
 pilot(key(226,mood='wary',look=-.7,h0=[-150,-150],h1=[132,-492],e=[.3,-.42]),key(238,5,look=-.3,mood='doubt'),k=.95,crop=True)])
# 248 Not even a beach
shot(248,[7.7,.62,11.6,2.0,1.35,-.6],[6.9,.46,9.4,2.0,.85,-.8],fov=(46,42),focus=[2.6,1.4,3],ap=1.1,**HERE_)()
# 277 He gets so close
PASS=[[274,8.4,14.9,-30,-.09,.05,-.08],[288,6.2,13.5,-7,-.07,.02,-.24],[296,5.4,13.5,6,-.04,-.03,-.16],[306,5.0,14.6,22,-.02,-.08,-.06]]
shot(277,[8.6,9.0,31,3.4,11.6,-4],[7.6,9.8,30,4.0,13.4,8],fov=(44,50),focus=[4,12,-8],focus2=[4,13,8],ap=.4,plane=PASS,shake=[287,0,293,.55],**dict(FLY,seed=3.1),**{k:v for k,v in HERE_.items() if k!='seed'})([
 pilot(key(277,mood='smug',look=-.5,down=1,h0=[-140,-150],h1=[150,-150]),key(294,6,mood='happy',look=-.8))])
# 305 The wind steals his scarf
P0,P1=[4.2,14.2,4],[4.0,14.6,15]
shot(305,[3.25,1.70,-1.55,-.35,1.16,-.62],[3.45,1.95,-2.05,-.45,1.36,-1.10],fov=(50,54),focus=[0,1.2,-.62],ap=.9,mount=True,plane=level(303,341,P0,P1,roll=.10,wob=.10),unwrap=313,loose='RELEASE',shadow=[4,14,9,14],**dict(FLY,seed=3.1),**{k:v for k,v in HERE_.items() if k not in('seed','shadow')})([
 pilot(key(305,mood='happy',look=-.4,h0=[-150,-140],h1=[150,-140],e=[.3,-.3]),key(311,3,mood='oh',look=.6,head=.05),key(315,4,mood='shock',look=.8,h0=[-196,-452],h1=[300,-420],e=[.24,-.10],tilt=.12,head=.06,up=16),key(323,4,h1=[320,-370]),key(328,4,h1=[296,-440]),key(334,5,h1=[312,-390],h0=[-206,-410],up=6))])
# 340 And hangs it on the tallest tree
SNAG=[1.093+.827,10.15+.479,-1.092+.566]
shot(340,[7.2,10.6,6.0,1.9,10.9,-1.0],[6.2,10.7,4.6,1.8,10.5,-.8],fov=(50,46),focus=[2.2,11,-.6],ap=.7,palm=-.25,palmAt=357,loose=[[336,7.4,14.4,3.6],[344,5.3,13.2,1.5],[351,3.4,11.6,.2],[357,SNAG[0]+.1,SNAG[1]+.05,SNAG[2]]],shake=[356,.45,376,0],plane=[[338,-6,15.5,-16,2.9,.02,-.4],[392,-17,19.5,-52,2.85,-.08,-.25]],ride=['pilot'],**dict(HERE_,seed=4.6))([pilot(key(340,mood='shock'),crop=True,back=True)])
# 390 So he picks up a pencil
shot(390,[-3.10,1.95,-2.60,.36,1.05,-.42],[-2.85,1.90,-2.55,.36,1.05,-.42],fov=(50,49),focus=[0,1.2,-.62],ap=.9,mount=True,plane=level(388,432,[-4,22,-10],[-4,22,3],roll=.04),ship=[[0,*EXTRA]],isles='all',far=True,shadow=[-4,22,-4,10],**{k:v for k,v in FLY.items() if k!='scarf'})([
 pilot(key(390,mood='doubt',look=-.5,h0=[-96,-140],h1=[150,-150],e=[.42,-.3]),key(396,5,look=0,h1=[210,-250],up=10,mood='plain'),key(402,5,h1=[92,-352],e=[.42,-.42],up=0,mood='smug'),key(412,5,h1=[150,-300],look=.5),key(420,5,h1=[60,-170],down=1.2,look=.1,tilt=.05,head=.06),prop='draw',front=[1,1])])
# 430 And adds the new island to his map
shot(430,[.02,2.30,1.22,.0,.0,.0],[.12,1.52,.74,.08,.0,-.06],move=[430,466],set='lap',fov=(46,44),focus=[0,.05,0],ap=.5,lap=dict(draw=[437,452],at=EXTRA[:2]),shadow=[0,0,0,3])()
# 480 The next morning it is gone: the same picture without it
shot(480,W(-47,-2,64)+W(76,1,0),W(-39,1,58)+W(78,1.5,0),fov=(54,52),focus=W(80,0,0),ap=.15,plane=[[480,*W(-2,-15,25),2.45,0,.12],[525,*W(6,8,25),2.45,0,.05]],isles='all',far=True,shadow=[*W(95,0,2),62],**dict({k:v for k,v in FLY.items() if k!='scarf'},seed=8.7))([pilot(key(480,mood='plain',look=.5),crop=True)])
# 520 Just empty sea
shot(520,[-3.05,2.55,-2.15,.60,.98,-.10],[-2.70,2.30,-2.05,.55,1.02,-.16],fov=(56,52),focus=[0,1,-.6],ap=.7,mount=True,plane=level(518,556,W(66,0,14),W(74,0,14),roll=-.10),marks=12,isles=[],shadow=[*W(70,0,14),10],**dict({k:v for k,v in FLY.items() if k!='scarf'},seed=8.7))([
 pilot(key(520,mood='doubt',look=.8,down=1.2,h0=[-86,-132],h1=[230,-190],e=[.42,-.26],tilt=.07),key(526,4,look=.1,down=1.5,head=.08),key(533,4,look=.8,down=.8,mood='oh',head=0),key(540,4,mood='shock',look=.3,h1=[272,-430],up=12),key(547,4,up=0),prop='map',front=[1,1])])

# ---- places that depend on the flight: the scarf leaves his neck exactly where the neck is
def path(keys,f):
    i=0
    while i<len(keys)-2 and f>=keys[i+1][0]:i+=1
    a,b=keys[i],keys[i+1];p=keys[i-1] if i else a;q=keys[i+2] if i+2<len(keys) else b;h=b[0]-a[0];t=max(0,min(1,(f-a[0])/h));u=t*t;w=u*t;out=[]
    for k in range(1,len(a)):
        m=(b[k]-a[k])/h if p is a else (b[k]-p[k])/(b[0]-p[0]);n=(b[k]-a[k])/h if q is b else (q[k]-a[k])/(q[0]-a[0]);out.append((2*w-3*u+1)*a[k]+(w-2*u+t)*h*m+(3*u-2*w)*b[k]+(w-u)*h*n)
    return out
for s in shots:
    if s['state'].get('loose')=='RELEASE':
        p=s['state']['plane'];rel=[[313,.05,.89,-.90],[317,.12,1.22,-1.50],[322,.10,1.9,-3.8],[330,.3,2.7,-8.0],[341,1.2,3.4,-14.0]]
        s['state']['loose']=[[f,*[round(a+b,3) for a,b in zip(path(p,f)[:3],q)]] for f,*q in rel]

# ---- the approved opening, carried over to the final voice
_m=json.load(open(HERE+'voice/map.json'))
def M(f):
    if f<=0:return f
    for (a,b),(c,d) in zip(_m,_m[1:]):
        if a<=f<=c:return round(b+(d-b)*(f-a)/max(1,c-a),2)
    return round(_m[-1][1]+f-_m[-1][0],2)
R=lambda f:round(M(f))
OLD=[s_['start'] for s_ in shots]
for s_ in shots:
    s_['start']=R(s_['start']);s_['move']=[R(s_['move'][0]),R(s_['move'][1])]
    for a in s_['staging']:
        a['travel']=[s_['start'],s_['start']+1]
        for k in a['keys']:k['at']=R(k['at'])
    q=s_['state']
    for n in ('plane','loose'):
        if isinstance(q.get(n),list):
            for k in q[n]:k[0]=M(k[0])
    for n in ('palmAt','unwrap'):
        if n in q:q[n]=R(q[n])
    if 'loose' in q and 'unwrap' in q:q['loose'][0][0]=q['unwrap']
    if 'loose' in q and 'palmAt' in q:q['loose'][-1][0]=q['palmAt']
    for n in ('shake','veil'):
        if n in q:q[n]=[M(q[n][0]),q[n][1],M(q[n][2]),q[n][3]]
    for n in ('count','draw'):
        if n in q.get('lap',{}):q['lap'][n]=[M(v) for v in q['lap'][n]]
N=1800
NEW=[573,635,680,716,747,768,786,814,854,894,953,980,1009,1041,1075,1124,1166,1213,1260,1299,1339,1385,1433,1474,1501,1555,1594,1656,1705]
CUTS=[s_['start'] for s_ in shots]+NEW
for s_,e in zip(shots,CUTS[1:]):s_['move'][1]=min(s_['move'][1],e-1)
sheer=lambda z:1.75+.75*max(0,(z-5)/9)**2+.18*max(0,(-z-8)/6)**2
D=lambda x,z:[x,round(sheer(z),4),z]
_d=lambda yaw,q:[round(v,3) for v in (q[0]*math.cos(yaw)+q[2]*math.sin(yaw),q[1],-q[0]*math.sin(yaw)+q[2]*math.cos(yaw))]
_v=lambda yaw,e,a:_d(yaw,e)+_d(yaw,a)
# ---- the rest of the film, in frames of the finished film
BARE=dict(ride=['pilot'],seed=1.4,swell=.10)          # flying without the scarf
Y=1.15
# 573 His commander says he's had too much sun
shot(573,[.30,2.45,4.35,-.02,2.02,-1.2],[.16,2.42,3.95,-.02,2.05,-1.2],set='pier',fov=(47,46),focus=[0,2.1,-.7],ap=1.2,moored=[[5.4,1.32,-9.5,-.7]],hat=606,shadow=[0,1.5,-2,9],seed=2.6,isles=[[-34,-70,9,3],[30,-96,11,6]])([
 A('pilot',[-.40,Y,-.80],[key(573,mood='shock',look=.5,h0=[-210,-330],h1=[120,-150],e=[.2,-.3],up=6),key(580,5,h0=[-262,-300],up=0,look=-.6),key(587,5,h0=[-226,-352],look=.6),key(595,5,mood='doubt',h0=[-190,-160],look=.7),key(606,3,up=-10,mood='plain',look=.1,down=-1,h0=[-168,-50],h1=[150,-50]),key(612,5,up=0),key(619,6,mood='doubt',look=0,down=0)],seed=4),
 A('boss',[.40,Y,-.62],[key(573,mood='stern',look=-.6,h0=[-150,-90],h1=[160,-60],e=[.24,-.26],lit=1,prop=.1),key(586,6,mood='plain',look=-.5,h0=[-330,-290],prop=0),key(596,6,h0=[-405,-490],tilt=-.04,prop=-.05,look=-.8),key(604,3,h0=[-412,-465]),key(605,1,lit=0),key(609,6,h0=[-250,-330],mood='kind'),key(619,7,h0=[-170,-60],tilt=.02,head=.04)],seed=2,prop='sunhat')])
# 635 A hundred miles south
shot(635,_v(1.03,[4.2,3.0,-11.5],[-.6,-.2,6]),_v(1.03,[3.2,3.5,-12.5],[-.3,.2,8]),fov=(52,50),focus=[0,0,0],ap=.3,mount=True,plane=level(633,682,W(-30,-4,25),W(-6,-4,23),yaw=1.03,roll=.04),ship=[[0,*W(128,-9,0)[::2],-.36]],isles=[[*W(76,-40,0)[::2],7,3],[*W(104,34,0)[::2],8,5],[*W(196,-52,0)[::2],12,8]],far=True,shadow=[*W(-10,-4,22),14],**dict(BARE,seed=5.4))([pilot(key(635,mood='plain',look=.3,h0=[-120,-150],h1=[120,-150]),crop=True,back=True)])
# 680 He finds another island
shot(680,[-3.30,1.95,-2.35,.30,1.08,-.40],[-3.05,1.80,-2.35,.32,1.12,-.42],fov=(52,50),focus=[0,1.2,-.62],ap=.7,mount=True,plane=level(678,720,W(-18,0,20),W(2,0,18),yaw=0,roll=.05),ship=[[0,*W(74,-7,0)[::2],-.30]],isles=[[*W(150,-52,0)[::2],10,3],[*W(170,30,0)[::2],11,5]],far=True,shadow=[*W(-8,0,19),14],**dict(BARE,seed=5.4))([
 pilot(key(680,mood='plain',look=.1,h0=[-150,-150],h1=[170,-150],e=[.3,-.26]),key(686,5,mood='doubt',look=.7,head=.06,h1=[244,-440]),key(694,4,mood='oh',look=.8,up=12),key(702,5,up=0,h1=[262,-400]),key(708,4,look=.3,down=1,head=.08))])
# 716 That isn't on the map
shot(716,[.10,2.05,1.42,.10,.0,.42],[.14,1.62,1.20,.12,.0,.46],set='lap',fov=(46,46),focus=[0,.05,.4],ap=.5,lap=dict(draw=[0,1],at=EXTRA[:2],tap=[735,1420]),shadow=[0,0,0,3])()
SAME=dict(HERE_,seed=7.1,palm=-.25)
# 747 Same rocks, 768 same trees: the framings of the first day
shot(747,[6.2,.75,9.2,2.2,.95,1.0],[6.0,.70,7.6,2.2,.95,-.6],fov=(40,40),focus=[2.8,1,3],ap=1.4,**SAME)()
shot(768,[8.0,5.0,6.8,.9,8.0,-1.2],[7.6,5.2,6.0,.9,8.2,-1.2],fov=(52,52),focus=[1,8.5,-1.2],ap=.6,**{k:v for k,v in SAME.items() if k!='palm'})()
# 786 And on the tallest one
shot(786,[7.4,5.6,6.6,1.2,8.3,-1.1],[5.9,11.1,4.7,1.9,10.75,-.7],move=[786,812],fov=(52,46),focus=[1.6,9,-1],focus2=[2.2,10.7,-.6],ap=.7,**SAME)()
# 814 His own red scarf
shot(814,[4.9,11.0,3.7,1.95,10.75,-.6],[4.3,10.95,2.9,2.0,10.6,-.6],fov=(46,44),focus=[2.2,10.6,-.6],ap=1.1,plane=[[812,-13,12.6,-6.5,1.75,.0,-.22],[834,-6.5,12.5,-8.2,1.75,.0,-.30],[856,1.5,12.6,-9.6,1.75,.0,-.36]],ride=['pilot'],**SAME)([
 pilot(key(814,mood='shock',look=.5,h0=[-150,-150],h1=[262,-330],e=[.3,-.2]),crop=True)])
# 854 But islands don't move
shot(854,[3.40,1.70,-2.30,-.32,1.10,-.42],[3.05,1.58,-2.10,-.26,1.12,-.44],fov=(50,48),focus=[0,1.2,-.62],ap=.9,mount=True,plane=level(852,896,[2,15,-9],[2,15,2],roll=-.04),shadow=[2,15,-4,10],isles=[],**dict(BARE,seed=3.3))([
 pilot(key(854,mood='oh',look=-.7,h0=[-150,-150],h1=[150,-150],e=[.3,-.3]),key(862,5,mood='doubt',look=-.3,head=-.04),key(870,5,look=.6,down=1),key(878,6,mood='stern',look=0,down=0,head=.02,h0=[-110,-120],h1=[112,-120],e=[.46,-.46],up=-6))])
DUSK=dict(ride=['pilot'],swell=.04,palm=-.25,ship=[[0,8,-9,.95]],isles=[[62,-150,13,4]],seed=1.1)
# 894 So that night he lands right beside it
shot(894,[1.6,1.35,34,14.2,4.3,6],[1.2,1.30,33.4,8.6,3.0,10],light='dusk',fov=(50,48),focus=[15,2,11],focus2=[6,1.5,19],ap=.5,plane=[[884,31,8.6,-3.5,-.83,.11,.04],[906,18.5,2.9,8.2,-.83,.06,.0],[917,13.6,1.36,12.7,-.83,-.05,.0],[930,9.2,1.32,16.7,-.83,.0,.0],[955,5.2,1.32,20.3,-.83,.0,.02]],wash=True,shadow=[2,3,4,27],**DUSK)([pilot(key(894,mood='stern',look=.2,h0=[-120,-150],h1=[120,-150]),crop=True)])
# 953 Switches off his engine
shot(953,_v(-.83,[1.25,1.05,6.3],[.10,.55,1.0]),_v(-.83,[1.05,1.12,6.0],[.08,.62,.9]),light='dusk',fov=(44,44),focus=_d(-.83,[0,.2,2]),focus2=_d(-.83,[0,1.2,-.5]),ap=1.2,mount=True,plane=[[940,5.2,1.32,20.3,-.83,.0,.02],[985,4.7,1.33,20.8,-.83,.0,-.02]],spin=[953,1,976,0],shadow=[5,2,20,8],**DUSK)([pilot(key(953,mood='stern',look=.1,down=1,h0=[-120,-190],h1=[96,-120],e=[.3,-.3]),key(960,5,h1=[84,-88],tilt=.05),key(968,6,h1=[120,-130],tilt=0,down=0,look=-.6,mood='doubt'),crop=True)])
NIGHT=dict(ride=['pilot'],spin=0,palm=-.25,swell=.045,seed=.4)
# 980 And waits
shot(980,[-4.6,2.9,45,.8,7.6,0],[-4.3,2.8,43.6,.7,7.4,0],light='night',fov=(47,46),focus=[0,6,2],ap=.45,ship=[[0,2.2,-2,1.02]],plane=[[970,-3.0,1.32,29.5,2.5,0,.02],[1000,-3.0,1.35,29.5,2.5,0,-.02],[1030,-3.0,1.32,29.5,2.5,0,.02]],shadow=[0,5,8,26],**NIGHT)([pilot(key(980,mood='plain',h0=[-60,-190],h1=[60,-190],e=[.42,-.42]),back=True)])
# 1009 At midnight the trees begin to shake
shot(1009,[1.2,2.2,23,.4,7.6,-1],[1.0,2.3,21,.4,8.0,-1],light='night',fov=(50,50),focus=[1,8,0],ap=.4,ship=[[0,-1,-2,1.2]],shake=[1027,0,1046,.85],falling=[1030,1.5,2,4,9,7,10],shadow=[0,5,2,20],swell=.045,seed=.4,palm=-.25)()
# 1041 His face
shot(1041,_v(2.5,[3.35,1.72,-2.40],[-.30,1.10,-.42]),_v(2.5,[3.05,1.62,-2.20],[-.26,1.14,-.44]),light='night',fov=(50,48),focus=_d(2.5,[0,1.2,-.62]),ap=.7,mount=True,lamps=[[-3.5,3.4,32.5,'#b9ccff',5,7]],plane=[[1030,-3.0,1.33,29.5,2.5,0,.02],[1080,-3.0,1.36,29.5,2.5,0,-.02]],falling=[1030,-3,1.5,29,9,5,8],shadow=[-3,2,29,9],**dict(NIGHT))([pilot(key(1041,mood='plain',look=.1,h0=[-60,-190],h1=[60,-190],e=[.42,-.42]),key(1047,4,mood='wary',look=-.7,head=-.04),key(1054,4,mood='oh',look=.7,head=.05,up=10,h0=[-150,-150],h1=[150,-150],e=[.3,-.3]),key(1062,4,mood='shock',look=.4,up=-14,h0=[-110,-120],h1=[112,-120]))])
# 1075 A chain comes up out of the water
shot(1075,[3.35,.85,14.4,1.15,.72,11.2],[3.05,1.15,13.9,1.15,1.05,11.2],light='night',set='deck',fov=(42,42),focus=[1.2,.9,11.2],ap=1.4,ship=[[0,0,0,0]],rocky=0,chain=[1078,0,1122,1],lamps=[[3.6,2.6,14.6,'#a9c6ff',22,9]],drips=[1.32,1.35,11.2],shadow=[1,1.5,11,7],swell=.05,seed=.4)()
# 1124 And the whole island sails away
shot(1124,[-5.2,1.35,43,1.8,6.4,-1],[-5.0,1.40,42.4,2.4,6.4,-1],light='night',fov=(50,50),focus=[1,4,4],ap=.4,ship=[[1112,-4.0,-4.0,1.35],[1127,-3.7,-3.93,1.35],[1146,1.2,-2.83,1.35],[1168,13.5,-.05,1.35]],speed=[1124,.1,1152,1],shake=[1124,.35,1160,.12],falling=[1100,0,1.5,0,18,8,10],shadow=[1,4,1,24],swell=.05,seed=.4,palm=-.25)()
shot(1166,[-6.4,3.0,41.5,-.6,4.9,18],[-5.8,3.1,41.0,.4,4.9,18],light='night',fov=(52,52),focus=[-2,3,28],ap=.35,ship=[[1160,-19,11.5,1.5708],[1216,14,11.5,1.5708]],speed=1,plane=[[1160,-3.0,1.32,30.5,2.5,0,.03],[1176,-3.0,1.46,30.5,2.5,.03,-.07],[1190,-2.9,1.30,30.6,2.5,-.03,.09],[1204,-2.8,1.46,30.7,2.5,.03,-.08],[1220,-2.7,1.34,30.8,2.5,-.02,.05]],shadow=[-3,4,18,26],**dict(NIGHT,swell=.075))([pilot(key(1166,mood='shock',h0=[-150,-150],h1=[150,-150]),key(1178,5,h0=[-230,-400],h1=[236,-400],e=[.2,-.2],up=8),key(1196,6,h0=[-200,-470],h1=[204,-470]),back=True)])
shot(1213,[-9.0,17,43,3.0,2.2,0],[-8.0,20,43.5,5.4,.4,-3],light='night',fov=(48,48),focus=[4,3,0],ap=.2,ship=[[1205,3.0,1.5,2.45],[1266,16.0,-14.2,2.45]],speed=1,plane=[[1205,-.6,1.34,22.5,2.5,.02,.05],[1230,-.5,1.42,22.5,2.5,-.02,-.05],[1266,-.4,1.34,22.5,2.5,.01,.03]],shadow=[2,3,6,30],**NIGHT)([pilot(key(1213,mood='shock',h0=[-150,-60],h1=[150,-60]),back=True)])
LAMPS=[[3.6,4.3,12.2,'#ffc07a',26,14],[-1.0,4.6,6.2,'#ffb56a',14,9]]
AWAY=dict(light='night',set='deck',ship=[[0,0,0,0]],rocky=0,speed=.7,under=True,seed=.4,swell=.06)
# 1260 The rocks are paint
shot(1260,[6.5,1.75,10.7,2.45,1.42,7.1],[5.9,1.70,10.2,2.40,1.45,7.1],fov=(46,44),focus=[2.4,1.4,7.2],ap=1.2,patch=[6.1,2.6],bare=[[4.9,9.6,1]],gun=None,plank=[7.1,.62],ports=1,shadow=[2,2,7,9],lamps=[[4.9,3.4,9.6,'#ffc88a',26,10]],**AWAY)([
 A('mate',[2.62,.62,7.0],[key(1260,mood='plain',look=.5,h0=[-150,-60],h1=[176,-330],e=[.24,-.24],prop=.3,osc=[34,70,17]),key(1282,5,mood='doubt',look=-.2,osc=[0,0,17],h1=[190,-250]),key(1289,5,mood='smug',look=0,h1=[206,-330])],seed=9,prop='paint')])
# 1299 The trees are cut branches
shot(1299,[4.3,3.55,13.6,.35,2.85,8.4],[3.9,3.45,13.0,.35,2.90,8.4],fov=(44,43),focus=[.4,2.8,8.6],ap=1.2,gun=None,bare=[[6.2,11.2]],shadow=[0,3,8,9],lamps=[[3.4,4.6,11.6,'#ffc07a',24,13]],**AWAY)([
 A('sailor',D(-.35,8.2),[key(1299,mood='happy',look=.4,h0=[-150,-150],h1=[170,-170],e=[.26,-.3]),key(1306,5,h0=[-190,-400],h1=[204,-400],up=14),key(1313,4,up=0,h0=[-170,-330],h1=[184,-330]),key(1322,5,h0=[-200,-420],h1=[210,-420],up=14,tilt=.05),key(1330,4,up=0)],seed=6,prop='branch'),
 A('mate',D(.98,8.7),[key(1299,mood='plain',look=-.6,h0=[-150,-120],h1=[160,-140],e=[.26,-.3]),key(1309,5,h0=[-170,-300],h1=[190,-300],mood='smug'),key(1326,5,h0=[-190,-380],h1=[200,-370],look=0)],seed=9,prop='branch')])
# 1339 And underneath them is a warship
shot(1339,[3.6,3.35,16.2,.4,2.9,8.0],[8.9,4.3,24.5,.3,4.1,3.2],move=[1339,1376],fov=(44,48),focus=[.6,2.9,8.2],focus2=[0,3,6],ap=.8,bare=[[3.3,13.9]],patch=[7.4,3.0],ports=1,gun=[[1340,.05,1378,.62],[1340,.08,1378,.30]],chain=1,palm=-.25,shadow=[0,3,5,15],lamps=LAMPS,**AWAY)([
 A('captain',D(1.0,6.35),[key(1339,mood='stern',look=.35,h0=[-150,-60],h1=[150,-60],e=[.24,-.26]),key(1360,6,look=-.3)],k=.98,seed=3),
 A('sailor',D(1.05,9.35),[key(1339,mood='oh',look=.4,h0=[-150,-150],h1=[170,-170],e=[.26,-.3]),key(1352,5,mood='happy',h0=[-170,-330],h1=[184,-330])],seed=6,prop='branch')])
# 1385 Hiding from pilots just like him
shot(1385,[1.0,3.38,14.4,.12,2.80,7.6],[.8,3.30,13.7,.12,2.86,7.6],fov=(43,42),focus=[.3,2.9,8.1],ap=1.2,bare=[[3.3,13.9]],gun=None,ports=1,shadow=[0,3,6,11],lamps=LAMPS,**AWAY)([
 A('captain',D(.32,8.1),[key(1385,mood='wary',look=-.6,down=-1.4,head=-.07,h0=[-150,-60],h1=[150,-60],e=[.24,-.26]),key(1394,5,mood='stern',look=.6,h1=[262,-300],h0=[-262,-300],e=[.16,-.16]),key(1405,5,look=0,down=0,head=.02,h0=[-160,-60],h1=[22,-384],e=[.24,-.40],mood="plain"),key(1420,6,mood='smug')],k=.98,seed=3,front=[0,1]),
 A('sailor',D(-.98,6.9),[key(1385,mood='happy',look=.4,h0=[-150,-150],h1=[170,-170],e=[.26,-.3]),key(1396,3,mood='shock',look=0,h0=[-110,-330],h1=[116,-330],e=[.3,-.3],up=-10)],seed=6,prop='branch',front=[1,1]),
 A('mate',D(1.30,6.9),[key(1385,mood='plain',look=-.4,h0=[-150,-150],h1=[170,-170],e=[.26,-.3]),key(1398,3,mood='oh',look=0,h0=[-110,-330],h1=[116,-330],e=[.3,-.3],up=-10)],seed=9,prop='branch',front=[1,1])])
# 1433 He races back for the bombers
shot(1433,[-4.2,1.6,13,1.0,3.2,-14],[-3.8,2.0,12,.8,6.4,-20],light='night',fov=(50,50),focus=[0,2,0],focus2=[0,5,-24],ap=.35,plane=[[1428,-.6,1.32,5,3.14,0,0],[1440,-.4,1.32,.5,3.14,-.02,.03],[1452,0,1.45,-8.5,3.14,-.06,0],[1464,.3,4.0,-20,3.14,-.18,-.06],[1478,.6,9.0,-37,3.14,-.22,-.12]],wash=True,shadow=[0,3,-8,22],ride=['pilot'],swell=.05,seed=.4,isles=[[-34,-120,10,3]])([pilot(key(1433,mood='shock',h0=[-150,-150],h1=[150,-150]),crop=True,back=True)])
WING=[[-5.6,1.7,-7.2],[5.8,1.3,-8.0],[-11.2,3.6,-15],[11.4,3.0,-16]]
# 1474 But by morning
shot(1474,[1.6,40.9,21.5,-.3,40.9,-4],[1.0,41.3,18.0,-.2,41.2,-4],light='dawn',fov=(54,54),focus=[0,41,0],ap=.35,plane=[[1470,-1.0,40,-24,.04,.02,.03],[1503,.2,40.2,-1.5,.04,.0,-.03]],wing=WING,ride=['pilot'],swell=.1,isles=[],shadow=[0,40,-14,22],seed=4.4)([pilot(key(1474,mood='stern',look=.1,h0=[-150,-150],h1=[230,-470],e=[.3,-.2]),key(1488,5,h1=[262,-330]),crop=True)])
# 1501 Eighteen thousand islands
shot(1501,W(-34,0,49)+W(40,0,30),W(-46,0,86)+W(92,0,0),move=[1503,1545],light='dawn',fov=(50,58),focus=W(10,0,40),focus2=W(80,0,0),ap=.12,plane=[[1498,*W(-8,0,40),1.03,0,.03],[1558,*W(22,0,38),1.03,0,-.04]],wing=WING,ride=['pilot'],field=True,haze=[190,330],swell=.1,shadow=[*W(30,0,10),60],seed=4.4)([pilot(key(1501,mood='stern'),crop=True,back=True)])
# 1555 And one of them is lying
shot(1555,[8.6,2.4,15.4,1.6,4.7,4.2],[7.9,2.5,13.9,1.7,4.5,4.5],light='dawn',fov=(52,50),focus=[2.4,3.3,6],ap=.9,ship=[[0,0,0,0]],isles=[[62,-70,10,3],[-40,-110,12,5],[84,-20,9,7]],eyes=[1561,[3.75,3.05,7.3,.46,1581],[3.80,4.35,5.4,.44,1584],[4.00,2.75,4.6,.42,1579],[3.55,4.15,8.0,.40,1586]],plane=[[1545,-18,15.5,-16,1.2,0,.05],[1600,16,15.5,-3,1.2,0,.0]],wing=WING,ride=['pilot'],shadow=[1,4,3,16],seed=6.2)([pilot(key(1555,mood='stern'),crop=True)])
# 1594 Eight days later an island sails into Australia
Q=1.6
shot(1594,[.2,3.35,8.6,.5,4.3,-12],[.1,3.30,8.2,.3,4.5,-12],set='harbour',light='day',fov=(52,52),focus=[0,2.6,1.6],focus2=[1,4,-14],ap=.45,ship=[[1588,21,-19,-1.42],[1662,.5,-16.0,-1.42]],speed=.8,shadow=[0,4,-10,26],swell=.05,seed=2.0,sun=[-.45,.60,.66])([
 A('digger',[-.95,Q,2.0],[key(1594,mood='happy',look=.7,h0=[-150,-60],h1=[176,-250],e=[.24,-.3]),key(1606,5,h1=[190,-180]),key(1618,4,mood='wary',look=.8),key(1628,4,mood='shock',look=.5,h0=[-250,-330],h1=[254,-330],e=[.2,-.2],up=14),key(1636,5,up=0,h0=[-226,-392],h1=[230,-392])],seed=12),
 A('docker',[1.0,Q,1.8],[key(1594,mood='kind',look=-.7,h0=[-176,-200],h1=[150,-60],e=[.28,-.26]),key(1610,4,mood='oh',look=.8,head=.06,h0=[-150,-60]),key(1617,5,h1=[272,-330],h0=[-160,-90],e=[.24,-.16]),key(1634,5,look=-.4,mood='shock')],seed=15)])
HOME=dict(set='deck',light='day',ship=[[0,0,0,0]],rocky=0,bare=[[3.3,13.9]],gun=None,seed=2.0,swell=.04,shadow=[0,3,6,13],beacon=[-15,0,-34],sun=[-.40,.60,.70])
# 1656 And somebody on board
shot(1656,[.35,3.75,17.4,.0,2.80,7.4],[.25,3.58,15.6,.0,2.85,7.4],fov=(40,40),focus=[0,2.7,7.6],ap=1.2,falling=[1650,0,2.2,9,6,5,5],**HOME)([
 A('sailor',D(-1.24,7.0),[key(1656,mood='happy',look=.4,h0=[-170,-330],h1=[184,-330],e=[.26,-.3]),key(1666,5,h0=[-210,-430],h1=[214,-430],up=16),key(1674,4,up=0),key(1684,5,h0=[-210,-430],h1=[214,-430],up=16),key(1692,4,up=0,h0=[-180,-330],h1=[190,-330])],seed=6,prop='branch'),
 A('mate',D(1.26,7.0),[key(1656,mood='happy',look=-.4,h0=[-170,-300],h1=[184,-300],e=[.26,-.3]),key(1670,5,h0=[-210,-430],h1=[214,-430],up=16),key(1678,4,up=0),key(1690,5,h0=[-210,-430],h1=[214,-430],up=16),key(1698,4,up=0,h0=[-180,-330],h1=[190,-330])],seed=9,prop='branch'),
 A('captain',D(.0,7.7),[key(1656,mood='plain',look=0,h0=[-52,-262],h1=[56,-256],e=[.42,-.42]),key(1690,8,h0=[-60,-290],h1=[64,-284])],k=.98,seed=3,prop='branch',front=[1,1])])
# 1705 Is wearing his scarf
shot(1705,[2.55,3.22,12.55,.98,2.82,7.6],[2.35,3.12,12.05,.98,2.84,7.6],move=[1705,1770],fov=(41,40),focus=[.95,2.8,7.7],ap=1.3,falling=[1712,.9,1.9,8.2,4,2.6,2.2],scarf='captain',**HOME)([
 A('captain',D(.92,7.7),[key(1705,mood='plain',look=0,h0=[-52,-262],h1=[56,-256],e=[.42,-.42]),key(1709,7,h0=[-262,-90],h1=[266,-90],e=[.2,-.2],mood='smug'),key(1717,1,lit=0),key(1734,6,h1=[92,-300],h0=[-180,-60],e=[.24,-.44]),key(1746,6,mood='happy',h1=[104,-318],head=.05),key(1760,6,h1=[214,-500],e=[.24,.16],mood='smug',head=0,look=.1),key(1784,8,h1=[190,-90],e=[.24,-.26],look=0)],k=.98,seed=3,prop='branch',front=[1,1])])
assert [s_['start'] for s_ in shots]==CUTS,(CUTS,[s_['start'] for s_ in shots])
doc=dict(version=2,title="The Island That Wasn't There Yesterday",environment='island',frames=N,cast={k:dict(style=v[0],coat=v[1],accent=v[2]) for k,v in cast.items()},shots=shots)
json.dump(doc,open(HERE+'scene.json','w'));json.dump(CUTS,open(HERE+'cuts.json','w'))
