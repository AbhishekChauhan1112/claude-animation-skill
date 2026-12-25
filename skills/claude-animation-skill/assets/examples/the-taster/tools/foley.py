"""Original synthesised effects: hall air, chopsticks, chewing, fall, crown, halberds, cell door, drip, snore, morning birds."""
import wave,json,sys,numpy as np
from scipy.signal import butter,lfilter
DUCK=float(sys.argv[1]) if len(sys.argv)>1 else .40
sr=48000;N=1800*1600;out=np.zeros(N);t=np.arange(N)/sr
END=1800
PAIRS=json.load(open('voice/map.json'));OPEN=True
def M(f):  # cues of the approved opening were written against the draft voice
    if not OPEN:return f
    if 27<=f<53:return 35+(f-27)*31/26
    for (a,b),(c,d) in zip(PAIRS,PAIRS[1:]):
        if a<=f<=c:return b+(d-b)*(f-a)/max(1,c-a)
    return f
def noise(n,lo,hi,seed):
    b,a=butter(2,[lo/(sr/2),hi/(sr/2)],'band');return lfilter(b,a,np.random.default_rng(seed).standard_normal(n))
def k_(d):n=int(d*sr);return n,np.arange(n)/sr
def add(f,x,g):
    i=int(M(f)*1600);j=min(N,i+len(x));out[i:j]+=g*x[:j-i]
def level(*L):
    q=[]
    for i,(a,g) in enumerate(L):q+=[(a,g),((L[i+1][0] if i+1<len(L) else END)-.6,g)]
    f,g=zip(*q+[(END,0)]);e=np.interp(np.arange(N)/1600,f,g);return np.convolve(e,np.ones(960)/960,'same')
def ring(f,g,parts,d,att=.0015):  # struck metal, stone or porcelain
    n,k=k_(d);add(f,sum(a*np.sin(2*np.pi*p*k+i)*np.exp(-k*c) for i,(p,a,c) in enumerate(parts))*np.minimum(1,k/att),g)
def hit(f,g,seed,lo,hi,c,d=.3):
    n,k=k_(d);add(f,noise(n,lo,hi,seed)*np.exp(-k*c)*np.minimum(1,k*1500),g)
