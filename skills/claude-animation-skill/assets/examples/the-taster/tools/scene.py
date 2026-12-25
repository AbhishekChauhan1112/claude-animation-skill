"""The whole film. The approved opening keeps its staging and moves to the final voice, the rest is written in final frames."""
import json,os
import opening as O
from opening import A,key,shot,shots,Y,T0,E0,DIP,BITE,UP,FEAST
H=os.path.dirname(os.path.abspath(__file__))+'/../'
P=json.load(open(H+'voice/map.json'))
def M(f):
    """Draft frame to final frame"""
    if 27<=f<=52:return round(35+(f-27)*31/26)   # hand and lens travel together
    for (a,b),(c,d) in zip(P,P[1:]):
        if a<=f<=c:return round(b+(d-b)*(f-a)/max(1,c-a))
    raise ValueError(f)
END=1800;C0=[M(c) for c in O.CUTS]
for s in shots:
    s['start']=M(s['start']);s['move']=[M(v) for v in s['move']]
    for a in s['staging']:
        a['travel']=[M(v) for v in a['travel']]
        for k in a['keys']:k['at']=M(k['at'])
    q=s['state']
    for n in ('crown','door','dawn'):
        if n in q:q[n]=[M(v) for v in q[n]]
    if 'shake' in q:q['shake'][0]=M(q['shake'][0])
    if 'pick' in q:q['pick']=dict(keys=[[round(35+(k[0]-27)*31/26,1),*k[1:]] for k in q['pick']['keys']],food=[[M(int(a)),M(int(b)),c] for a,b,c in q['pick']['food']])
for s,e in zip(shots,C0[1:]+[428]):s['move']=[max(s['start'],s['move'][0]),min(e-1,s['move'][1])]
NEW=[428,467,554,588,652,679,751,812,882,942,961,980,999,1030,1083,1105,1189,1264,1284,1321,1350,1383,1405,1437,1477,1505,1531,1560,1605,1660,1722]
O.CUTS[:]=C0+NEW;O.N=END
cast=O.cast;cast.update(prince=('prince','#2467d6','#c2241f'),heir=('heir','#f7b718','#b3201c'),alch=('alch','#4a3a68','#e9dcc0'))
DAY=dict(light='dawn');PR=[.02,Y,-.56]
# ---- the three tests
shot(428,[-.52,1.54,3.35,-.10,1.17,-.5],[-.44,1.50,3.15,-.06,1.18,-.5],fov=(48,48),focus=[0,1.3,-.55],ap=1.1,**DAY)(
 A('guard',[-.74,Y,-.62],key(428,mood='stern',look=.6,h0=[-150,-60],h1=[150,-60]),key(446,5,look=.8,mood='doubt'),seed=5,crop=True),
 A('prince',PR,key(428,mood='wary',look=.2,h0=[-160,-60],h1=[150,-110],prop=.2,lit=0),key(434,7,h1=[196,-236],prop=.16,look=.7,head=.05),key(450,6,h1=[180,-262],prop=-.05,mood='doubt'),seed=6,prop='clean',front=[0,1]))
shot(467,[.12,1.18,1.18,.30,.90,.06],[.24,1.12,.70,.300,1.035,.07],[518,546],fov=(40,34),focus=[.30,.92,.04],focus2=[.30,1.03,.06],ap=1.4,stick=1,**DAY,
 pick=dict(keys=[[467,.34,1.12,.06,.010],[476,.33,1.10,.05,.010],[488,.32,.845,.04,.010],[498,.27,.845,.05,.010],[508,.35,.845,.02,.010],[518,.30,.845,.04,.010],[532,.30,1.01,.06,.012],[554,.30,1.02,.07,.012]],food=[]))()
shot(554,[-.30,1.52,3.18,.04,1.19,-.5],[-.26,1.50,3.06,.05,1.20,-.5],fov=(48,48),focus=[0,1.3,-.55],ap=1.1,stick=1,**DAY)(
 A('guard',[-.74,Y,-.62],key(554,mood='doubt',look=.8,h0=[-150,-60],h1=[150,-60]),seed=5,crop=True),
 A('prince',PR,key(554,mood='wary',look=.75,h0=[-160,-60],h1=[186,-250],prop=.04,lit=1,head=.05),key(566,4,mood='doubt',look=.3,head=-.04),key(576,5,look=-.5,h1=[190,-190],prop=.4),seed=6,prop='clean',front=[0,1]))
