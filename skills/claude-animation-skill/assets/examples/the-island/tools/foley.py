"""Original synthesised effects: radial engine, wind, surf, gulls, chart taps, scarf, palm leaves and pencil."""
import wave,json,sys,numpy as np
from scipy.signal import butter,lfilter
DUCK=float(sys.argv[1]) if len(sys.argv)>1 else .45
sr=48000;N=1800*1600;out=np.zeros(N);t=np.arange(N)/sr
END=1800
def noise(n,lo,hi,seed):
    b,a=butter(2,[lo/(sr/2),hi/(sr/2)],'band');return lfilter(b,a,np.random.default_rng(seed).standard_normal(n))
_m=json.load(open('voice/map.json'));OPEN=True
def M(f):  # cues of the approved opening move with the final voice
    if f<=0:return f
    for (a,b),(c,d) in zip(_m,_m[1:]):
        if a<=f<=c:return b+(d-b)*(f-a)/max(1,c-a)
    return _m[-1][1]+f-_m[-1][0]
def add(f,x,g):
    if OPEN:f=M(f)
    i=int(f*1600)
    if 0<=i<N:j=min(N,i+len(x));out[i:j]+=g*x[:j-i]
def k_(d):n=int(d*sr);return n,np.arange(n)/sr
def env(keys):
    """Level over the film from (frame, level) pairs, softened so a cut never clicks"""
    f,g=zip(*keys);e=np.interp(np.arange(N)/1600,f,g);n=960;return np.convolve(e,np.ones(n)/n,'same')
def step(*L):  # shot levels: (start, level at start, level at end)
    q=[]
    for i,(a,g0,g1) in enumerate(L):
        b=L[i+1][0] if i+1<len(L) else END;q+=[(a,g0),(b-.6,g1)]
    return env(q+[(END,0)])
def whoosh(f,g,seed,d=.35,lo=350,hi=2400):
    n,k=k_(d);add(f,noise(n,lo,hi,seed)*np.sin(np.pi*(k/d)**.7)**2,g)
def flap(f,g,seed):  # cloth snapping in the wind
    n,k=k_(.075);add(f,noise(n,160,1700,seed)*np.exp(-k*48)*np.minimum(1,k*900)*2.2,g)
def tap(f,g,seed):
    n,k=k_(.09);add(f,noise(n,300,2600,seed)*np.exp(-k*90)*1.6+np.sin(2*np.pi*190*k)*np.exp(-k*60)*.8,g)
def rub(f,g,seed,d,lo=1800,hi=6500,rate=0):
    n,k=k_(d);x=noise(n,lo,hi,seed)*np.sin(np.pi*np.clip(k/d,0,1))**.4
    if rate:x*=.5+.5*np.abs(np.sin(np.pi*rate*k))
    add(f,x,g)
def gull(f,g,seed,m=3):
    r=np.random.default_rng(seed)
    for i in range(m):
        d=.30-.04*i;n,k=k_(d);p=r.uniform(1050,1250)*(1+.35*np.sin(np.pi*k/d)-.25*k/d);ph=2*np.pi*np.cumsum(p)/sr;add(f+i*10.5,(np.sin(ph)+.5*np.sin(2*ph)+.25*np.sin(3*ph))*np.sin(np.pi*k/d)**1.2,g*(1-.2*i))
def rustle(f,g,seed,d=.8):
    n,k=k_(d);r=np.random.default_rng(seed);gr=np.convolve((r.random(n)>.9985)*r.random(n)*30,np.exp(-np.arange(1400)/320),'same')[:n];add(f,noise(n,1500,7000,seed)*(.35+.65*np.clip(gr,0,1.4))*np.exp(-k*3.2)*np.minimum(1,k*60),g)