def thud(f,g,p=70,d=.45):n,k=k_(d);add(f,np.sin(2*np.pi*(p*k+22*(1-np.exp(-k*22))/22*2))*np.exp(-k*9)*np.minimum(1,k*500),g)
def whoosh(f,g,seed,d=.3,lo=300,hi=2600):n,k=k_(d);add(f,noise(n,lo,hi,seed)*np.sin(np.pi*(k/d)**.7)**2,g)
def click(f,g,seed):ring(f,g,[(3150+37*seed%300,1,70),(4720,.5,95),(6900,.3,130)],.09);hit(f,g*.5,seed,2500,8000,220,.04)
def china(f,g,p=2100):ring(f,g,[(p,1,16),(p*1.53,.45,24),(p*2.41,.25,38)],.4)
def chew(f,g,seed):hit(f,g,seed,350,2600,48,.10)
def step(f,g,seed):hit(f,g,seed,90,900,42,.14);thud(f,g*.8,85,.12)
def clang(f,g,p=620,d=1.1):ring(f,g,[(p,1,5),(p*1.47,.8,6),(p*2.09,.7,8),(p*2.94,.5,11),(p*4.1,.35,16),(p*5.4,.2,24)],d)
# Rooms
hall=level((0,1),(248,0),(428,.8));out+=noise(N,60,420,2)*.016*hall+noise(N,900,3200,3)*.0035*hall*(1+.4*np.sin(2*np.pi*.7*t))
cell=level((0,0),(248,1),(383,.8),(428,0));out+=noise(N,50,260,4)*.030*cell+noise(N,400,1500,5)*.004*cell
# A far gong under the first frame, and lamp chains
ring(0,.075,[(98,1,1.6),(147,.55,2.2),(211,.4,3),(333,.25,4.5),(521,.12,7)],2.4,.02)
# Shot 1: pick, bite, chew
click(3,.09,1);hit(3.5,.05,11,300,1800,40);whoosh(6,.030,12,.25);click(14,.07,2)
for f in (17.5,21,24.5):chew(f,.075,20+int(f))
# Shot 2: duck, fish, bun
for f,i in ((31.5,3),(40.3,4),(48.2,5)):click(f,.10,i);hit(f,.06,30+i,300,1700,45)
china(40.6,.030,1900);china(48.4,.012,900);whoosh(33,.035,40,.22);whoosh(42,.040,41,.24);whoosh(50,.030,42,.2)
# Shot 3: last chew, shrug
for f in (54.5,58,61.5):chew(f,.06,50+int(f))
whoosh(63,.030,52,.28,200,1500);click(86,.045,6)
# Shot 4: the emperor
click(100,.08,7);whoosh(104,.032,60,.25);click(113,.07,8)
for f in (116.5,120.5,124.5,128.5):chew(f,.065,70+int(f))
hit(141,.05,75,500,3000,30,.2)          # a gasp
n,k=k_(.42);add(141.3,noise(n,600,2400,76)*np.sin(np.pi*k/.42)**.8*.6,.055)
# Shot 5: the fall, chopsticks, crown on the duck, then silence
whoosh(153,.10,80,.40,160,1500);click(157,.11,9);click(159.5,.09,10);click(161,.06,11)
thud(162,.42,58,.6);hit(162,.20,81,70,700,18,.4);china(162.6,.035,1750);china(163.2,.028,2350);ring(163,.03,[(1480,1,12),(2260,.6,16)],.5)
for i,f in enumerate((153.5,155.2,156.7,158.6,160.4,162.5)):ring(f,.022,[(3900+170*i,1,45),(5600,.6,60)],.12)
hit(167,.16,82,200,1500,34,.2);ring(167,.055,[(1250,1,15),(1980,.7,20),(3120,.4,30)],.45)
for i,f in enumerate((168,169.5,171.2,173.3,176,179.5)):ring(f,.024*(1-.12*i),[(4100-120*i,1,50),(5900,.5,65)],.12)
for f in (170,181,192):ring(f,.010,[(720,1,9),(1130,.5,12)],.4)   # the lamp swinging on its chain
# Shot 6: two soldiers, halberds cross
for f,i in ((197,90),(199,91),(201.5,92),(203.5,93)):step(f,.11,i);ring(f+.4,.012,[(2600,1,40),(3900,.6,50)],.12)
whoosh(200,.11,94,.24,350,3000);clang(204.5,.085);hit(204.5,.09,95,900,6000,40,.2);thud(204.5,.14,110,.2)
ring(214,.012,[(2700,1,35)],.15);ring(222,.010,[(2500,1,35)],.15)
# Shot 7: stumble, creak, slam, lock
for f,i in ((242,100),(244.6,101),(247.5,102),(251,103),(254,104)):step(f,.09,i)
hit(248,.03,105,1800,7000,16,.3)
n,k=k_(.42);p=310+90*np.sin(2*np.pi*3.1*k)+120*k/.42;add(280,np.tanh(3*np.sin(2*np.pi*np.cumsum(p)/sr))*np.sin(np.pi*k/.42)**.7*(.5+.5*np.sin(2*np.pi*31*k)),.030)
clang(291,.11,235,1.3);thud(291,.36,64,.6);hit(291,.13,106,200,3000,22,.4);clang(299,.075,900,.3);hit(299,.12,107,1200,6500,70,.08);hit(301.5,.10,108,1200,6500,80,.08)
# Shot 8: a drip, one snore, then birds
for f in (262,312,331):ring(f,.040,[(1650,1,26),(2480,.4,40)],.25,.004);ring(f+4,.012,[(1650,1,26)],.25,.004)
n,k=k_(.75);add(309,noise(n,90,520,110)*np.sin(np.pi*k/.75)**1.2*(.35+.65*np.sin(2*np.pi*24*k)**2),.13)
r=np.random.default_rng(7)
for f in (327,334,341,349,357,366,381,393,406,417):
    for j in range(int(r.integers(2,5))):
        d=.075;n,k=k_(d);p0=r.uniform(3000,4300);add(f+j*3.1,np.sin(2*np.pi*(p0*k+(r.uniform(-9000,9000))*k*k))*np.sin(np.pi*k/d)**1.5,.018*(.5 if f<335 else 1))
