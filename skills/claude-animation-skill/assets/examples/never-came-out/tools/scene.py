"""Shot data for The Train That Never Came Out. Writes scene.json and cuts.json. Hands are offsets from the hip in drawing units."""
import json,os
HERE=os.path.dirname(os.path.abspath(__file__))+'/../'
N=2269
CUTS=[0,31,92,128,184,251,320,339,362,406,479,539,595,631,690,749,820,899,949,1038,1124,1190,1272,1348,1392,1438,1490,1540,1598,1674,1756]
cast=dict(detective=('tec','#1f9d78','#c43f56'),master=('master','#2c4a9c','#d8443a'),near=('guard','#ee7a2e','#fff3da'),far=('guard2','#8a5fd0','#fff3da'))
def key(at,d=8,**k):return dict(at=at,d=d,**k)
def A(id,p,to=None,travel=None,gait=10,k=.95,keys=None,seed=1,prop='none',**o):
    s=START[0];return {'id':id,'role':cast[id][0],'from':p,'to':to or p,'travel':travel or [s,s+1],'gait':gait,'k':k,'keys':keys or [key(s)],'seed':seed,'prop':prop,
      **dict(hold=prop!='none',back=False,front=[0,0],open=[0,0],crop=False),**o}
START=[0];shots=[]
def shot(start,cam,cam2=None,move=None,fov=(46,46),focus=None,focus2=None,ap=2.0,caption=1610,set='mouth',**state):
    light='day' if set in ('mouth','vale') else 'dark'
    def fill(staging):
        end=CUTS[CUTS.index(start)+1]
        shots.append(dict(start=start,set=set,light=light,actors=[a['id'] for a in staging],staging=staging,camera=[list(cam),list(cam2 or cam)],move=move or [start,end-1],fov=list(fov),aperture=ap,
          focus=[list(focus or [0,1,0]),list(focus2 or focus or [0,1,0])],caption=caption,state=state))
    START[0]=start;return fill
SWEAR=dict(h0=[34,-196],e=[.52,-.26])

# 0 The gold train rolls past, engine first, then the gold
shot(0,[3.35,1.55,.35,.10,1.30,6.6],[3.15,1.95,.75,.25,1.05,6.2],fov=(50,46),focus=[0,1.2,5.5],focus2=[0,1.2,5.4],ap=1.0,out=True,soot=0,sun=[5.0,5.0,-1.2],train=[0,5.6,30,-1.9])([])
# 31 Two wagons of gold roll past the guard and into the dark
shot(31,[1.62,1.42,4.55,.55,1.02,-2.0],[1.55,1.34,4.00,.66,1.06,-2.0],focus=[0,1,0],focus2=[1,1,-1.2],ap=1.4,soot=0,train=[31,-4.2,84,-13.4])([
 A('near',[1.50,0,-1.10],seed=6,prop='flag',keys=[key(31,mood='stern',look=-.5,h0=[-150,-60],h1=[150,-210],e=[.24,-.34],prop=.1),key(38,6,h1=[176,-330],prop=-.25),key(50,6,h1=[186,-300],prop=.35),key(62,6,h1=[176,-330],prop=-.15,look=-.8),key(73,6,h1=[186,-300],prop=.25),key(86,6,h1=[160,-240],prop=.05)])])
# 92 The other end. Nothing but a wisp of smoke
shot(92,[-.72,1.40,5.05,.12,1.18,-2.0],[-.42,1.34,4.25,.16,1.16,-2.0],focus=[.7,1,-.2],ap=1.4,far=True,soot=0,wisp=True)([
 A('far',[.86,0,-.25],seed=8,prop='greenlamp',keys=[key(92,mood='wary',look=-.4,h0=[-150,-60],h1=[150,-90],e=[.24,-.3]),key(100,7,tilt=-.10,look=-.9,head=-.06,h1=[176,-190]),key(113,7,tilt=.0,mood='oh',look=0,head=.05,h0=[-226,-170],h1=[196,-160],e=[.26,-.3],up=8),key(121,5,up=0)])])
