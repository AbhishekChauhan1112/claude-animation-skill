"""Clean pictures of the sample objects, without captions and with people out of the way. Read NOTES.md first.
usage: samples.py JOB   writes scene.json, cuts.json, src/words.json and samples.json into a watergate job and prints the frames to draw"""
import json,sys,copy
from pathlib import Path
SOURCE=Path(__file__).resolve().parents[1]/'scene.json'
if len(sys.argv)!=2:raise SystemExit(__doc__)
J=Path(sys.argv[1])
if (J/'scene.json').resolve()==SOURCE:raise SystemExit('Choose a job outside the example')
doc=json.loads(SOURCE.read_text());S=doc['shots'];FILM=copy.deepcopy(S);FRAMES=[]
def at(f):return max((s for s in FILM if s['start']<=f),key=lambda s:s['start'])
def sample(f,name,cam=None,fov=None,focus=None,empty=False,drop=(),crop=False,**state):
    """One picture at frame f. The sample gets its own short shot, so its neighbours stay as they were"""
    if not(cam or fov or empty or drop or state):FRAMES.append((f,name));return   # the film's own picture
    s=copy.deepcopy(at(f));s['start']=f;S[:]=[k for k in S if k['start']!=f]+[s]
    # the camera stops where the film had it at this frame, unless a new one is given
    a,b=s['move'];t=min(1,max(0,(f-a)/max(1,b-a)));t=t*t*(3-2*t)
    for n in ('camera','focus','fov'):
        u,v=s[n];w=u+(v-u)*t if n=='fov' else [p+(q-p)*t for p,q in zip(u,v)];s[n]=[w,w]
    s['move']=[f,f+1]
    if cam:s['camera']=[cam,cam];s['focus']=[focus or cam[3:]]*2
    if fov:s['fov']=[fov,fov]
    if empty:
        s['staging']=[];s['actors']=[]
        for k in ('extras','reach','held','beam','lamps','tape'):s['state'].pop(k,None)
    for k in drop:s['state'].pop(k,None)
    s['state'].update(state);FRAMES.append((f,name));return s
sample(100,'wall-clock')
sample(170,'door-tape-torchlight')
sample(286,'cheeseburger-whole')
sample(303,'cheeseburger-bitten')
sample(433,'handwritten-log')
sample(490,'television-broadcast')
sample(545,'television-room',cam=[-.72,1.18,2.75,-.80,.92,-.7],fov=48,empty=True)
sample(636,'car-1970s',cam=[-3.1,1.55,6.6,.05,.62,-.3],fov=50,empty=True,drop=('shade',))
sample(745,'stairwell')
sample(1096,'banknotes-row')
sample(1099,'banknote-close',cam=[0,.44,-.07,0,0,-.175],fov=42)
sample(1162,'telephone-microphone')
sample(1220,'office-1972',empty=True)
sample(1250,'address-book')
sample(1370,'white-house-night')
sample(1405,'oval-office')
sample(1455,'presidential-helicopter',cam=[-3.4,1.7,9.6,-.9,2.3,-1.2],fov=60)
g=sample(1476,'president-outfit',cam=[-4.0,1.25,15.4,-4.05,1.02,11.2],fov=46,drop=('fly',));g['set']='field'
n=copy.deepcopy(next(a for s in S for a in s['staging'] if a['id']=='nixon' and s['set']=='lawn'))
n.update({'from':[-4.1,0,11.2],'to':[-4.1,0,11.2],'travel':[1476,1477],'k':1.05,'keys':[dict(at=1476,d=8,mood='wave',look=-.1,h0=[-160,-40],h1=[236,-470],e=[.24,.20])]})
g['staging']=[n];g['actors']=['nixon']
sample(1480,'presidential-plane-ground',cam=[-9.5,1.7,19,1.6,3.6,3.5],fov=62,empty=True,drop=('fly',))
sample(1488,'presidential-plane-flying',tint=at(1488)['state'].get('tint','#ffffff'))
S.sort(key=lambda s:s['start'])
for k,b in zip(S,[*[s['start'] for s in S[1:]],doc['frames']]):   # a shot that lost its tail keeps its moves inside
    k['move']=[min(k['move'][0],b-2),min(k['move'][1],b-1)]
    for q in k['staging']:q['travel']=[min(q['travel'][0],b-2),min(q['travel'][1],b-1)]
for name,data in (('scene.json',doc),('cuts.json',[s['start'] for s in S]),('src/words.json',[]),('samples.json',dict(sorted(FRAMES)))):(J/name).write_text(json.dumps(data))
print(','.join(str(f) for f,_ in sorted(FRAMES)))