hit(340,.03,111,1500,6500,14,.3);whoosh(353,.022,112,.25,250,1500);ring(362,.045,[(610,1,30),(930,.6,40)],.2)
# Shot 9: soldiers shift
step(393,.045,120);step(405,.04,121);ring(397,.012,[(2600,1,35)],.15);ring(409,.010,[(2450,1,35)],.15);clang(410,.018,1100,.3)
OPEN=False
def pop(f,g,p=520):n,k=k_(.09);add(f,np.sin(2*np.pi*(p*k+2600*k*k))*np.exp(-k*42)*np.minimum(1,k*900),g)
def drip(f,g,p=1300):n,k=k_(.16);add(f,np.sin(2*np.pi*(p*k+4200*k*k))*np.exp(-k*30)*np.minimum(1,k*500),g)
def gulp(f,g):n,k=k_(.14);add(f,np.sin(2*np.pi*(150*k+500*k*k))*np.sin(np.pi*k/.14)**2,g);hit(f+1,g*.25,int(f),300,1200,40,.08)
def bell(f,g,p=880,d=1.6):ring(f,g,[(p,1,2.6),(p*2.01,.45,4),(p*3.02,.22,6.5),(p*4.4,.10,10)],d,.004)
def roll(a,b,g,p0,p1,seed):  # heavy liquid bead gliding on lacquer: a glassy hum with a faint beat
    d=(b-a)/30;n,k=k_(d);u=k/d;p=p0+(p1-p0)*u;ph=2*np.pi*np.cumsum(p)/sr;add(a,((np.sin(ph)+.35*np.sin(2.76*ph)+.2*np.sin(5.4*ph))*(.7+.3*np.sin(2*np.pi*(7+3*u)*k))*.5+noise(n,900,3800,seed)*.35)*np.sin(np.pi*np.clip(u,0,1))**.6,g)