# 128 This guard swears it went in
shot(128,[.62,1.36,4.15,.44,1.34,-2.0],[.52,1.33,3.75,.44,1.34,-2.0],fov=(49,49),focus=[.8,1,0],ap=2.4,soot=1)([
 A('near',[.76,0,-.15],seed=6,prop='flag',front=[1,0],keys=[key(128,mood='stern',look=0,h0=[-140,-70],h1=[170,-150],e=[.3,-.34],prop=.12),key(146,6,**SWEAR,up=5,head=.04),key(158,5,h0=[-262,-292],e=[.10,-.3],look=-.9,tilt=-.05,up=8),key(166,5,h0=[-276,-268],up=0),key(174,6,look=-.1,head=.05)])])
# 184 And this one swears nothing came out
shot(184,[-.62,1.36,4.15,-.44,1.34,-2.0],[-.52,1.33,3.75,-.44,1.34,-2.0],fov=(49,49),focus=[-.8,1,0],ap=2.4,far=True,soot=0)([
 A('far',[-.76,0,-.15],seed=8,prop='greenlamp',front=[1,0],keys=[key(184,mood='stern',look=0,h0=[-140,-70],h1=[160,-80],e=[.3,-.3]),key(202,6,**SWEAR,up=5,head=-.04),key(216,5,look=-.8,head=-.07,up=0),key(222,5,look=.8,head=.07),key(228,5,look=-.7,head=-.06,mood='doubt'),key(234,7,look=.1,head=.03,h0=[-226,-176],h1=[210,-168],e=[.26,-.28],up=8),key(243,6,up=0)])])
# 251 The search
shot(251,[.05,1.22,3.35,.0,1.22,-3.0],[-.05,1.30,4.15,.0,1.20,-3.0],set='bore',fov=(48,48),focus=[0,1,-1.5],ap=1.2)([
 A('master',[.0,.06,-4.3],[.0,.06,-1.9],[251,319],gait=11,seed=3,k=.95,prop='lantern',keys=[key(251,mood='oh',look=.4,h0=[-150,-60],h1=[164,-150],e=[.24,-.3]),key(278,7,look=-.6),key(300,7,look=.5)]),
 A('near',[.98,0,-3.2],[.92,0,-.75],[251,319],gait=10,seed=6,prop='lantern',keys=[key(251,mood='wary',look=.5,h0=[-150,-60],h1=[168,-160],e=[.24,-.3]),key(272,6,look=-.5,h1=[184,-220]),key(296,7,look=.6,h1=[168,-150])]),
 A('far',[-.98,0,-3.4],[-.92,0,-.95],[251,319],gait=11,seed=8,prop='greenlamp',keys=[key(251,mood='wary',look=-.5,h0=[-150,-60],h1=[150,-140],e=[.24,-.3]),key(284,6,look=.6),key(304,7,look=-.6)])])
# 320 No train
shot(320,[.16,.62,3.00,.0,.60,-6.0],[.02,.36,1.25,.0,.66,-6.0],set='bore',fov=(52,52),focus=[0,.3,-1],ap=1.2,lantern=[.92,0,-.35])([])
# 339 No driver
shot(339,[-1.05,1.42,4.00,.62,1.04,-3.0],[-.85,1.38,3.80,.54,1.05,-3.0],set='bore',focus=[0,1,0],ap=2.0)([
 A('far',[-.52,0,-.1],seed=8,prop='greenlamp',keys=[key(339,mood='doubt',look=.8,h0=[-130,-60],h1=[126,-120],e=[.24,-.3]),key(348,5,look=.9,h0=[-206,-170],up=8,head=.05),key(356,5,up=0)]),
 A('near',[.52,0,-.1],seed=6,prop='lantern',keys=[key(339,mood='stern',look=-.8,h0=[-120,-60],h1=[150,-120],e=[.24,-.3]),key(344,5,look=-.9,mood='doubt',head=-.07),key(350,5,up=8,h0=[-170,-190],h1=[190,-170]),key(357,5,up=0)])])
