"""Original synthesised effects: engine, wheels, whistle, flag, lanterns, tunnel drips, scissors, applause and steps."""
import wave,json,subprocess,numpy as np
from scipy.signal import butter,lfilter
import sys
DUCK=float(sys.argv[1]) if len(sys.argv)>1 else .40
sr=48000;WARP=json.load(open('voice/warp.json'));N=len(WARP)*1600;out=np.zeros(N);t=np.arange(N)/sr
def noise(n,lo,hi,seed):
    b,a=butter(2,[lo/(sr/2),hi/(sr/2)],'band');return lfilter(b,a,np.random.default_rng(seed).standard_normal(n))
# Opening sounds were timed on the sample. They follow the picture to the final voice.
LATE=180;MAP=False;_m=json.load(open('voice/map.json'))
def M(f):
    for (a,b),(c,d) in zip(_m,_m[1:]):
        if a<=f<=c:return b+(d-b)*(f-a)/max(1,c-a)
    return _m[-1][1]+f-_m[-1][0]
# From frames of the first cut to frames of the fast film
def G(n):return float(np.interp(n,WARP,range(len(WARP))))
def T(f):return G((M(f) if MAP else f)+LATE)
def L(a,b):return max(1,int((T(b)-T(a))*1600))
def add(f,x,g):
    i=int(T(f)*1600)
    if 0<=i<N:j=min(N,i+len(x));out[i:j]+=g*x[:j-i]
def span(a,b,fade=3):
    e=np.zeros(N);i,j=int(a*1600),min(N,int(b*1600));e[i:j]=1;n=fade*1600
    if a:e[i:i+n]*=np.linspace(0,1,n)
    e[j-n:j]*=np.linspace(1,0,n);return e
def k_(d):n=int(d*sr);return n,np.arange(n)/sr
def step(f,g,seed):
    n,k=k_(.13);add(f,noise(n,90,420,seed)*np.exp(-k*42)*2.0+np.sin(2*np.pi*118*k)*np.exp(-k*46)*.6,g)
def knock(f,g,seed,pitch=230):
    n,k=k_(.28);add(f,(np.sin(2*np.pi*pitch*k)+.6*np.sin(2*np.pi*pitch*2.31*k))*np.exp(-k*26)+noise(n,700,3800,seed)*np.exp(-k*95)*1.5,g)
