"""The approved opening of The Emperor's Taster, in the frames of the draft voice. scene.py moves it to the final voice.
Hands are offsets from the hip in drawing units."""
import json,os
HERE=os.path.dirname(os.path.abspath(__file__))+'/../'
N=424;Y=.166
CUTS=[0,27,53,97,149,194,240,305,378]
LATER=[424,492,555,590,652,690,754,828,878,937,985,1064,1087,1142,1276,1331,1402,1460,1510,1583,1640]  # planned, see beats.md
cast=dict(taster=('taster','#12977f','#fffaf0'),emperor=('emperor','#f7b718','#b3201c'),guard=('guard','#5f6f95','#e2482a'),guard2=('guard2','#5f6f95','#2fae96'))
def key(at,d=8,**k):return dict(at=at,d=d,**k)
START=[0];shots=[]
def A(id,p,*keys,to=None,travel=None,gait=8,seed=4,k=1.0,prop='none',**o):
    s=START[0];return {'id':id,'role':cast[id][0],'from':p,'to':to or p,'travel':travel or [s,s+1],'gait':gait,'k':k,'keys':list(keys),'seed':seed,'prop':prop,**dict(hold=prop!='none',back=False,front=[0,0],open=[0,0],crop=False),**o}
def shot(start,cam,cam2=None,move=None,fov=(44,44),focus=None,focus2=None,ap=1.2,caption=1610,set='hall',light='night',**state):
    def fill(*staging):
        end=(CUTS+[N])[CUTS.index(start)+1]
        shots.append(dict(start=start,set=set,light=light,actors=[a['id'] for a in staging],staging=list(staging),camera=[list(cam),list(cam2 or cam)],move=move or [start,end-1],fov=list(fov),aperture=ap,
          focus=[list(focus or cam[3:]),list(focus2 or focus or (cam2 or cam)[3:])],caption=caption,state=state))
    START[0]=start;return fill
T0,E0=[-.52,Y,-.50],[.44,.05,-.60]
DIP=dict(h1=[150,-292],prop=2.45,e=[.24,-.55]);BITE=dict(h1=[150,-158],prop=-.72,e=[.24,-.62]);UP=dict(h1=[178,-196],prop=.12,e=[.24,-.5])
FEAST=([-.30,1.86,4.55,.06,1.16,-.3],[-.26,1.80,4.25,.04,1.17,-.3])
# 0 The taster takes one bite
shot(0,*FEAST,focus=[0,1.3,-.5])(
 A('emperor',E0,key(0,mood='stern',look=-.55,h0=[-160,-90],h1=[168,-92],e=[.3,-.3]),seed=3),
 A('taster',T0,key(0,mood='plain',look=.35,down=1,tilt=.05,head=.06,h0=[-160,-60],**DIP),key(5,6,look=.05,down=0,tilt=0,head=-.03,mood='oh',**BITE),key(14,2,lit=0,mood='chew',head=.02),key(15,5,look=.2,h1=[186,-150],prop=.16),prop='sticks',front=[0,1]))
# 27 of every dish. The tips visit duck, fish and buns, and pass over the gold box
shot(27,[-.36,1.30,1.45,-.24,.83,.12],[.36,1.22,1.38,.50,.82,.12],[27,52],fov=(42,42),focus=[-.2,.9,.2],focus2=[.6,.85,.2],ap=.8,
 pick=dict(keys=[[27,-.24,1.06,.20,.012],[30,-.22,.955,.18,.010],[32,-.20,.955,.18,.0],[36,-.02,1.10,.34,.012],[39,.06,.875,.42,.010],[40.5,.06,.875,.42,.0],[44,.40,1.10,.16,.012],[47,.70,.945,.05,.014],[48.5,.70,.945,.05,.006],[53,.62,1.17,.24,.006]],food=[[31,36,'duck'],[40,44.5,'fish'],[48,60,'bun']]))()