# 362 Not one gold coin
shot(362,[1.45,.80,3.60,-.86,1.02,-3.0],[1.35,.96,3.40,-.80,1.08,-3.0],set='bore',focus=[0,1,0],ap=2.2)([
 A('master',[.05,.03,-.1],seed=3,prop='lantern',keys=[key(362,mood='oh',look=.7,down=1,tilt=.10,head=.10,up=-46,h0=[-170,-60],h1=[196,6],e=[.24,-.22]),key(370,6,look=.2,h1=[172,16]),key(378,7,look=-.8,tilt=-.06,head=-.06,h0=[-214,20]),key(388,7,tilt=0,head=0,up=4,down=0,look=0,h0=[-226,-190],h1=[190,-130],e=[.26,-.3],mood='oh'),key(397,5,up=0,head=.07)])])
# 406 The mountain swallowed it
shot(406,[.62,.66,4.90,.16,1.95,-3.0],[.40,.56,5.60,.10,2.45,-3.0],fov=(50,54),focus=[.3,1,1.2],ap=.8,soot=1)([
 A('master',[.62,0,1.15],seed=3,keys=[key(406,mood='oh',look=.1,h0=[-150,-90],h1=[150,-90],e=[.3,-.3]),key(424,7,look=-.6,head=-.06,h0=[-236,-230],h1=[236,-230],e=[.2,-.2]),key(442,6,mood='shock',look=0,h0=[-236,-392],h1=[240,-392],e=[.16,-.16],up=14,head=.0),key(450,5,up=4,h0=[-262,-330],h1=[266,-330]),key(457,5,h0=[-226,-392],h1=[230,-392],up=12),key(466,6,up=0,h0=[-250,-300],h1=[254,-300],mood='oh')])])
# 479 A detective walks in alone
shot(479,[.40,.90,-10.4,.0,1.42,2.0],[.30,.96,-9.3,.0,1.36,2.0],fov=(48,48),focus=[0,1,1],ap=1.0,out=True,soot=1,sun=[-4.6,5.2,1.5])([
 A('detective',[.0,.06,.6],[.0,.06,-3.3],[479,538],gait=9,seed=9,k=1.0,prop='kit',keys=[key(479,mood='plain',look=.1,h0=[-164,-70],h1=[172,-120],e=[.26,-.30]),key(512,8,look=-.4),key(526,7,look=.4)])])
# 539 A lantern and a bottle of water
shot(539,[-1.20,1.22,2.95,.80,1.05,-3.0],[-1.10,1.26,3.95,.55,1.05,-3.0],set='bore',focus=[0,1,-1],focus2=[0,1,.2],ap=2.4)([
 A('detective',[.02,.06,-1.05],[.02,.06,.12],[539,582],gait=9,seed=9,k=1.0,prop='kit',front=[1,0],keys=[key(539,mood='plain',look=.7,h0=[-164,-60],h1=[180,-210],e=[.26,-.30]),key(556,7,look=-.6,down=0,h0=[-176,-214],e=[.34,-.3],h1=[172,-120],mood='smug'),key(574,8,h0=[-168,-120],look=.2,mood='plain'),key(586,6,look=-.5,head=-.05)])])
# 595 First, she looks up
shot(595,[.85,1.12,3.75,-.55,1.14,-3.0],[.80,.92,3.75,-.55,2.42,-3.0],move=[612,630],set='bore',focus=[0,1,.1],ap=1.6)([
 A('detective',[.02,.06,.05],seed=9,k=1.0,prop='kit',front=[1,0],keys=[key(595,mood='plain',look=.3,h0=[-164,-90],h1=[172,-130],e=[.30,-.30]),key(603,7,mood='doubt',look=.1,down=-1.6,head=-.09,tilt=-.03),key(612,8,h1=[190,-400],e=[.30,.24],mood='oh',down=-1.8,head=-.12,look=.25)])])