def rip(f,g,seed):
    n,k=k_(.42);c=noise(n,400,3000,seed)*(np.random.default_rng(seed).random(n//400+1).repeat(400)[:n]>.45);add(f,c*np.exp(-k*7)*1.5+noise(n,120,500,seed+1)*np.exp(-k*9),g)
def whoosh(f,g,seed,d=.35):
    n,k=k_(d);add(f,noise(n,350,2400,seed)*np.sin(np.pi*(k/d)**.7)**2,g)
def ring(f,g,p,d=.5,k0=9):
    n,k=k_(d);add(f,(np.sin(2*np.pi*p*k)+.5*np.sin(2*np.pi*p*2.76*k)+.25*np.sin(2*np.pi*p*5.4*k))*np.exp(-k*k0)*np.minimum(1,k*900),g)
def click(f,g,seed,p=1900):
    n,k=k_(.05);add(f,noise(n,900,6000,seed)*np.exp(-k*160)*1.6+np.sin(2*np.pi*p*k)*np.exp(-k*130)*.6,g)
def creak(f,g,seed,d=.42,lo=260,hi=430):
    n,k=k_(d);w=lo+(hi-lo)*np.sin(np.pi*k/d);ph=2*np.pi*np.cumsum(w)/sr;x=np.sign(np.sin(ph))*.35+np.sin(ph);x*=(.6+.4*np.sin(2*np.pi*27*k))*np.sin(np.pi*k/d)**.7
    q,p=butter(2,[300/(sr/2),2600/(sr/2)],'band');add(f,lfilter(q,p,x),g)
def rub(f,g,seed,d,lo=1800,hi=6500,rate=0):
    n,k=k_(d);x=noise(n,lo,hi,seed)*np.sin(np.pi*np.clip(k/d,0,1))**.5
    if rate:x*=.55+.45*np.sin(2*np.pi*rate*k)
    add(f,x,g)
def bird(f,g,seed):
    r=np.random.default_rng(seed)
    for i in range(3):
        n,k=k_(.09);b=r.uniform(3600,4700);add(f+i*4.2,np.sin(2*np.pi*(b*k+900*k*k*6))*np.sin(np.pi*k/.09)**2,g)
def echo(f,fn,g,*a,n=3,gap=4.6,k=.42):
    for i in range(n):fn(f+i*gap,g*k**i,*a)
def chuff(f,g,seed):
    n,k=k_(.26);add(f,noise(n,140,1500,seed)*np.exp(-k*15)*np.minimum(1,k*140)*1.9+noise(n,45,160,seed+1)*np.exp(-k*10)*1.6,g)
def whistle(f,g,d=.62):
    n,k=k_(d);e=np.minimum(1,k*16)*np.clip((d-k)*7,0,1);x=sum(a*np.sin(2*np.pi*p*(1+.004*np.sin(2*np.pi*5.5*k))*k) for p,a in ((622,1),(784,.8),(932,.6),(1244,.25)));add(f,(x*.42+noise(n,900,5000,3)*.35)*e,g)
def clack(f,g,seed):
    for q in (0,2.1):
        n,k=k_(.09);add(f+q,noise(n,500,3200,seed)*np.exp(-k*70)+np.sin(2*np.pi*340*k)*np.exp(-k*55)*.7,g)
def rumble(a,b,g0,g1,seed):
    n=L(a,b);r=np.linspace(g0,g1,n);fade=np.minimum(1,np.minimum(np.arange(n),n-np.arange(n))/2400);add(a,noise(n,38,190,seed)*r*fade*2.2+noise(n,900,4200,seed+5)*r*fade*.22,1)
def drip(f,g,p=1500):
    n,k=k_(.10);add(f,np.sin(2*np.pi*(p*k+3800*k*k))*np.exp(-k*42)*np.minimum(1,k*700),g)
S=json.load(open('scene.json'))['shots'];sets=[(s['start']-2000 if s['start']>=2000 else s['start']+180,s['set']) for s in S if s['start']>=2000 or s['start']>=89];sets.sort();at=lambda f:[k for a,k in sets if a<=f][-1]
# Air: open valley outside, low hollow tone inside
mask=np.zeros(N)
for i,(a,k) in enumerate(sets):
    b=sets[i+1][0] if i+1<len(sets) else 1980
    if k not in ('mouth','vale'):mask[int(G(a)*1600):int(G(b)*1600)]=1
m=np.convolve(mask,np.ones(3200)/3200,'same')
out+=noise(N,200,900,2)*.008*(1+.5*np.sin(2*np.pi*.21*t))*(1-m)+(noise(N,60,260,4)*.022+np.sin(2*np.pi*73*t)*.004)*m
MAP=True
for i,f in enumerate((131,170,190,226,410,436,470,482,634,676)):bird(f,.016,60+i)
for i,f in enumerate((256,287,316,326,335,352,371,400,545,563,591,610,625)):echo(f,drip,.040,1300+90*(i%5))
whoosh(92,.035,70,.6);echo(97,drip,.035,1200)
MAP=False;E=[e for e in json.loads(subprocess.check_output(['node','tools/events.mjs'])) if 89<=e[0]<1800]
def gravel(f,g,seed):
    step(f,g*.5,seed)
    for i in range(3):
        n,k=k_(.06);add(f+i*.7,noise(n,1200,5200,seed+i)*np.exp(-k*75),g*.55)
for i,(f,role,where) in enumerate(E):
    if where=='mouth':gravel(f,.13,200+i)
    else:echo(f,gravel,.12,200+i,n=2)
# Flag, sworn hands, lamps
MAP=True
for i,f in enumerate((158,)):whoosh(f,.045,300+i,.22)
for f in (149,205):step(f,.17,310+f)
for i,f in enumerate((100,234,254,275,298,344,372,388,558,612)):ring(f,.022,1850+70*(i%4),.18,24)
rub(222,.02,320,.2);rub(228,.02,321,.2)
whoosh(348,.04,330,.3);whoosh(388,.045,331,.3)
# The mountain
n,k=k_(1.9);add(440,noise(n,30,110,340)*np.sin(np.pi*np.clip(k/1.9,0,1))*2.4,.15);whoosh(442,.05,341,.3);whoosh(457,.04,342,.3)
# Up goes the lantern
whoosh(612,.04,350,.4)
# Opening day: applause, one snip, the ribbon drops
def clap(f,g,seed):
    n,k=k_(.05);add(f,noise(n,700,3800,seed)*np.exp(-k*95)*2,g)
for i in range(8):clap(638+6*i,.075,400+i);clap(641+6*i,.065,420+i)
click(653,.20,440,2600);rub(652,.10,441,.10,2600,8000);whoosh(655,.055,442,.4)
# First smoke under a clean roof
rumble(690,749,.05,.20,13);echo(692,whistle,.07,.5,n=2)
for i,f in enumerate(np.arange(691,749,5.2)):echo(f,chuff,.045+.0016*(f-690),80+i,n=2)
# ---- from the sooty roof to the headlights, in frames of the finished film
MAP=False
def flowing(a,b,g0,g1,lo,hi,seed,beat=11):
    n=L(a,b);k=np.arange(n)/sr;r=np.linspace(g0,g1,n);e=np.minimum(1,np.minimum(np.arange(n),n-np.arange(n))/3200)
    x=noise(n,lo,hi,seed)*(.55+.45*np.sin(2*np.pi*beat*k+3*np.sin(2*np.pi*1.7*k)))
    rg=np.random.default_rng(seed)
    for _ in range(int((b-a)*1.1)):
        j=rg.integers(0,max(1,n-3000));m=2600;q=np.arange(m)/sr;x[j:j+m]+=np.sin(2*np.pi*(rg.uniform(500,1300)*q+2600*q*q))*np.exp(-q*48)*.9
    add(a,x*e*r,1)
def flap(a,b,g,seed,rate=7):
    n=L(a,b);k=np.arange(n)/sr;d=n/sr;p=np.maximum(0,np.sin(2*np.pi*rate*k*(1-.25*k/d)))**3
    add(a,(noise(n,70,420,seed)*1.6+noise(n,700,3600,seed+1)*.55)*p*np.exp(-2.1*k/d)*np.minimum(1,k*60),g)
def clunk(f,g,seed):
    n,k=k_(.7);add(f,(np.sin(2*np.pi*92*k)*np.exp(-k*11)+.6*np.sin(2*np.pi*311*k)*np.exp(-k*17)+.35*np.sin(2*np.pi*742*k)*np.exp(-k*22))+noise(n,300,4200,seed)*np.exp(-k*70)*1.8,g)
for i,f in enumerate((740,763,788,812,836,871,905,932,968,1004,1236,1290,1342,1375,1392,1486,1560)):echo(f,drip,.036,1300+90*(i%5))
for i,f in enumerate((795,833,872,925,958)):ring(f,.020,1850+70*(i%4),.18,24)
rub(925,.05,500,.35,900,4200);rub(944,.04,501,.25,900,4200)
# Bottle: cork, pour, the two runs of water
n,k=k_(.09);add(1019,np.sin(2*np.pi*(430*k+2300*k*k))*np.exp(-k*46)*np.minimum(1,k*900),.24)
flowing(1045,1118,.03,.09,700,5200,510);flowing(1112,1192,.07,.085,500,4200,511,8);flowing(1186,1230,.07,.02,260,2400,512,6)
# Match: scratch, flare, small flame, a draught that pulls it
rub(1236,.20,520,.17,1500,8000,60);n,k=k_(.55);add(1241,noise(n,250,5200,521)*np.exp(-k*6)*np.minimum(1,k*40),.17)
n=L(1248,1378);k=np.arange(n)/sr;cr=(np.random.default_rng(522).random(n//500+1)>.93).repeat(500)[:n];add(1248,noise(n,900,5200,523)*(.25+cr)*np.minimum(1,(n-np.arange(n))/9600),.016)
n=L(1296,1376);k=np.arange(n)/sr;d=n/sr;b_,a2=butter(2,[330/(sr/2),620/(sr/2)],'band');add(1296,lfilter(b_,a2,np.random.default_rng(524).standard_normal(n))*np.sin(np.pi*k/d)**1.3*2.2,.10)
# One finger, and the wall moves
step(1426,.14,530);flap(1427,1482,.42,531);flap(1486,1512,.10,533,6);whoosh(1436,.05,535,.35)
rub(1508,.13,540,.42,400,3000);flap(1512,1532,.24,541,9)
# Headlights, hum, steam
clunk(1589,.46,550);clunk(1597,.46,551)
n=L(1589,1793);k=np.arange(n)/sr;g=np.linspace(.4,1,n);add(1589,(np.sin(2*np.pi*100*k)+.5*np.sin(2*np.pi*200*k)+.25*np.sin(2*np.pi*300*k))*g*np.minimum(1,k*20),.022)
n=L(1668,1793);add(1668,noise(n,1800,9000,560)*np.linspace(.15,1,n)*np.minimum(1,np.arange(n)/9600),.075)
whoosh(1628,.035,561,.3);ring(1690,.05,1240,.35,14)
# The whistle, then the engine starts to move. Everything stops with the picture
whistle(1734,.27,.95);echo(1740,whistle,.05,.8,n=2,gap=6)
f=1748;i=0
while f<1793:chuff(f,.20+.0045*(f-1748),570+i);clack(f+2,.08+.002*(f-1748),590+i);f+=max(4.2,10.5-1.05*i);i+=1
rumble(1738,1793,.05,.42,580)
LATE=0;n=min(N,int(G(1973)*1600));out[n-240:n]*=np.linspace(1,0,240);out[n:]=0
# ---- the armoured train, in film frames 0 to 269
LATE=0;MAP=False
def heavy(f,g,seed): # a loaded axle over a rail joint
    n,k=k_(.24);add(f,np.sin(2*np.pi*74*k)*np.exp(-k*19)*1.1+np.sin(2*np.pi*415*k)*np.exp(-k*42)*.5+noise(n,350,2600,seed)*np.exp(-k*62)*1.0,g)
def bogie(f,g,seed):
    for i,q in enumerate((0,2.2,5.6,7.8)):heavy(f+q,g*(1 if i%2==0 else .8),seed+i)
def muffled(a,b,g,seed):
    n=L(a,b);x=noise(n,32,150,seed)*2.4;fade=np.minimum(1,np.minimum(np.arange(n),n-np.arange(n))/3200);add(a,x*fade*g,1)
rumble(0,27,.10,.22,701);whistle(10,.075,.55)
for i,f in enumerate(np.arange(5,27,5.2)):chuff(f,.15-.002*f,710+i)
heavy(14,.10,720);heavy(20,.13,721)
# Inside: everything dull, bars chattering against each other, the lantern creaks
muffled(26,53,.16,730)
for i,f in enumerate((28.5,38,47.5)):heavy(f,.10,731+i)
rg=np.random.default_rng(740)
for i in range(9):ring(27+i*2.9,.012+.010*rg.random(),2300+900*rg.random(),.22,20)
creak(33,.022,741,.40,520,760);creak(45,.020,742,.38,500,720)
# The valley: far away, echoing, one long whistle
rumble(53,101,.05,.06,750);echo(55,whistle,.10,1.0,n=3,gap=9,k=.45)
for i,f in enumerate(np.arange(54,101,5.6)):echo(f,chuff,.034,760+i,n=2,gap=7)
bird(62,.016,771);bird(88,.014,772)
# Coach after coach at the tunnel mouth, then right in front of the lens
rumble(101,153,.20,.22,780);rumble(153,191,.30,.32,781)
for i,f in enumerate(np.arange(102,152,16.4)):bogie(f,.15,790+10*i)
for i,f in enumerate(np.arange(153,190,13.2)):bogie(f,.24,840+10*i)
for i,f in enumerate((108,120,132,144)):whoosh(f,.04,880+i,.22)
for i,f in enumerate((160,173,186)):whoosh(f,.075,885+i,.30)
# The tunnel swallows the light: a low boom, then a closed, ringing dark
n,k=k_(1.0);add(194,(np.sin(2*np.pi*(62-16*k)*k)*1.2+noise(n,40,210,890)*1.1)*np.exp(-k*3.2)*np.minimum(1,k*60),.30)
muffled(191,223,.26,891)
for i,f in enumerate((198,207.5,217)):echo(f,heavy,.11,892+i,n=2)
for i in range(9):ring(193+i*3.2,.010+.010*rg.random(),2300+900*rg.random(),.24,18)
creak(203,.022,900,.42,480,720);creak(215,.020,901,.40,500,740)
# The last coach runs away into the dark
rumble(223,269,.24,.02,910)
for i,f in enumerate((226,238,251)):echo(f,bogie,.16-.045*i,920+10*i,n=2)
echo(258,heavy,.035,960,n=3);whoosh(236,.035,961,.3)
# He says this "So" quietly, so the drip and the lantern step back for half a second
a,b=(828*1600,848*1600);w=np.ones(b-a);r=4*1600;w[:r]=np.linspace(1,.2,r);w[r:-r]=.2;w[-r:]=np.linspace(.2,1,r);out[a:b]*=w
# Dip under the narrator so no word is covered, and come back up in the gaps
with wave.open('public/voice.wav') as v:x=np.frombuffer(v.readframes(v.getnframes()),'<i2')/32768
e=np.zeros(N);x=np.abs(x[:N]);e[:len(x)]=x;q=np.convolve(e,np.ones(4800)/4800,'same');b_2,a_=butter(1,6/(sr/2));out*=1-DUCK*np.clip(lfilter(b_2,a_,q)/.045,0,1)
with wave.open('public/foley.wav','wb') as w:
    w.setnchannels(1);w.setsampwidth(2);w.setframerate(sr);w.writeframes((np.clip(out,-1,1)*32767).astype('<i2').tobytes())
print('peak',round(float(abs(out).max()),3),'steps',len(E))