# 53 and he's perfectly fine
shot(53,[-.85,1.52,3.10,-.44,1.17,-.5],[-.80,1.50,3.0,-.42,1.18,-.5],fov=(48,48),focus=[-.5,1.3,-.5],ap=1.1)(
 A('emperor',E0,key(53,mood='stern',look=-.7,h0=[-160,-90],h1=[168,-92],e=[.3,-.3]),key(84,5,look=-.2,head=.04),seed=3,crop=True),
 A('taster',T0,key(53,mood='chew',look=.1,lit=0,h0=[-160,-60],**UP),key(62,4,mood='plain',head=-.08,h1=[246,-262],prop=.62,h0=[-250,-270],e=[.40,-.40],up=22,tilt=-.03),key(74,5,up=0,h0=[-214,-190],h1=[204,-190],prop=.22,tilt=.02,head=.05,mood='smug',look=.3),key(84,6,h0=[-160,-60],h1=[176,-170],prop=.10,head=0),prop='sticks',front=[0,1]))
# 97 Then the emperor eats the same dinner
shot(97,[.10,1.50,3.15,.40,1.13,-.5],[.20,1.46,2.98,.42,1.15,-.5],fov=(48,48),focus=[.44,1.25,-.6],ap=1.1)(
 A('taster',T0,key(97,mood='smug',look=.7,h0=[-150,-50],h1=[150,-60]),seed=4,crop=True),
 A('emperor',E0,key(97,mood='plain',look=-.35,down=1,tilt=-.03,h0=[-160,-90],h1=[128,-286],prop=-2.6,e=[.3,-.55]),key(104,6,look=0,down=0,tilt=0,mood='oh',h1=[154,-160],prop=-.72,e=[.3,-.62]),key(113,2,lit=0,mood='chew'),key(115,5,h1=[186,-170],prop=.10,look=.1),key(134,3,mood='smug',head=.04),key(141,2,mood='shock',look=0,head=0,up=14,h1=[230,-250],h0=[-230,-240]),key(145,3,up=4,tilt=-.05),seed=3,prop='sticks',front=[0,1]))
# 149 and drops dead. His crown stays for dinner
shot(149,[-.20,1.84,4.55,.10,1.14,-.3],[-.20,1.82,4.35,.02,1.10,-.3],[170,193],focus=[0,1.3,-.5],crown=[152,167],shake=[162,.05],swing=.07)(
 A('taster',T0,key(149,mood='smug',look=.6,h0=[-150,-50],h1=[150,-60]),key(153,3,mood='oh',look=.85),key(164,3,mood='shock',look=.75,up=10,h0=[-210,-150],h1=[205,-150]),key(170,4,up=0),key(178,4,look=-.15,down=1,mood='oh',h0=[-170,-80],h1=[170,-80]),seed=4),
 A('emperor',E0,key(149,1,mood='shock',lean=0,lit=0,prop=.10,h0=[-230,-240],h1=[230,-250],up=4),key(151,2,lean=1,mood='dead',tilt=-.10,head=-.16),key(154,7,tilt=1.12,head=1.30,h0=[-150,-330],h1=[215,-300]),to=[.62,-.95,-.60],travel=[153,166],seed=3,prop='sticks',front=[0,1],crop=True))
