"""Look helper: from an empty job to a still worth showing. Made for Sonnet, useful to every model. Read SONNET.md first.
look.py ready [JOB]      find the right Python, Node, FFmpeg, browser and settings, print the lines to use
look.py start JOB --environment PACK [--modules DIR]   new job for stills: silent sound, no captions, node_modules linked or left to npm
look.py pack NAME --base PACK   in a clone of the repository: a new pack to change, copied from a finished one and registered
look.py plan JOB         write look/plan.json, one form per picture. Fill it before building anything
look.py check JOB OUT    after stills.py JOB OUT: measure every still, build the comparison boards, list what is left
Numbers find thin and broken pictures. They cannot see whether a thing looks right, so the boards must be opened."""
import argparse,hashlib,importlib.util,json,os,platform,re,shutil,sys,wave
from pathlib import Path
import engine

HERE=Path(__file__).resolve().parents[1];V2=HERE/'assets/engine-v2'
BOARDS={'railway':'materials.jpg','island':'island.jpg','palace':'palace.jpg','skyline':'skyline.jpg','watergate':'watergate.jpg'}
PANELS={'materials.jpg':(6,2),'island.jpg':(6,2),'palace.jpg':(7,2),'skyline.jpg':(5,1),'watergate.jpg':(7,2)}
# Lower half of the picture, 160 frames of four accepted films: about one in five is below these
DETAIL,FILLED=5.1,.38
ASK=dict(
 hero='Does the hero object look like the real thing at full size? Name the part that is still a plain box, tube or slab.',
 contact='Does anything float, sink in, end in mid-air or pass through something? Name what you checked.',
 depth='What stands near, in the middle and far away? Is any of the three empty or repeated?',
 board='Beside the accepted pictures, what is the largest difference? Say it plainly.',
 story='With the sound off, what does a viewer understand from this picture?')

def need(ok,text):
    if not ok:raise SystemExit(text)

def ready(job=None):
    ok=True
    def row(good,name,text):
        nonlocal ok;ok&=bool(good);print(('ok   ' if good else 'MISSING ')+name,text)
    mods=[m for m in ('cv2','numpy','scipy','pandas') if not importlib.util.find_spec(m)]
    row(not mods,'python',sys.executable+(' lacks '+', '.join(mods) if mods else ''))
    if mods:
        homes=[*Path.home().glob('.claude/skill-envs/*/bin/python'),*Path.home().glob('.agents/skill-envs/*/bin/python')]
        for p in homes:print('     try',p)
        if not homes:print('     make a virtual environment and install requirements.txt of the repository, after asking the user')
    for tool in ('node','npm','ffmpeg','ffprobe'):row(shutil.which(tool),tool,shutil.which(tool) or '')
    if job:row((job/'node_modules/.bin/remotion').exists(),'remotion',str(job/'node_modules')+' (npm install in the job, or link the folder of an earlier job)')
    gl='angle' if platform.system()=='Darwin' else 'angle-egl' if Path('/dev/dri').exists() else 'swangle'
    print(f'\nPY={sys.executable}\nexport ANIMATION_GL={gl} ANIMATION_TABS=2')
    return ok

def start(job,pack,modules=None):
    import episode
    need(pack in engine.PACKS,'environment must be one of '+', '.join(engine.PACKS));need(not job.exists(),f'{job} exists. Choose a new folder.')
    if modules:need((modules/'.bin/remotion').exists(),f'{modules} holds no Remotion')
    job.mkdir(parents=True);here=Path.cwd()
    try:
        os.chdir(job);episode.init(60,pack);Path('src/words.json').write_text('[]')
        for name in ('voice','foley'):
            with wave.open(f'public/{name}.wav','wb') as w:w.setnchannels(1);w.setsampwidth(2);w.setframerate(48000);w.writeframes(bytes(96000*5))
    finally:os.chdir(here)
    if modules:(job/'node_modules').symlink_to(modules.resolve())
    print(job,'is ready for scene.json and cuts.json.'+('' if modules else ' Run npm install in it first.'))

def new_pack(name,base,root=None):
    root=root or V2;need(re.fullmatch('[a-z][a-z0-9]{2,19}',name),'Use a short lower-case name');need((root/base/'pack.json').is_file(),f'{base} is not a pack')
    need(not {'.claude','.agents'}&set(root.resolve().parts),'This is the installed skill. Copy the repository into the work folder and run look.py there.')
    need(not (root/name).exists() and not (root/(name+'.json')).exists(),f'{name} exists')
    shutil.copytree(root/base,root/name);seed=json.loads((root/(base+'.json')).read_text());seed.update(environment=name,title=name.title());(root/(name+'.json')).write_text(json.dumps(seed,indent=1)+'\n')
    core=json.loads((root/'core.json').read_text());core.update({f'{name}/{p.name}':hashlib.sha256(p.read_bytes()).hexdigest() for p in (root/name).glob('*') if p.is_file()});(root/'core.json').write_text(json.dumps(dict(sorted(core.items())),indent=2)+'\n')
    print(root/name,f"""
 1 Sets.tsx or the like: write the new place as a component, import what you reuse from its neighbours
 2 Episode.tsx: draw it for its set name, with Sky, Light and Air
 3 pack.json: its set with lights, new appearances, props and state keys
 4 rig.mjs: sizes that two things share. Cast.tsx: build and costume of each appearance
 5 after every edit: python scripts/register.py {name} JOB, then compile. Never edit JOB/src by hand""")