def creak(f,g,d=.42,lo=420):n,k=k_(d);p=lo+90*np.sin(2*np.pi*4*k)+200*k/d;add(f,np.tanh(2*np.sin(2*np.pi*np.cumsum(p)/sr))*np.sin(np.pi*k/d)*(.5+.5*np.sin(2*np.pi*37*k)),g)
# The tests
whoosh(434,.028,200,.25);click(441,.05,201)
drip(488,.060);china(489,.030,1900)
for f_ in (498,508,517):china(f_,.022,2050+f_%7*30)
drip(533,.035,1600);drip(540,.025,1750);bell(567,.035,2350,1.0)
whoosh(619,.030,210,.25)
for f_ in (629,636,643):gulp(f_,.10)
ring(658,.05,[(1450,1,9),(2230,.5,13),(3300,.3,20)],.5);pop(672,.03,420)
# The question
for i,f_ in enumerate(range(686,712,8)):step(f_,.055,220+i)
whoosh(818,.045,230,.30);whoosh(836,.045,231,.8,200,1200)
creak(890,.009);ring(907,.05,[(1900,1,14),(2850,.6,18),(4300,.3,26)],.45);bell(909,.040,1175,1.8)
for i,f_ in enumerate((949,968,987)):pop(f_,.055,480+40*i);gulp(f_+6,.085);ring(f_-5,.018,[(3900,1,45)],.12)
whoosh(1003,.035,240,.25);hit(1015.5,.13,241,300,2600,40,.15);ring(1015.5,.045,[(1700,1,18),(2600,.5,26)],.3)
for i,f_ in enumerate((1041,1045,1049,1053,1057,1062)):bell(f_,.016,[1175,1318,1568,1760,2093,2350][i],1.4)
# The pill
click(1112.6,.05,250);hit(1113,.13,251,1600,8000,70,.10);hit(1113.5,.10,252,500,2500,55,.10);click(1118,.03,253)
drip(1136,.045,700);roll(1140,1190,.030,620,760,254);roll(1186,1220,.040,740,860,255);bell(1219,.030,1568,1.2);bell(1221,.022,1865,1.1);roll(1220,1266,.040,860,640,256);bell(1238,.045,1175,2.0)
thud(1266,.26,52,.7);bell(1266,.020,392,2.2)
whoosh(1300,.025,260,.3,200,1500);ring(1309,.012,[(2600,1,35)],.15);ring(1312,.010,[(2450,1,35)],.15)
pop(1338,.05,500);gulp(1343,.07)
for i,f_ in enumerate((1354,1362,1370,1378)):pop(f_,.055,440+70*i);ring(f_+2,.014,[(3600+200*i,1,40)],.12)
# Justice and a crown
whoosh(1386,.09,270,.28,300,2800);thud(1389,.12,90,.2);hit(1389.5,.04,271,500,3000,26,.2)
for i,f_ in enumerate(range(1410,1438,6)):step(f_,.10,280+i);step(f_+1.2,.08,290+i);ring(f_+.5,.012,[(2600,1,40),(3900,.6,50)],.12)
for i,f_ in enumerate((1441,1445,1449,1453)):ring(f_,.014,[(3900-120*i,1,45),(5600,.5,60)],.14)
hit(1458,.06,300,250,1500,40,.15);ring(1458,.040,[(1250,1,15),(1980,.7,20)],.4);ring(1459,.070,[(98,1,1.8),(147,.55,2.4),(211,.4,3.2),(333,.25,4.8)],2.0,.02)
# Dinner again
click(1480,.08,310);whoosh(1509,.030,311,.25);click(1518,.07,312)
for f_ in (1521.5,1525,1528.5):chew(f_,.07,320+int(f_))
for f_,i in ((1536.5,313),(1546,314),(1554.5,315)):click(f_,.09,i);hit(f_,.05,330+i,300,1700,45)
china(1546.4,.026,1900)
for f_ in (1561,1564):chew(f_,.055,340+int(f_))
whoosh(1566,.030,316,.28,200,1500);pop(1598,.022,360)
# He opens it
creak(1634,.026,.45);ring(1648,.055,[(1900,1,14),(2850,.6,18),(4300,.3,26)],.45);bell(1650,.045,1175,2.0)
whoosh(1674,.022,350,.3,200,1200);pop(1689,.060,470);bell(1691,.022,587,2.4)
for i,f_ in enumerate((1724,1744,1762,1778)):thud(f_,.10+.03*i,50,.28);thud(f_+4.5,.07+.02*i,46,.25)
whoosh(1758,.024,351,.35,200,1200)
out*=2.2;out[int(1793.5*1600):]=0
with wave.open('public/voice.wav') as v:x=np.frombuffer(v.readframes(v.getnframes()),'<i2')/32768
e=np.zeros(N);x=np.abs(x[:N]);e[:len(x)]=x;q=np.convolve(e,np.ones(4800)/4800,'same');b,a_=butter(1,6/(sr/2));out*=1-DUCK*np.clip(lfilter(b,a_,q)/.045,0,1)
with wave.open('public/foley.wav','wb') as w:
    w.setnchannels(1);w.setsampwidth(2);w.setframerate(sr);w.writeframes((np.clip(out,-1,1)*32767).astype('<i2').tobytes())
y=lambda z:20*np.log10(np.sqrt(np.mean(z[:END*1600]**2))+1e-9);print('peak',round(float(abs(out).max()),3),'voice',round(y(e),1),'effects',round(y(out*.8),1))