# 194 So the guards grab the taster
shot(194,[.06,1.62,5.7,.0,1.10,.9],[.04,1.52,5.25,.0,1.12,.9],[196,232],focus=[0,1.2,.95],crown=[167,167],shake=[206,.045])(
 A('taster',[.01,Y,.72],key(194,mood='oh',look=0,h0=[-150,-60],h1=[150,-180],e=[.24,-.4]),key(202,2,mood='shock',look=-.5,up=12,h0=[-190,-300]),key(207,3,up=0,look=.5,h0=[-205,-330],h1=[190,-250]),key(218,4,look=-.4),key(228,4,look=.3,mood='doubt',h1=[150,-190]),seed=4,prop='leg',front=[0,1]),
 A('guard',[-.80,Y,.92],key(194,mood='stern',look=.5,h0=[-150,-60],h1=[150,-170],prop=-.05,e=[.24,-.3]),key(199,7,h1=[168,-40],prop=1.0,lean=1,tilt=.05),key(214,8,tilt=0,look=.6),to=[-.61,Y,.92],travel=[195,205],gait=5,seed=5,prop='halberd',front=[0,1]),
 A('guard2',[.82,Y,.96],key(194,mood='stern',look=-.5,h0=[-150,-170],h1=[150,-60],prop=.05,e=[.3,-.24]),key(200,7,h0=[-168,-40],prop=-1.0,lean=1,tilt=-.05),key(215,8,tilt=0,look=-.6),to=[.63,Y,.96],travel=[196,206],gait=5,seed=8,prop='halberdL',front=[1,0]))
# 240 Maybe it was a slow poison. So they lock him up
shot(240,[.34,1.50,5.6,.0,1.12,.6],[.16,1.36,4.75,-.04,1.12,.4],[244,300],set='cell',fov=(46,46),focus=[0,1.1,.5],focus2=[-.05,1.1,1.0],ap=.9,bars=1,door=[280,293],shake=[293,.05])(
 A('taster',[.20,0,1.15],key(240,mood='shock',look=-.3,tilt=-.10,h0=[-210,-270],h1=[210,-250]),key(256,5,tilt=0,mood='wary',look=-.4,h0=[-150,-50],h1=[150,-50]),key(266,5,look=.1,mood='plain'),key(283,3,mood='oh',look=0),key(293,2,mood='shock',up=14),key(297,3,up=0),to=[-.16,0,.35],travel=[240,254],gait=5,seed=4))
# 305 overnight. In the morning, he asks for breakfast
shot(305,[-.30,1.30,3.75,.02,1.16,-.8],[-.28,1.24,3.45,-.04,1.12,-.8],[305,360],set='cell',fov=(48,48),focus=[-.4,1,-.55],dawn=[311,340])(
 A('taster',[-.42,0,-.55],key(305,mood='sleep',head=.16,tilt=.03,h0=[-42,-70],h1=[66,-70],e=[.5,-.5]),key(320,10,head=.24),key(340,4,mood='oh',head=-.04,tilt=0,up=8),key(346,4,mood='plain',up=0,look=.1),key(353,6,h0=[-38,-120],h1=[62,-120],e=[.5,-.5]),key(361,5,mood='kind',h0=[-34,-190],h1=[70,-190],up=8,head=.05),key(368,4,up=0),seed=4,prop='bowl',front=[1,1]))
# 378 So it wasn't the food
shot(378,[.02,1.44,6.25,.0,1.08,1.4],[.0,1.40,6.0,.0,1.10,1.4],set='cell',light='dawn',fov=(45,45),focus=[0,1.2,2.0],ap=.8,bars=1)(
 A('taster',[.0,0,1.05],key(378,mood='happy',h0=[-34,-190],h1=[70,-190],e=[.5,-.5]),key(392,4,up=8),key(397,4,up=0),key(404,5,mood='plain',look=.3),seed=4,prop='bowl',front=[1,1]),
 A('guard',[-.60,0,2.05],key(378,mood='doubt',look=.7,h0=[-150,-60],h1=[150,-100],prop=0),key(392,5,look=.9,mood='oh'),key(404,5,mood='doubt',look=.5,head=.10,down=1),seed=5,prop='halberd'),
 A('guard2',[.60,0,2.05],key(378,mood='wary',look=-.7,h0=[-150,-100],h1=[150,-60],prop=0),key(396,5,look=-.9,mood='doubt'),key(408,5,head=-.10,mood='stern',look=-.6,down=1),seed=8,prop='halberdL'))
doc=dict(version=2,title="The Emperor's Taster",environment='palace',frames=N,cast={k:dict(style=a,coat=b,accent=c) for k,(a,b,c) in cast.items()},shots=shots)