def pictures(job):
    doc=json.loads((job/'scene.json').read_text());return doc,doc['shots']

def plan(job):
    doc,shots=pictures(job);path=job/'look/plan.json';need(not path.exists(),f'{path} exists. Edit it.')
    need(shots,'Write at least one shot per picture in scene.json first')
    path.parent.mkdir(exist_ok=True)
    form=lambda s:dict(set=s['set'],shows='',hero='',real_parts=[],known_by=[],props=[],backdrop='',near='',middle='',far='',reused=[],new=[])
    path.write_text(json.dumps(dict(environment=doc['environment'],beside=doc['environment'] if doc['environment'] in BOARDS else 'skyline',pictures={str(s['start']):form(s) for s in shots}),indent=1))
    print(path,'- fill every field. real_parts: 12 or more parts of the real hero object. known_by: 3 or more signs people know it by. backdrop: a short name for what fills the background, the same name when it is the same place. reused: parts taken from packs. beside: the accepted film to compare with, '+', '.join(BOARDS))

def plan_faults(job,wanted):
    path=job/'look/plan.json';need(path.is_file(),'Run look.py plan first')
    out=[];forms=json.loads(path.read_text())['pictures']
    for k in wanted:
        q=forms.get(str(k))
        if not q:out.append(f'{k}: no plan for this picture');continue
        out+=[f'{k}: plan field {n} is empty' for n in ('shows','hero','backdrop','near','middle','far') if not str(q.get(n,'')).strip()]
        out+=[f'{k}: {n} needs {m} entries, has {len(set(q.get(n,[])))}' for n,m in (('real_parts',12),('known_by',3),('reused',1)) if len(set(q.get(n,[])))<m]
    same=[str(forms.get(str(k),{}).get('backdrop','')).strip().casefold() for k in wanted]
    out+=[f'{same.count(b)} pictures share the backdrop {b}, two at most: turn the camera, go inside or show the sky' for b in sorted(set(same)-{''}) if same.count(b)>2]
    return out

def measure(im):
    """Fine detail and broken areas. Always at 540x960, so every output size reads alike."""
    import cv2,numpy as np
    im=cv2.resize(im,(540,960),interpolation=cv2.INTER_AREA);g=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY)
    f=g.astype(np.float32);fine=np.abs(f-cv2.GaussianBlur(f,(0,0),2)).reshape(32,30,18,30).mean((1,3))
    edge=(cv2.Canny(g,40,110)>0).reshape(32,30,18,30).mean((1,3))
    def blob(mask):
        n,_,stats,_=cv2.connectedComponentsWithStats(mask.astype(np.uint8));return float(stats[1:,4].max()/g.size) if n>1 else 0.
    top=im.max(2);return dict(detail=float(fine[16:].mean()),filled=float((edge[16:]>.08).mean()),plain=float((fine<.8).mean()),
      black=blob(top<4),white=blob(im.min(2)>251))

def judge(m):
    out=[]
    if m['detail']<DETAIL:out.append(f"thin: detail {m['detail']:.1f}, accepted films have {DETAIL} or more")
    if m['filled']<FILLED:out.append(f"empty: {m['filled']:.0%} of the lower half holds something, accepted films have {FILLED:.0%} or more")
    if m["black"]>.03:out.append(f"a pure black area fills {m['black']:.0%}: a missing backdrop or a mesh without colour")
    if m['white']>.06:out.append(f"a burnt white area fills {m['white']:.0%}")
    return out