# 631 It only opened today
shot(631,[.0,1.40,4.95,.0,1.40,-2.0],[.0,1.36,4.45,.0,1.40,-2.0],fov=(49,49),focus=[0,1,-.5],ap=1.4,soot=0,ribbon=655)([
 A('near',[-.84,0,-.42],seed=6,keys=[key(631,mood='happy',look=.5,h0=[-60,-190],h1=[60,-190],e=[.42,-.42],osc=[0,0,0]),*[key(637+6*i,3,h0=[(-22 if i%2 else -78),-200],h1=[(22 if i%2 else 78),-200]) for i in range(8)]],front=[1,1]),
 A('far',[.84,0,-.42],seed=8,keys=[key(631,mood='happy',look=-.5,h0=[-60,-190],h1=[60,-190],e=[.42,-.42]),*[key(640+6*i,3,h0=[(-22 if i%2 else -78),-200],h1=[(22 if i%2 else 78),-200]) for i in range(8)]],front=[1,1]),
 A('master',[-.28,.04,-.44],seed=3,k=.97,prop='scissors',front=[0,1],keys=[key(631,mood='happy',look=.4,h0=[-190,-90],h1=[170,-150],e=[.24,-.28],prop=1),key(642,7,h1=[136,-128],prop=1),key(652,3,prop=0,tilt=.04),key(660,6,h1=[214,-330],h0=[-220,-330],e=[.14,-.14],prop=.6,up=12,tilt=0),key(670,5,up=0),key(678,5,up=8),key(684,5,up=0)])])
# 690 The first train ever to use it
shot(690,[1.52,1.30,3.30,-.10,1.62,-3.2],[1.50,1.20,3.55,.02,1.70,-3.2],set='bore',fov=(54,54),focus=[0,1.3,-5],focus2=[0,1.3,1],ap=1.0,soot=0,train=[690,-10.5,748,2.2])([])

# ---- the approved opening, carried over to the final voice
_m=json.load(open(HERE+'voice/map.json'))
def M(f):
    if f<=0:return f
    for (a,b),(c,d) in zip(_m,_m[1:]):
        if a<=f<=c:return round(b+(d-b)*(f-a)/max(1,c-a))
    return round(_m[-1][1]+f-_m[-1][0])
for s_ in shots:
    s_['start']=M(s_['start']);s_['move']=[M(s_['move'][0]),M(s_['move'][1])]
    for a in s_['staging']:
        a['travel']=[M(a['travel'][0]),max(M(a['travel'][0])+1,M(a['travel'][1]))]
        for k in a['keys']:k['at']=M(k['at'])
    q=s_['state']
    if 'ribbon' in q:q['ribbon']=M(q['ribbon'])
    if 'train' in q:t=q['train'];q['train']=[M(t[0]),t[1],M(t[2]),t[3]]
NEW=[737,790,826,868,918,951,998,1033,1074,1116,1192,1228,1257,1292,1331,1373,1428,1481,1511,1541,1617,1654,1723,2000,2026,2053,2101,2153,2191,2223,2269]
CUTS=[s_['start'] for s_ in shots]+NEW
for s_,e in zip(shots,CUTS[1:]):s_['move'][1]=min(s_['move'][1],e-1)
B=dict(set='bore',edge=-2.4)
F=dict(set='fork',caption=1610)
DRY=dict(F,lantern=[-.10,0,-1.0])
WET=dict(DRY,wet=[0,1,.70,1],puddle=[.20,.36,0,1,.50])
def tec(p,to=None,travel=None,**o):return A('detective',p,to,travel,**dict(dict(seed=9,k=1.0),**o))

# 737 The roof is black with smoke
shot(737,[.0,1.05,4.70,.0,3.35,2.10],[.0,1.10,2.60,.0,3.35,-.10],fov=(56,56),focus=[0,3,2],focus2=[0,3,0],ap=.8,torch=True,**B)([])
# 790 She follows it with her lantern
shot(790,[.95,1.00,3.40,-.42,1.62,-3.0],[.80,1.00,2.60,-.36,1.66,-3.6],fov=(50,50),focus=[0,1,-.4],ap=1.0,**B)([
 tec([.02,.06,-.35],[.02,.06,-1.25],[790,825],gait=9,prop='kit',front=[1,0],keys=[key(790,mood='doubt',look=.2,down=-1.6,head=-.10,tilt=-.02,h0=[-164,-90],h1=[190,-400],e=[.30,.24]),key(812,7,mood='oh',look=.1,down=-1.8,head=-.13)])])