# Engine: nine cylinders firing at about 150 a second, with the propeller's slower beat on top
rev=env([(M(a),b) for a,b in [(0,1.0),(138,1.0),(150,1.10),(192,1.22),(226,1.06),(250,1.0),(277,1.10),(296,1.16),(300,.98),(340,1.0),(389,.94),(480,1.0),(552,1.0)]]+[(635,1.0),(746,1.0),(786,1.02),(836,1.08),(854,1.0),(893,.96),(894,.92),(912,.72),(930,.60),(952,.55),(953,.52),(966,.30),(976,.08),(1432,.35),(1438,.9),(1452,1.12),(1473,1.2),(1474,1.0),(1500,1.05),(1554,.98),(1580,1.06),(1593,.95),(1800,.95)]);ph=2*np.pi*np.cumsum(74*rev)/sr
body=sum(a*np.sin(m*ph+c) for m,a,c in ((.5,.5,0),(1,1,.4),(1.5,.45,1.1),(2,.7,2),(3,.35,.7),(4,.22,1.9),(6,.12,.3)));body=np.tanh(body*1.1)*(.78+.22*np.sin(ph/2.02));body+=noise(N,120,900,5)*.55*(.6+.4*np.sin(ph/2.02))
near=step(*[(M(a),b,c) for a,b,c in ((0,.060,.055),(45,.018,.020),(84,.030,.030),(110,.052,.050),(139,.075,.026),(192,.008,.010),(207,.012,.016),(226,.050,.034),(248,.008,.010),(277,.030,.085),(305,.058,.054),(340,.034,.010),(390,.046,.044),(430,.028,.028),(480,.018,.020),(520,.050,.045))],(573,0,0),(635,.034,.040),(680,.052,.050),(716,.030,.030),(747,.006,.008),(786,.012,.026),(814,.040,.066),(854,.050,.046),(894,.022,.052),(953,.060,.004),(980,0,0),(1433,.040,.030),(1474,.040,.085),(1501,.075,.040),(1555,.030,.060),(1580,.060,.020),(1594,0,0))
out+=body*near
# Air past the cockpit, and over open sea
wind=step(*[(M(a),b,c) for a,b,c in ((0,.040,.040),(45,.020,.020),(84,.010,.010),(110,.036,.036),(139,.030,.018),(192,.006,.006),(207,.010,.010),(226,.010,.010),(248,.006,.006),(277,.014,.030),(305,.055,.060),(340,.022,.018),(390,.034,.034),(430,.010,.010),(480,.022,.022),(520,.036,.036))],(573,.008,.008),(635,.030,.030),(680,.036,.036),(716,.010,.010),(747,.006,.006),(786,.014,.022),(814,.026,.026),(854,.034,.034),(894,.012,.010),(953,.006,.004),(980,.004,.004),(1124,.006,.010),(1213,.012,.012),(1260,.008,.008),(1433,.010,.020),(1474,.034,.040),(1501,.040,.040),(1555,.012,.012),(1594,.006,.006),(1705,.012,.012))
out+=noise(N,240,1500,2)*wind*(1+.35*np.sin(2*np.pi*.31*t)+.2*np.sin(2*np.pi*.83*t+1))
surf=step(*[(M(a),b,c) for a,b,c in ((0,0,0),(192,.050,.050),(207,.022,.022),(226,.030,.030),(248,.060,.056),(277,.012,.010),(305,0,0),(340,.010,.010),(390,0,0),(480,.004,.004),(520,0,0))],(573,.018,.018),(635,.004,.004),(680,0,0),(747,.046,.046),(768,.020,.020),(786,.010,.006),(814,.004,.004),(854,0,0),(894,.020,.026),(953,.026,.026),(980,.022,.022),(1041,.018,.018),(1075,.040,.040),(1124,.034,.050),(1166,.060,.060),(1213,.040,.034),(1260,.050,.050),(1299,.022,.022),(1339,.030,.036),(1385,.018,.018),(1433,.034,.020),(1474,0,0),(1555,.036,.036),(1594,.026,.030),(1656,.016,.016))
out+=(noise(N,180,1400,3)*(.55+.45*np.sin(2*np.pi*.42*t+.6))+noise(N,900,4200,4)*.5*np.clip(np.sin(2*np.pi*.42*t),0,1)**2)*surf
for f,g,s,m in ((196,.030,60,2),(214,.034,61,3),(262,.028,62,2),(372,.022,63,2),(500,.016,64,2)):gull(f,g,s,m)
# Eleven taps along the chart, in time with the drawn hand
for i in range(11):tap(82+19*(i+.02)/11+.6,.085-.002*i,100+i) if 82+19*i/11>=83.5 else None
rub(84,.020,120,.25,900,4200)
# The scarf: streaming, snatched, tumbling, caught
for f in np.arange(1,44,3.3):flap(f,.030,200+int(f))
for f in np.arange(111,138,3.3):flap(f,.032,230+int(f))
for f in np.arange(305.5,312,2.0):flap(f,.070,260+int(f))
whoosh(312.5,.17,280,.42,300,3200);flap(313.2,.20,281);flap(314.6,.14,282)
for f in (319,323.5,328.5,334):whoosh(f,.035,290+int(f),.22)
for i,f in enumerate(np.arange(341,356,2.6)):flap(f,.045+.006*i,300+i)
flap(356.8,.17,320);rustle(357,.17,321,.9)
for f in np.arange(361,389,3.6):flap(f,.050,330+int(f))
# Leaves round the lens, and the crown as the propeller wash hits it
rustle(227,.055,340,.7);rustle(208,.045,341,.7);rustle(287,.10,342,1.0)
# Pencil: up, a long loop, two digits
whoosh(396,.028,350,.25);tap(434.5,.03,351);rub(437,.085,352,.50,1900,7600,9);rub(457,.075,353,.10,1900,7600);rub(460.5,.080,354,.17,1900,7600,8);tap(467,.05,355)
rub(521,.030,360,.22,900,4500)
OPEN=False
def ring(f,g,p,d=.5,k0=9):
    n,k=k_(d);add(f,(np.sin(2*np.pi*p*k)+.5*np.sin(2*np.pi*p*2.76*k)+.25*np.sin(2*np.pi*p*5.4*k))*np.exp(-k*k0)*np.minimum(1,k*900),g)