def board(stills,env,out):
    """Accepted pictures above, yours below, at a size where faults show."""
    import cv2,numpy as np
    name=BOARDS[env];sheet=cv2.imread(str(V2/name));c,r=PANELS[name];h,w=sheet.shape[0]//r,sheet.shape[1]/c
    good=[sheet[j*h:j*h+h,int(i*w):int((i+1)*w)] for j in range(r) for i in range(c)]
    made=[]
    for k in range(0,len(stills),3):
        row=stills[k:k+3];pick=[good[(k+i*max(1,len(good)//3))%len(good)] for i in range(len(row))]
        fit=lambda m:cv2.resize(m,(640,1138),interpolation=cv2.INTER_AREA if m.shape[1]>640 else cv2.INTER_CUBIC)
        a=np.hstack([fit(m) for m in pick]);b=np.hstack([fit(cv2.imread(str(p))) for _,p in row]);bar=np.zeros((44,a.shape[1],3),np.uint8)
        cv2.putText(bar,'ACCEPTED ABOVE   YOURS BELOW  '+' '.join(str(f) for f,_ in row),(10,31),0,.9,(255,255,255),2)
        p=out/f'board{k//3}.jpg';cv2.imwrite(str(p),np.vstack([a,bar,b]),[1,90]);made.append(p)
    return made

def check(job,out):
    import cv2
    need((out/'stills.json').is_file(),'Draw the stills first: stills.py JOB OUT frames')
    doc,shots=pictures(job);frames=json.loads((out/'stills.json').read_text())['preview']
    files=sorted((out/'frames').glob('*.jp*g'),key=lambda q:int(re.findall(r'(\d+)\.jpe?g',q.name)[0]));need(len(files)==len(frames),'Stills are incomplete')
    stills=list(zip(frames,files));owner=lambda f:max(s['start'] for s in shots if s['start']<=f)
    todo=plan_faults(job,sorted({owner(f) for f in frames}))
    numbers={}
    for f,p in stills:
        m=measure(cv2.imread(str(p)));m['found']=judge(m);numbers[str(f)]=m
        print(f"{f:>5} detail {m['detail']:5.1f}  filled {m['filled']:4.0%}  {'; '.join(m['found']) or 'numbers fine'}")
    beside=json.loads((job/'look/plan.json').read_text()).get('beside');need(beside in BOARDS,'beside in plan.json must be one of '+', '.join(BOARDS))
    for p in board(stills,beside,out):print('open',p)
    print('open every still at full size:',out/'frames')
    # The review belongs to exactly these pictures
    mark=hashlib.sha256(b''.join(p.read_bytes() for p in files)).hexdigest()[:16];path=out/'review.json'
    review=json.loads(path.read_text()) if path.is_file() else {}
    log=job/'look/rounds.json';rounds=json.loads(log.read_text()) if log.is_file() else [];wishes=rounds[-1].get('fix',{}) if rounds else {}
    if review.get('pictures')!=mark:
        review=dict(pictures=mark,answers={str(f):dict({k:'' for k in ASK},numbers='' if numbers[str(f)]['found'] else 'fine',fix=['','',''],asked=wishes.get(str(f),[])) for f in frames},verdict='REVISE')
        path.write_text(json.dumps(review,indent=1,ensure_ascii=False))
        for k,t in ASK.items():print(f'  {k}: {t}')
        print('  numbers: explain or fix every number above. fix: the three changes that would help most, or "done" with what changed. asked: what you wanted last time, look whether it happened')
    for f in map(str,frames):
        q=review['answers'].get(f,{});todo+=[f'{f}: answer {k} in review.json' for k in ASK if len(str(q.get(k,'')).split())<6]
        if numbers[f]['found'] and len(str(q.get('numbers','')).split())<6:todo.append(f'{f}: '+'; '.join(numbers[f]['found']))
        if sum(bool(str(v).strip()) for v in q.get('fix',[]))<3:todo.append(f'{f}: name three improvements')
    unanswered=[t for t in todo if 'in review.json' in t or 'three improvements' in t]
    # A round counts once its own review is written. After the first, one mends faults and one only adds detail
    if not unanswered and mark not in [r['pictures'] for r in rounds]:
        rounds.append(dict(pictures=mark,out=out.name,detail={k:round(v['detail'],2) for k,v in numbers.items()},fix={k:[str(v) for v in q['fix']] for k,q in review['answers'].items()}));log.parent.mkdir(exist_ok=True);log.write_text(json.dumps(rounds,indent=1,ensure_ascii=False))
    if len(rounds)<3:todo.append(f'{len(rounds)} of at least 3 rounds drawn and reviewed. Review these pictures before drawing new ones')
    if review.get('verdict')!='SHOW':todo.append('verdict is not SHOW')
    print('\nREADY TO SHOW, with the boards and what is still weak' if not todo else f'\nNOT READY, {len(todo)} left\n - '+'\n - '.join(todo))
    return todo

def main():
    p=argparse.ArgumentParser(description=__doc__,formatter_class=argparse.RawDescriptionHelpFormatter);p.add_argument('do',choices=('ready','start','pack','plan','check'));p.add_argument('--environment');p.add_argument('--modules',type=Path);p.add_argument('--base',default='skyline');p.add_argument('job',type=Path,nargs='?');p.add_argument('out',type=Path,nargs='?');a=p.parse_args()
    if a.do=='ready':sys.exit(0 if ready(a.job) else 1)
    if a.do=='start':need(a.job and a.environment,'Give a new folder and --environment');return start(a.job,a.environment,a.modules)
    if a.do=='pack':need(a.job,'Give a name');return new_pack(str(a.job),a.base)
    need(a.job and (a.job/'scene.json').is_file(),'Give a job with a scene.json')
    if a.do=='plan':return plan(a.job)
    need(a.out,'Give the folder that stills.py wrote');sys.exit(1 if check(a.job,a.out) else 0)

if __name__=='__main__':main()