# 826 And then it is clean
shot(826,[.0,1.10,1.55,.0,3.35,-1.10],[.0,1.10,-1.60,.0,3.35,-4.30],move=[826,862],fov=(56,56),focus=[0,3,-1],focus2=[0,3,-4],ap=.8,torch=True,**B)([])
# 868 So the train got this far
shot(868,[-1.55,1.62,4.40,.12,1.22,-1.9],[-1.30,1.55,3.90,.22,1.22,-1.9],fov=(54,54),focus=[0,1,.4],ap=1.0,**F)([
 tec([-.86,.06,1.10],[-.62,.03,.45],[868,900],gait=9,prop='kit',front=[1,0],keys=[key(868,mood='plain',look=.2,h0=[-164,-80],h1=[172,-150],e=[.30,-.30]),key(886,7,look=-.8,head=-.05),key(902,7,look=.8,head=.06,mood='doubt')])])
# 918 Gravel
shot(918,[1.45,.80,3.90,.06,.62,-1.2],[1.30,.68,3.55,.08,.58,-1.2],fov=(48,48),focus=[.2,.4,.2],ap=1.8,**F)([
 tec([.12,0,.10],prop='kit',front=[1,0],keys=[key(918,mood='doubt',look=.5,down=1.4,tilt=.08,head=.12,up=-40,h0=[-168,-60],h1=[206,-20],e=[.28,-.24]),key(934,7,look=-.5,tilt=-.02,head=.05),key(944,6,look=.4)])])
# 951 And a solid brick wall
shot(951,[-.52,1.40,3.60,.72,1.25,-1.6],[-.24,1.36,3.05,.86,1.25,-1.6],focus=[.9,1.2,-1],ap=1.4,**F)([
 tec([.44,0,-.62],back=True,prop='kit',keys=[key(951,h0=[-160,-70],h1=[176,-190],e=[.28,-.30],tilt=.02),key(966,7,h1=[186,-330],head=-.05,tilt=.0),key(981,6,head=.05)])])
# 998 She opens her bottle
shot(998,[.72,1.30,4.15,.02,1.05,-1.6],[.60,1.30,3.85,.04,1.05,-1.6],focus=[0,1,.2],ap=2.2,**DRY)([
 tec([-.12,0,.12],prop='pour',front=[1,1],keys=[key(998,mood='plain',look=.3,down=1,h1=[86,-150],h0=[78,-290],e=[.44,-.40],prop=.06),key(1016,3,h0=[78,-300]),key(1020,4,h0=[-120,-330],e=[.30,-.40],mood='smug',head=-.05,up=5),key(1027,5,up=0,h0=[-160,-200])])])
# 1033 And pours it on the ground
shot(1033,[.86,1.16,4.05,.08,.86,-1.6],[.78,1.06,3.80,.10,.80,-1.6],focus=[0,1,.2],ap=2.0,puddle=[.20,.36,1052,1130,.50],**DRY)([
 tec([-.12,0,.12],prop='pour',front=[0,1],keys=[key(1033,mood='smug',look=.4,down=1,h0=[-160,-90],h1=[96,-170],e=[.30,-.36],prop=.06),key(1036,9,prop=2.05,h1=[74,-190],tilt=.05,head=.08),key(1043,7,lean=1),key(1060,6,mood='doubt')])])
# 1074 The water should make a puddle
shot(1074,[.86,.62,1.72,.16,.10,.10],[.74,.54,1.52,.18,.08,.10],fov=(46,46),focus=[.2,.1,.36],ap=2.0,puddle=[.20,.36,1052,1130,.50],**DRY)([
 tec([-.12,0,.12],prop='pour',front=[0,1],crop=True,keys=[key(1074,mood='doubt',look=.4,down=1,h0=[-160,-90],h1=[74,-190],e=[.30,-.36],prop=2.05,lean=1,tilt=.05)])])