def clank(f,g,seed,p=520):
    n,k=k_(.22);add(f,noise(n,500,5200,seed)*np.exp(-k*46)*1.5+(np.sin(2*np.pi*p*k)+.6*np.sin(2*np.pi*p*2.31*k)+.35*np.sin(2*np.pi*p*3.9*k))*np.exp(-k*24)*.55,g)
def drip(f,g,p=1500):
    n,k=k_(.10);add(f,np.sin(2*np.pi*(p*k+3800*k*k))*np.exp(-k*42)*np.minimum(1,k*700),g)
def cricket(f,g,seed):
    r=np.random.default_rng(seed);p=r.uniform(3900,4700)
    for i in range(4):
        n,k=k_(.028);add(f+i*1.25,np.sin(2*np.pi*p*k)*np.sin(np.pi*k/.028)**2,g)
def splash(f,g,seed,d=.9):
    n,k=k_(d);add(f,noise(n,300,5200,seed)*np.minimum(1,k*26)*np.exp(-k*4.2)*1.6+noise(n,60,300,seed+1)*np.exp(-k*8)*1.4,g)
def horn(f,g,d=1.5,p=98):
    n,k=k_(d);e=np.minimum(1,k*7)*np.clip((d-k)*3.2,0,1);x=sum(a*np.sin(2*np.pi*p*m*k+c) for m,a,c in ((1,1,0),(2,.7,.5),(3,.45,1),(4,.28,2),(5,.18,.3),(7,.1,1)));add(f,np.tanh(x*.8)*e,g)