CUP=dict(front=[0,1],prop='cup')
shot(588,[.06,1.58,5.55,.0,1.12,.9],[.02,1.50,5.05,.0,1.14,.9],[588,645],focus=[0,1.2,.9],stick=1,**DAY)(
 A('taster',[.0,Y,.80],key(588,mood='wary',look=.2,h0=[-150,-60],h1=[170,-130],prop=0),key(606,5,look=.6,mood='doubt'),key(618,7,mood='oh',look=0,h1=[104,-268],prop=-.72,e=[.24,-.6],head=-.05),key(630,8,h1=[92,-300],prop=-1.15,head=-.14,mood='soft'),seed=4,**CUP),
 A('prince',[-.64,Y,.84],key(588,mood='stern',look=.6,h0=[-150,-60],h1=[150,-90]),key(616,7,h1=[214,-230],look=.8),key(630,9,tilt=.09,head=.10,mood='wary'),seed=6),
 A('guard2',[.66,Y,.88],key(588,mood='stern',look=-.6,h0=[-150,-60],h1=[150,-60]),key(630,9,tilt=-.09,head=-.10,mood='wary',look=-.8),seed=8))
shot(652,[-.05,1.46,4.85,-.02,1.17,.9],[-.03,1.45,4.74,-.02,1.18,.9],fov=(46,46),focus=[0,1.3,.85],stick=1,**DAY)(
 A('taster',[.0,Y,.80],key(652,mood='kind',look=0,h0=[-150,-60],h1=[110,-200],prop=-.2,e=[.24,-.6]),key(657,6,mood='happy',h1=[236,-236],prop=.10,up=10,head=.06),key(665,4,up=0),key(671,4,up=8),key(676,4,up=0),seed=4,**CUP),
 A('prince',[-.66,Y,.72],key(652,mood='oh',look=.8,h0=[-150,-60],h1=[150,-60],tilt=.05),key(662,5,mood='doubt',tilt=0,head=-.08),seed=6,crop=True),
 A('guard2',[.72,Y,.72],key(652,mood='oh',look=-.8,h0=[-150,-60],h1=[150,-60]),key(664,5,mood='doubt',head=.08),seed=8,crop=True))
# ---- a better question
shot(679,[1.55,1.34,6.5,-.02,1.02,1.2],[1.05,1.30,6.0,.0,1.04,1.2],fov=(44,44),focus=[0,1.0,1.4],stick=1,**DAY)(
 A('taster',[.40,0,1.55],key(679,mood='plain',look=-.6,h0=[-150,-60],h1=[150,-60]),key(712,5,mood='wary',look=-.8),seed=4),
 A('prince',[-.80,0,1.60],key(679,mood='wary',look=.6,h0=[-150,-60],h1=[150,-60]),key(712,7,h1=[196,-150],mood='soft',look=.8,head=.05),to=[-.40,0,1.60],travel=[681,711],gait=8,seed=6))
shot(751,[-.30,1.46,5.95,-.02,1.14,1.5],[-.20,1.44,5.72,-.01,1.15,1.5],fov=(44,44),focus=[-.3,1.25,1.6],ap=1.4,stick=1,**DAY)(
 A('prince',[-.40,0,1.60],key(751,mood='soft',look=.7,h0=[-150,-60],h1=[196,-150]),key(772,6,h0=[-196,-170],h1=[206,-190],head=-.05),key(794,6,look=.9,h1=[190,-120],head=.08,mood='doubt'),seed=6),
 A('taster',[.40,0,1.45],key(751,mood='plain',look=-.8,h0=[-150,-60],h1=[150,-60]),key(778,5,look=.1,up=6,mood='doubt'),key(796,6,look=.6,up=0,mood='wary',head=.05),seed=4))