# 1116 Instead it runs off in two straight lines
shot(1116,[-.42,1.95,2.55,.66,.0,-.42],[-.20,1.70,2.05,.92,.12,-.90],fov=(52,52),focus=[.4,0,.0],focus2=[1,0,-.8],ap=1.4,wet=[1118,1186,.70,1],puddle=[.20,.36,1052,1130,.50],**DRY)([])
# 1192 Right under the wall
shot(1192,[-.52,1.00,1.62,1.28,.16,-1.55],[-.30,.78,1.18,1.30,.18,-1.55],fov=(54,54),focus=[1.2,.1,-1.3],ap=1.8,**WET)([])
# 1228 She strikes a match
shot(1228,[-.26,1.34,3.55,.74,1.10,-1.6],[-.20,1.32,3.30,.78,1.10,-1.6],focus=[.6,1,-.7],ap=2.0,**WET)([
 tec([.60,0,-.72],prop='match',keys=[key(1228,mood='stern',look=.6,down=1,h0=[-140,-80],h1=[150,-130],e=[.22,-.30],lit=0,lean=0),key(1235,5,h1=[176,-90],tilt=.05),key(1240,4,h1=[214,-250],tilt=.0),key(1242,3,lit=1.25),key(1247,6,lit=1,mood='plain',down=0)])])
# 1257 And holds it up to the bricks
shot(1257,[-.24,1.36,3.75,.78,1.20,-1.6],[-.10,1.35,3.35,.84,1.18,-1.6],focus=[.6,1,-.7],ap=2.0,**WET)([
 tec([.60,0,-.72],prop='match',keys=[key(1257,mood='plain',look=.6,h0=[-130,-30],h1=[214,-250],e=[.20,-.30],lean=0),key(1262,9,h1=[248,-274],tilt=.03,head=.05,mood='doubt'),key(1282,6,look=.8)])])
# 1292 The flame leans in
shot(1292,[.84,1.18,1.00,1.17,1.13,-.72],[.88,1.18,.82,1.17,1.14,-.72],fov=(34,34),focus=[1,1.1,-.7],ap=3.0,**WET)([
 tec([.60,0,-.72],prop='match',crop=True,keys=[key(1292,mood='doubt',look=.8,h0=[-130,-30],h1=[248,-274],e=[.20,-.30],lean=0,tilt=.03,head=.05),key(1302,12,lean=.95)])])
# 1331 But bricks don't breathe
shot(1331,[-.20,1.36,3.45,.80,1.20,-1.6],[-.04,1.34,3.10,.84,1.20,-1.6],focus=[.6,1,-.7],ap=2.0,**WET)([
 tec([.60,0,-.72],prop='match',keys=[key(1331,mood='doubt',look=.8,h0=[-130,-30],h1=[248,-274],e=[.20,-.30],lean=.95,tilt=.03,head=.05),key(1347,6,mood='oh',look=.6,head=-.05,tilt=-.02),key(1360,6,look=.9,head=.03)])])
# 1373 One finger
TOUCH=[330,-300]
shot(1373,[-.55,1.38,2.75,.86,1.16,-1.8],[-.38,1.36,2.35,.92,1.12,-1.8],focus=[.9,1,-1.6],ap=2.0,**WET)([
 tec([.60,0,-1.81],keys=[key(1373,mood='doubt',look=.8,h0=[-140,-40],h1=[150,-150],e=[.22,-.30],tilt=-.04,head=-.04),key(1396,14,h1=[250,-300],e=[.22,-.14],tilt=.0),key(1414,10,h1=TOUCH,e=[.22,-.06],tilt=.03,head=.05)])])