# 573 the pier: gulls, creaking planks, one hat
for f,g,q,m in ((576,.024,500,3),(624,.018,501,2)):gull(f,g,q,m)
rub(586,.040,510,.30,900,4200);whoosh(596,.030,511,.35);tap(606,.10,512);rub(606,.055,513,.22,1200,5200)
# 716 the hand on empty water
for i,f in enumerate((719,726.5,734,741.5)):tap(f,.075,520+i)
gull(752,.026,530,2);rustle(770,.040,531,.6);rustle(790,.045,532,.8)
for f in np.arange(800,853,3.6):flap(f,.030+.0009*(f-800),540+int(f))
whoosh(826,.060,560,.9,200,1500)
# 894 touch-down, 953 the engine dies, single strokes of the propeller
splash(916,.24,570,1.1);splash(921,.12,572,1.0)
rub(918,.090,574,1.2,500,4000)
for i,f in enumerate((966,968.6,971.6,975.2)):whoosh(f,.055-.010*i,580+i,.14,120,900);tap(f,.050-.009*i,590+i)
for i,f in enumerate((979,983,988)):ring(f,.012-.003*i,2100+90*i,.25,16)
# night insects, until something moves
for i,f in enumerate(np.arange(981,1026,3.1)):cricket(f,.016 if i%2 else .011,600+i%5)
# 1027 the crown trembles
for i,f in enumerate(np.arange(1028,1074,5.0)):rustle(f,.05+.010*min(6,i),620+i,.55)
n,k=k_(2.6);add(1030,noise(n,28,95,640)*np.sin(np.pi*np.clip(k/2.6,0,1))**.7*2.6,.16)
for f in (1040,1052,1061):tap(f,.045,641+f)
# 1078 the chain, link by link, with water running off
for i,f in enumerate(np.arange(1078.5,1121,2.15)):clank(f,.060+.030*((i%3)==0),660+i,470+40*(i%4))
for i in range(26):drip(1080+i*1.65+(i%3)*.5,.022,1200+110*(i%6))
clank(1121.5,.17,690,300)
# the ship's own engine: felt first, then heard
L=env([(0,0),(1060,0),(1090,.030),(1124,.060),(1166,.105),(1190,.125),(1213,.085),(1259,.055),(1260,.050),(1339,.055),(1432,.050),(1434,0),(1593,0),(1594,.030),(1655,.060),(1656,.018),(1704,.012),(1720,0),(1800,0)])
th=2*np.pi*38*t;b0=np.sin(th)+.6*np.sin(2*th+.7)+.35*np.sin(3*th+1.9)+.2*np.sin(4*th);out+=np.tanh(b0)*(.62+.38*np.sign(np.sin(2*np.pi*3.4*t))*np.abs(np.sin(2*np.pi*3.4*t))**.5)*L+noise(N,30,120,700)*L*1.1
splash(1127,.10,702,1.6);splash(1168,.12,704,1.8);rub(1172,.060,706,2.2,250,2600)
for f in (1178,1192,1204):splash(f,.050,708+f,.5)
# 1260 paint, 1299 branches, 1339 the gun turns, 1396 everyone stands still
for i,f in enumerate(np.arange(1262,1282,8.5)):rub(f,.060,720+i,.26,700,3600);rub(f+4.2,.045,730+i,.22,700,3000)
ring(1284,.014,900,.2,20);rustle(1304,.075,740,.6);rustle(1320,.080,741,.6);tap(1310,.05,742)
rustle(1339,.085,745,1.0);n,k=k_(1.2);add(1341,(noise(n,90,420,746)*.9+np.sin(2*np.pi*(64+9*k)*k)*.5)*np.sin(np.pi*np.clip(k/1.2,0,1))**.5,.085);clank(1377,.12,747,240)
rustle(1396,.060,750,.35);tap(1398,.045,751)
# 1433 full throttle over the water
rub(1434,.080,760,.9,400,3800);splash(1437,.12,761,1.0)
# 1474 five aircraft, a little out of tune with each other
W5=env([(0,0),(1473,0),(1474,.020),(1498,.060),(1501,.055),(1553,.030),(1555,.026),(1578,.055),(1593,.014),(1594,0),(1800,0)])
for i,q in enumerate((.955,1.035,.975,1.02)):p5=ph*q+i;out+=np.tanh((np.sin(p5)+.6*np.sin(2*p5+i)+.4*np.sin(3*p5))*.9)*W5*.42*(.8+.2*np.sin(2*np.pi*(.7+.21*i)*t))
# 1561 the eyes open, and blink
for i,f in enumerate((1562,1567,1572,1577)):ring(f,.020,1300+170*i,.14,30)
for f in (1579,1581,1584,1586):tap(f,.030,770+f)
rustle(1563,.040,775,.5)
# 1594 harbour: bell buoy, gulls, a long horn from the island
for f in (1596,1630):ring(f,.030,740,1.1,3.2)
for f,g,q,m in ((1600,.026,780,3),(1642,.020,781,2),(1690,.018,782,2),(1752,.020,783,3)):gull(f,g,q,m)
horn(1613,.075,1.35)
tap(1628,.05,785);rustle(1660,.050,786,.6);rustle(1684,.050,787,.6)
# 1709 the branches come down
whoosh(1709,.045,790,.35);rustle(1710,.085,791,.8);tap(1718,.060,792)
for i,f in enumerate(np.arange(1722,1800,4.1)):flap(f,.026,800+i)
rub(1735,.035,820,.25,900,4200);ring(1762,.012,1500,.2,20)
fade=np.ones(N);fade[-24*1600:]=np.linspace(1,0,24*1600)**.7;out*=fade
out*=1.55;out[END*1600:]=0
with wave.open('public/voice.wav') as v:x=np.frombuffer(v.readframes(v.getnframes()),'<i2')/32768
e=np.zeros(N);x=np.abs(x[:N]);e[:len(x)]=x;q=np.convolve(e,np.ones(4800)/4800,'same');b,a_=butter(1,6/(sr/2));out*=1-DUCK*np.clip(lfilter(b,a_,q)/.045,0,1)
with wave.open('public/foley.wav','wb') as w:
    w.setnchannels(1);w.setsampwidth(2);w.setframerate(sr);w.writeframes((np.clip(out,-1,1)*32767).astype('<i2').tobytes())
v=np.zeros(N);y=lambda a,b,z:20*np.log10(np.sqrt(np.mean(z[a*1600:b*1600]**2))+1e-9);xs=np.zeros(N)
with wave.open('public/voice.wav') as h:r=np.frombuffer(h.readframes(h.getnframes()),'<i2')/32768;xs[:min(N,len(r))]=r[:N]
print('peak',round(float(abs(out).max()),3),'voice',round(y(0,END,xs),1),'effects',round(y(0,END,out*.8),1))