shot(812,[-.62,1.50,3.15,-.34,1.18,-.5],[.52,1.12,.95,.602,.80,.24],[832,866],fov=(48,38),focus=[-.45,1.3,-.5],focus2=[.60,.80,.26],ap=1.2,stick=1,**DAY)(
 A('taster',T0,key(812,mood='doubt',look=.5,h0=[-150,-60],h1=[150,-60]),key(818,7,mood='wary',look=.9,down=1,h1=[330,-196],e=[.24,-.06],tilt=.05,head=.06),seed=4,front=[0,1],crop=True))
BOXV=([.52,1.12,.86,.602,.80,.24],[.55,1.05,.70,.602,.80,.25])
GONE=[1354,99999,1362,99999,1370,1378,99999,99999,99999]
shot(882,*BOXV,fov=(36,36),focus=[.60,.80,.27],ap=1.2,stick=1,box=[892,0,908,1],**DAY)()
# ---- every night, for years
FL=([.12,1.50,3.15,.38,1.15,-.5],[.14,1.49,3.08,.38,1.155,-.5])
for i,(a,b) in enumerate(((942,961),(961,980),(980,999))):
    shot(a,*FL,fov=(48,48),focus=[.44,1.25,-.6],ap=1.1,box=1,swing=.02*i)(
     A('emperor',E0,key(a,mood='soft',look=.1,h0=[-160,-90],h1=[150,-150]),key(a+2,5,mood='oh',h1=[60,-318],e=[.3,-.5],look=0),key(a+10,3,mood='happy',h1=[170,-120],head=.04*(-1)**i),seed=3+i,prop='pill',front=[0,1],open=[-.55+.55*i,0]))
shot(999,[-.20,1.60,3.9,.02,1.16,-.4],[-.18,1.58,3.75,.04,1.17,-.4],fov=(46,46),focus=[0,1.3,-.5],box=[1010,1,1016,0])(
 A('taster',T0,key(999,mood='kind',look=.8,h0=[-150,-60],h1=[150,-90]),key(1003,6,h1=[330,-190],e=[.24,-.06],tilt=.06),key(1012,3,mood='oh',h1=[200,-250],tilt=-.04),key(1020,5,mood='doubt',look=.5),seed=4,front=[0,1]),
 A('emperor',E0,key(999,mood='wary',look=-.7,h0=[-160,-90],h1=[150,-120]),key(1009,3,mood='stern',h0=[-60,-150],h1=[150,-140],e=[.4,-.3],tilt=-.05),key(1020,6,look=-.9,head=-.05),seed=3,front=[1,1]))
shot(1030,[.10,1.52,5.9,.02,1.08,1.2],[.06,1.46,5.45,.02,1.10,1.2],focus=[0,1.2,1.4],aura=[.18,.55,1.0])(
 A('alch',[-.46,0,1.60],key(1030,mood='kind',look=.6,h0=[30,-60],h1=[176,-60],e=[.4,-.5],lit=0),key(1040,7,h0=[110,-96],h1=[256,-96],lit=1,tilt=.10,head=.12),key(1066,6,tilt=.04,mood='happy',head=0),seed=7,prop='box',front=[1,1]),
 A('emperor',[.50,0,1.56],key(1030,mood='wary',look=-.7,h0=[-160,-90],h1=[168,-92]),key(1044,4,mood='oh',look=-.8,up=8),key(1054,6,mood='happy',up=0,h0=[-226,-250],h1=[226,-270],head=-.05),key(1066,5,up=12),key(1072,5,up=0),seed=3,open=[.2,0]))
# ---- the pill
shot(1083,[-.05,1.50,3.2,.10,1.18,-.5],[.0,1.47,3.05,.12,1.18,-.5],fov=(48,48),focus=[.05,1.3,-.55],ap=1.1,box=1,**DAY)(
 A('prince',[.10,Y,-.56],key(1083,mood='wary',look=.2,down=1,h0=[-44,-236],h1=[104,-236],e=[.45,-.45]),key(1094,5,mood='stern',h0=[-14,-250],h1=[74,-250],tilt=.04,head=.06),seed=6,prop='pill',front=[1,1]),
 A('taster',[-.62,Y,-.62],key(1083,mood='doubt',look=.7,h0=[-150,-60],h1=[150,-60]),key(1096,5,mood='oh',head=.06),seed=4,crop=True))