# 1428 The whole wall ripples
RIP=[-.25,-.32,1426]
shot(1428,[-.62,1.42,3.55,.98,1.22,-1.6],[-.72,1.44,3.95,.96,1.24,-1.6],focus=[1,1,-1.5],ap=1.0,cloth=dict(ripple=RIP),**WET)([
 tec([.60,0,-1.81],keys=[key(1428,mood='oh',look=.9,h0=[-140,-40],h1=TOUCH,e=[.22,-.06],tilt=.03,head=.05),key(1436,5,mood='shock',h1=[250,-290],h0=[-240,-250],e=[.2,-.2],tilt=-.09,head=-.06,up=10),key(1446,6,up=0)])])
# 1481 It's not a wall
shot(1481,[.10,1.36,3.10,.72,1.14,-1.6],[.16,1.35,2.85,.74,1.14,-1.6],focus=[.7,1,-.9],ap=2.0,cloth=dict(ripple=RIP),**WET)([
 tec([.62,0,-1.30],[.60,0,-1.02],[1481,1492],gait=11,keys=[key(1481,mood='shock',look=.7,h0=[-236,-230],h1=[240,-230],e=[.2,-.2],tilt=-.05),key(1496,6,mood='doubt',look=.8,h0=[-150,-60],h1=[156,-120],e=[.24,-.3],tilt=.02,head=.05)])])
# 1511 It's a painting
shot(1511,[.10,.62,.62,.62,.46,-1.75],[.16,.60,.36,.64,.48,-1.75],fov=(46,44),focus=[.6,.5,-1.6],ap=2.2,cloth=dict(ripple=[-.25,-.32,1486],lift=[1508,1521]),**WET)([])
# 1541 Behind it, two big lights switch on
shot(1541,[-1.48,1.34,2.92,1.30,1.17,-1.55],[-1.24,1.30,2.52,1.30,1.17,-1.55],focus=[.8,1,-1],ap=1.0,cloth=dict(lift=[1538,1540],lamps=[1589,1597]),bare=.45,**WET)([
 tec([.76,0,-.69],keys=[key(1541,mood='doubt',look=.8,h0=[-150,-50],h1=[156,-70],e=[.24,-.3],tilt=.02),key(1564,7,look=.95,head=-.06,tilt=.05),key(1591,4,mood='shock',look=.6,h0=[-250,-270],h1=[254,-270],e=[.2,-.2],up=16,tilt=-.05),key(1599,5,up=0)])])
LIT=dict(lamps=[1589,1597])
# 1617 She looks down
shot(1617,[-1.32,1.30,2.66,1.26,1.12,-1.50],[-1.24,1.28,2.52,1.26,1.08,-1.50],focus=[.7,1,-.6],ap=2.0,cloth=LIT,bare=.78,**WET)([
 tec([.76,0,-.69],keys=[key(1617,mood='shock',look=.4,h0=[-244,-240],h1=[248,-240],e=[.2,-.2],tilt=-.03),key(1628,7,mood='oh',look=.1,down=1.9,head=.13,tilt=.03,h0=[-176,-120],h1=[180,-120],e=[.26,-.28])])])
# 1654 And sees what she's standing on
shot(1654,[-1.24,1.34,2.52,1.10,.98,-1.25],[-1.16,1.86,2.40,.80,.50,-.78],move=[1656,1696],fov=(48,48),focus=[.7,.1,-.6],ap=1.2,cloth=LIT,bare=1,steam=1668,**WET)([
 tec([.76,0,-.69],keys=[key(1654,mood='oh',look=0,down=1.9,h0=[-176,-90],h1=[180,-90],e=[.26,-.28]),key(1684,6,f0=[-.02,14,0])])])
# 1723 The whistle blows
shot(1723,[-1.36,1.42,2.92,1.18,.90,-1.40],[-1.30,1.10,2.84,1.24,1.00,-1.48],focus=[.8,1,-.6],ap=.8,fov=(50,48),cloth=dict(lamps=[1589,1597],push=[1742,1796]),bare=1,steam=1668,dark=1793,**WET)([
 tec([.76,0,-.69],[.50,0,-.28],[1762,1796],gait=6,keys=[key(1723,mood='oh',look=.2,down=1.5,h0=[-150,-60],h1=[156,-60],e=[.24,-.3]),key(1736,4,mood='shock',look=.7,down=0,up=14,h0=[-256,-280],h1=[260,-280],e=[.2,-.2]),key(1744,5,up=0),key(1760,6,look=0,mood='shock',h0=[-150,-190],h1=[156,-190],e=[.3,-.3])])])