PX,PZ=.53,.462
shot(1105,[PX-.055,.945,.735,PX-.004,.772,PZ],[PX+.012,.905,.70,PX+.026,.770,PZ+.004],[1132,1186],fov=(28,26),focus=[PX,.772,PZ],focus2=[PX+.02,.772,PZ],ap=.9,box=1,pill=[PX,PZ,1113],shake=[1113,.0016],**DAY,
 pick=dict(keys=[[1105,PX+.004,.84,PZ+.002,.0],[1110,PX+.002,.815,PZ+.002,.0],[1113,PX+.001,.788,PZ+.002,.0],[1117,PX+.004,.80,PZ+.002,.0],[1128,PX+.05,1.02,PZ,.0],[1189,PX+.06,1.2,PZ,.0]],food=[]),
 drop=[[1132,PX-.004,PZ-.002,.002,0],[1142,PX-.002,PZ+.001,.0125,0],[1158,PX+.006,PZ+.006,.0145,0],[1188,PX+.036,PZ+.008,.0150,0]])()
CX=lambda f:.600+.272*(lambda t:t*t*(3-2*t))(max(0,min(1,(f-1189)/73)))   # the lens and the drop share one path
TR=[[1185,.592,.470,.0150,0]]+[[f,round(CX(f)-.003,4),.468,.0150,g] for f,g in ((1196,0),(1204,0),(1212,.0002),(1219,.0170),(1225,.0185),(1231,.0150),(1238,.0002),(1246,0),(1254,0))]+[[1264,.870,.470,.0155,0]]
shot(1189,[.545,.842,.735,.600,.772,.462],[.90,.832,.690,.872,.774,.462],[1189,1262],fov=(34,29),focus=[.60,.775,.47],focus2=[.872,.775,.47],ap=.7,box=1,drop=TR,trail=1,grains=1,**DAY)()
# ---- nobody did it
shot(1264,[.10,1.52,3.55,.04,1.17,-.5],[.08,1.49,3.35,.04,1.18,-.5],fov=(48,48),focus=[0,1.3,-.55],ap=1.1,box=1,**DAY)(
 A('prince',[.20,Y,-.56],key(1264,mood='shock',look=.1,down=1,h0=[-220,-250],h1=[220,-250],up=12),key(1274,6,up=0,mood='oh',h0=[-170,-120],h1=[170,-120]),seed=6),
 A('taster',[-.52,Y,-.56],key(1264,mood='oh',look=.6,down=1,h0=[-150,-60],h1=[150,-60]),key(1275,6,mood='doubt',look=.3),seed=4))
shot(1284,[.0,1.60,5.75,.0,1.10,.9],[.0,1.54,5.4,.0,1.12,.9],focus=[0,1.2,.95],box=1,**DAY)(
 A('taster',[.0,Y,.78],key(1284,mood='wary',look=.3,h0=[-150,-60],h1=[150,-60]),key(1300,6,mood='smug',look=0,h0=[-230,-236],h1=[236,-236],up=14),key(1312,6,up=0,h0=[-160,-70],h1=[160,-70]),seed=4),
 A('guard',[-.64,Y,.90],key(1284,mood='stern',look=.7,h0=[-150,-60],h1=[150,-100],prop=0),key(1296,7,mood='oh',look=.9),key(1308,7,mood='doubt',head=.10,look=.2,down=1),seed=5,prop='halberd'),
 A('guard2',[.66,Y,.90],key(1284,mood='stern',look=-.7,h0=[-150,-100],h1=[150,-60],prop=0),key(1300,7,mood='doubt',look=-.9),key(1310,7,head=-.10,look=-.2,down=1),seed=8,prop='halberdL'))
shot(1321,*FL,fov=(48,48),focus=[.44,1.25,-.6],ap=1.1,box=1)(
 A('emperor',E0,key(1321,mood='happy',look=.1,h0=[-160,-90],h1=[176,-196]),key(1331,6,mood='oh',h1=[60,-318],e=[.3,-.5]),key(1341,3,mood='smug',h1=[170,-120],head=.05),seed=3,prop='pill',front=[0,1],open=[.55,0]))
G=[]
for i,(t,k) in enumerate(((1354,0),(1362,2),(1370,4),(1378,5))):
    x,z=[(-.048,-.030),(.016,-.030),(-.048,0),(-.016,0)][i];X=.60+x*.987+z*-.159*-1*-1;Z=.24+z*.987+x*.159
    G+=[[t-4,X,.90,Z],[t,X,.826,Z],[t+3.5,X+.02,.93,Z-.03]]
shot(1350,*BOXV,fov=(36,36),focus=[.60,.80,.27],ap=1.0,box=1,gone=GONE,grab=dict(keys=G,take=1354))()
# ---- justice, a crown, and dinner
shot(1383,[-.10,1.52,3.4,-.12,1.17,-.5],[-.12,1.50,3.25,-.14,1.17,-.5],fov=(48,48),focus=[-.1,1.3,-.55],ap=1.1,box=1,**DAY)(
 A('prince',[.26,Y,-.56],key(1383,mood='stern',look=-.6,h0=[-150,-90],h1=[160,-60]),key(1386,5,h0=[-300,-270],h1=[160,-60],e=[.08,-.24],tilt=-.06,head=-.04),seed=6,front=[1,0]),
 A('alch',[-.56,Y,-.60],key(1383,mood='oh',look=.6,h0=[-150,-60],h1=[150,-60]),key(1389,3,mood='shock',look=.7,up=10,h0=[-200,-260],h1=[196,-250],tilt=-.05),key(1397,5,up=0),seed=7))
shot(1405,[.10,1.60,6.2,.02,1.04,1.2],[.06,1.52,6.75,.02,1.06,1.6],focus=[0,1.0,1.6],focus2=[0,1.0,2.6],box=1,**DAY)(
 A('alch',[.0,0,1.55],key(1405,mood='shock',look=-.3,h0=[-200,-260],h1=[200,-260]),key(1418,5,look=.4),key(1428,5,look=-.4,h0=[-220,-300],h1=[214,-240]),to=[.0,0,2.75],travel=[1406,1436],gait=6,seed=7),
 A('guard',[-.58,0,1.60],key(1405,mood='stern',look=.3,h0=[-150,-60],h1=[196,-170]),to=[-.56,0,2.80],travel=[1405,1436],gait=6,seed=5),
 A('guard2',[.60,0,1.60],key(1405,mood='stern',look=-.3,h0=[-196,-170],h1=[150,-60]),to=[.56,0,2.80],travel=[1407,1436],gait=6,seed=8))
HE=[.44,.07,-.60]
shot(1437,[.02,1.72,4.35,.30,1.26,-.5],[.10,1.58,3.75,.34,1.20,-.5],[1437,1470],fov=(46,46),focus=[.44,1.3,-.6],coronet=[1439,1458],shake=[1458,.010])(
 A('heir',HE,key(1437,mood='wary',look=0,lean=1,h0=[-160,-90],h1=[168,-92]),key(1444,6,mood='soft',up=6),key(1457,1,lean=0),key(1458,3,up=-6),key(1463,6,up=0,mood='smug'),seed=6),
 A('taster',[-.46,Y,-.62],key(1437,mood='plain',look=.7,h0=[-150,-60],h1=[150,-60]),key(1460,6,tilt=.12,head=.22,mood='kind'),seed=4))
# The opening once more, with the son in his father's chair
d=1477
shot(1477,*FEAST,focus=[0,1.3,-.5])(
 A('heir',HE,key(d,mood='smug',look=-.55,h0=[-160,-90],h1=[168,-92],e=[.3,-.3]),seed=6),
 A('taster',T0,key(d,mood='plain',look=.35,down=1,tilt=.05,head=.06,h0=[-160,-60],lit=1,**DIP),seed=4,prop='sticks',front=[0,1]))
shot(1505,[-.26,1.80,4.25,.04,1.17,-.3],[-.24,1.77,4.05,.03,1.175,-.3],focus=[0,1.3,-.5])(
 A('heir',HE,key(1505,mood='smug',look=-.55,h0=[-160,-90],h1=[168,-92],e=[.3,-.3]),seed=6),
 A('taster',T0,key(1505,2,mood='plain',look=.3,down=1,h0=[-160,-60],**DIP),key(1508,6,look=.05,down=0,tilt=0,head=-.03,mood='oh',**BITE),key(1518,2,lit=0,mood='chew',head=.02),key(1519,5,look=.2,h1=[186,-150],prop=.16),seed=4,prop='sticks',front=[0,1]))