# ---- second opening, played first. Film frame = scene frame - 2000. The old shots 0 and 32 are no longer shown.
import subprocess
PORTAL=float(subprocess.check_output(['node','tools/portal.mjs']))
# 0 The armoured train, engine first
shot(2000,[3.45,1.60,.10,.15,1.42,6.6],[3.30,1.95,.35,.20,1.38,6.4],fov=(52,50),focus=[0,1.2,5.5],focus2=[0,1.2,5.4],ap=.9,out=True,soot=0,sun=[5.0,5.0,-1.2],train=[2000,6.4,2026,-.4],cutin=[2000,269,89],warp=json.load(open(HERE+'voice/warp.json')))([])
# 26 Inside a coach: the gold
shot(2026,[.05,1.62,2.35,.0,.92,-2.9],[.0,1.46,1.35,.0,.86,-2.9],set='car',fov=(56,56),focus=[0,.8,-.8],ap=1.0)([])
# 53 The whole train winds into the mountain
shot(2053,[1.35,6.10,17.6,-.10,1.35,-1.0],[.95,5.70,16.6,-.10,1.40,-1.6],set='vale',fov=(46,46),focus=[0,0,0],ap=.5,caption=1640,front=[2053,PORTAL-5.5,2101,PORTAL+5.5])([])
# 101 Coach after coach rolls past the guard
shot(2101,[2.10,1.46,5.15,.42,1.34,-2.0],[1.98,1.40,4.75,.50,1.34,-2.0],focus=[0,1,0],focus2=[1,1,-1.2],ap=1.2,soot=0,train=[2101,-10.0,2153,-18.8])([
 A('near',[1.50,0,-1.05],seed=6,prop='flag',keys=[key(2101,mood='stern',look=-.5,h0=[-150,-60],h1=[150,-210],e=[.24,-.34],prop=.1),key(2108,6,h1=[176,-330],prop=-.25),key(2120,6,h1=[186,-300],prop=.35),key(2132,6,h1=[176,-330],prop=-.15,look=-.8),key(2144,6,h1=[186,-300],prop=.25)])])
# 153 Steel plate, bars and vault doors, right in front of the lens
shot(2153,[3.05,.95,2.10,-.05,1.32,5.20],[2.95,1.10,2.30,-.05,1.34,5.10],fov=(56,56),focus=[.9,1.3,4.5],ap=1.2,out=True,soot=0,sun=[5.0,5.0,-1.2],train=[2153,-24.0,2191,-32.0])([])
# 191 The dark sweeps through the coach. Only the lantern and the gold are left
shot(2191,[-.05,1.50,1.70,.0,.80,-3.4],[.0,1.34,.75,.0,.78,-3.4],set='car',fov=(56,54),focus=[0,.8,-1],ap=1.0,hush=[2194,2212])([])
# 223 The last coach is gone
shot(2223,[1.10,1.44,4.85,.42,1.34,-2.0],[.96,1.38,4.40,.50,1.34,-2.0],focus=[0,1,-1],focus2=[1,1,-1.2],ap=1.2,soot=0,train=[2223,-56.6,2269,-70.0])([
 A('near',[1.42,0,-1.00],seed=6,prop='flag',keys=[key(2223,mood='stern',look=-.6,h0=[-150,-60],h1=[176,-330],e=[.24,-.34],prop=-.2),key(2234,7,h1=[180,-280],prop=.1,look=-.9),key(2246,8,h1=[160,-170],prop=.15),key(2258,7,look=-.3,head=.04)])])
json.dump(dict(version=2,title='The Train That Never Came Out',environment='railway',frames=N,cast={k:dict(style=a,coat=b,accent=c) for k,(a,b,c) in cast.items()},shots=shots),open('scene.json','w'),indent=1)
json.dump(CUTS[:-1],open('cuts.json','w'))