b=json.loads(json.dumps(shots[1]));k0=b['start'];w=1531
sh=lambda f:round(w+(f-35)*29/31,1)
pk=b['state']['pick'];shot(1531,b['camera'][0],b['camera'][1],[1531,1558],fov=(42,42),focus=[-.2,.9,.2],focus2=[.6,.85,.2],ap=.8,pick=dict(keys=[[sh(k[0]),*k[1:]] for k in pk['keys']],food=[[sh(x),sh(y),z] for x,y,z in pk['food']]))()
shot(1560,[-.85,1.52,3.10,-.44,1.17,-.5],[-.80,1.50,3.0,-.42,1.18,-.5],fov=(48,48),focus=[-.5,1.3,-.5],ap=1.1)(
 A('heir',HE,key(1560,mood='smug',look=-.7,h0=[-160,-90],h1=[168,-92],e=[.3,-.3]),key(1584,5,look=.3,down=1),key(1590,8,h1=[120,-150]),seed=6,crop=True),
 A('taster',T0,key(1560,mood='chew',look=.1,lit=0,h0=[-160,-60],**UP),key(1565,4,mood='plain',head=-.08,h1=[246,-262],prop=.62,h0=[-250,-270],e=[.40,-.40],up=22,tilt=-.03),key(1576,5,up=0,h0=[-214,-190],h1=[204,-190],prop=.22,tilt=.02,head=.05,mood='smug',look=.2),key(1586,5,h0=[-160,-60],h1=[176,-150],prop=.10),key(1592,4,look=.85,head=.03,mood='wary'),key(1598,3,mood='oh',down=1),seed=4,prop='sticks',front=[0,1]))
shot(1605,[.10,1.48,3.2,.40,1.13,-.5],[.24,1.42,3.02,.42,1.12,-.45],[1605,1658],fov=(48,48),focus=[.44,1.25,-.6],focus2=[.5,1.1,-.3],ap=1.1,box=[1634,0,1648,1])(
 A('heir',HE,key(1605,mood='smug',look=.2,down=1,h0=[-160,-90],h1=[150,-90]),key(1622,8,h1=[104,-130],tilt=.04),key(1648,5,mood='kind',h1=[140,-150]),seed=6,front=[0,1]),
 A('taster',T0,key(1605,mood='oh',look=.9,h0=[-150,-60],h1=[150,-60]),seed=4,crop=True))
X,Z=.60-.016*.987*-1*-1-0,.24+.0
gx,gz=.60+.016*.987,.24-.030*.987+.016*.159
shot(1660,*BOXV,fov=(36,34),focus=[.60,.80,.27],ap=1.0,box=1,gone=[99999,99999,1689]+[99999]*6,grab=dict(keys=[[1660,gx+.06,1.02,gz-.06],[1674,gx+.05,1.0,gz-.05],[1688,gx,.826,gz],[1693,gx,.826,gz],[1716,gx+.04,1.05,gz-.08]],take=1689))()
shot(1722,[-.24,1.62,4.1,.0,1.17,-.4],[-.02,1.50,3.35,.05,1.19,-.4],[1722,1786],fov=(46,46),focus=[.2,1.3,-.55],box=1,dark=1793)(
 A('heir',HE,key(1722,mood='smug',look=0,h0=[-160,-90],h1=[180,-210]),key(1738,7,mood='happy',h1=[186,-252],head=.05),key(1762,9,mood='oh',h1=[66,-312],e=[.3,-.5],head=-.02),seed=6,prop='pill',front=[0,1]),
 A('taster',T0,key(1722,mood='shock',look=.8,h0=[-190,-230],h1=[170,-130]),key(1744,5,look=0,mood='oh',h0=[-150,-60],h1=[150,-60]),key(1764,6,look=.8),key(1776,4,look=0,mood='doubt'),seed=4))
doc=dict(version=2,title="The Emperor's Taster",environment='palace',frames=END,cast={k:dict(style=a,coat=b,accent=c) for k,(a,b,c) in cast.items()},shots=shots)
json.dump(doc,open(H+'scene.json','w'),indent=1);json.dump(O.CUTS,open(H+'cuts.json','w'))
