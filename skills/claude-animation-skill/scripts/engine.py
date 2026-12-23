"""V2 compiler. Story data can change. Renderer and measurement sources are pinned."""
import csv
import hashlib
import json
import math
from pathlib import Path
import re
import subprocess
import io

ROOT = Path(__file__).resolve().parents[1] / 'assets/engine-v2'
SRC = ROOT / 'src'
PLAN = Path('scene.json')


def require(value, message):
    if not value:
        raise SystemExit(message)


def digest(data):
    return hashlib.sha256(data).hexdigest()


def canonical(doc):
    return (json.dumps(doc, indent=2, ensure_ascii=False, allow_nan=False) + '\n').encode()


def number(x):
    return type(x) in (float, int) and math.isfinite(x)


def validate(doc, frames, cuts):
    require(isinstance(doc, dict) and doc.get('version') == 2, 'Need a V2 scene document')
    require(set(doc) == {'version','title','frames','cast','shots','environment'}, 'Unknown or missing scene field')
    n = doc['frames']
    require(type(n) is int and 1 < n <= frames, 'Invalid compiled length')
    require(doc['environment'] in ('harbor','district'), 'Unsupported environment. Use a registered set.')
    require(isinstance(doc['title'], str) and doc['title'].strip(), 'Give the scene a title')
    require(isinstance(doc['cast'], dict) and doc['cast'], 'Empty cast')
    for key, actor in doc['cast'].items():
        require(isinstance(actor,dict) and set(actor)=={'style','coat','accent'}, 'Invalid actor '+key)
        require(actor['style'] in ('skipper','boy','bowler','scarf'), 'Unknown appearance '+key)
        for color in ('coat','accent'):
            require(re.fullmatch('#[0-9A-Fa-f]{6}', str(actor[color])), 'Use six-digit hex colors')
    shots = doc['shots']
    require(isinstance(shots,list) and shots and all(isinstance(s,dict) for s in shots), 'Need shots')
    require(cuts and cuts[0]==0 and all(type(k) is int for k in cuts) and
            sorted(set(cuts))==cuts and cuts[-1]<frames, 'Invalid cuts')
    starts = [s.get('start') for s in shots]
    require(starts == [f for f in cuts if f<n], 'Shot list must cover the compiled cuts exactly')
    for shot,end in zip(shots,starts[1:]+[n]):
        require(set(shot)==set('start light set actors action expression lens camera move focus caption'.split()),
                'Missing or unknown shot keys')
        start=shot['start']
        require(type(start) is int and start<end, 'Invalid shot start')
        def check(test, reason):
            require(test, f'Shot {start} – {reason}')
        check(shot['light'] in ('day','dusk','night','interior'), 'unknown lighting')
        actions={'boat':('drill','smile','leak'), 'quay':('walk','run','react','lift','idle'), 'bank':('hide',)}
        stage=shot['set']
        sizes={'boat':(1,), 'quay':(1,2), 'bank':(2,)}
        if doc['environment']=='district':
            actions={k:actions['quay'] for k in ('workshop','shed','road','foundry')}
            sizes={k:(1,2) for k in actions}
            check(shot['light']==('interior' if stage in ('workshop','shed') else 'day'), 'lighting incompatible with set')
        else:
            check(shot['light']!='interior','exterior light required')
        check(isinstance(stage,str) and stage in actions and shot['action'] in actions[stage], 'unknown set or action')
        actors=shot['actors']
        check(isinstance(actors,list) and len(actors) in sizes[stage] and
              all(isinstance(k,str) and k in doc['cast'] for k in actors) and len(set(actors))==len(actors),
              'invalid cast assignment')
        check(shot['expression'] in ('focused','surprise','doubt','smile'), 'unknown expression')
        check(shot['lens'] in ('portrait','wide','insert') and shot['focus'] in ('face','bit','reveal'), 'unknown lens or target')
        check(shot['focus']!='bit' or stage=='boat', 'focus target missing')
        check(shot['focus']!='reveal' or stage=='bank', 'background actor missing')
        cam=shot['camera']
        check(isinstance(cam,list) and len(cam)==2 and all(isinstance(p,list) and len(p)==6 and
              all(number(v) for v in p) and p[2]>p[5]+.04 for p in cam), 'invalid camera endpoints')
        move=shot['move']
        check(isinstance(move,list) and len(move)==2 and all(type(i) is int for i in move) and
              start<=move[0]<move[1]<end, 'move outside shot')
        check(type(shot['caption']) is int and 0<=shot['caption']<=1790,'caption outside canvas')


def protected(frames,environment='harbor'):
    registry=json.loads((ROOT/'core.json').read_text())
    actual={str(p.relative_to(ROOT)):digest(p.read_bytes()) for p in [*SRC.glob('*'),*(ROOT/'district').glob('*'),ROOT/'probes.mjs'] if p.is_file()}
    require(actual==registry,'Installed V2 engine differs from its release manifest')
    result={p.name:p.read_bytes() for p in SRC.glob('*') if p.is_file()}
    if environment=='district':
        result.update({p.name:p.read_bytes() for p in (ROOT/'district').glob('*') if p.is_file()})
    result['index.tsx']=result['index.tsx'].replace(b'durationInFrames={1800}',f'durationInFrames={{{frames}}}'.encode())
    return result


def verify_core(frames):
    files=protected(frames,json.loads(Path('episode.json').read_text()).get('environment','harbor'))
    allowed=set(files)|{'words.json','voice.json','scene.json'}
    extra=[str(p) for p in Path('src').rglob('*') if p.is_file() and str(p.relative_to('src')) not in allowed]
    require(not extra, f'Unregistered V2 sources {extra}')
    for name,data in files.items():
        path=Path('src')/name
        require(path.is_file() and not path.is_symlink() and path.read_bytes()==data,
                'Protected module changed: '+name)
    return {name:digest(data) for name,data in files.items()}


def initialize(frames,environment='harbor'):
    Path('src').mkdir()
    for name,data in protected(frames,environment).items():
        (Path('src')/name).write_bytes(data)
    seed=json.loads((ROOT/'ferryman.json').read_text())
    seed.update(environment=environment,title='New story',frames=frames,shots=[])
    PLAN.write_bytes(canonical(seed))


def compile_scene(frames, check=False):
    core=verify_core(frames)
    require(PLAN.is_file(), 'Write scene.json before compiling')
    doc=json.loads(PLAN.read_text())
    require(doc.get('environment')==json.loads(Path('episode.json').read_text()).get('environment','harbor'), 'Wrong environment pack')
    validate(doc,frames,json.loads(Path('cuts.json').read_text()))
    data=canonical(doc)
    generated=Path('src/scene.json')
    # Probe the locked implementation in the skill, never arbitrary job code.
    raw=subprocess.check_output(['node',str(ROOT/'probes.mjs'),str(PLAN.resolve())],text=True)
    stats=json.loads(raw)
    require(len(stats)==doc['frames'] and all(r['frame']==i for i,r in enumerate(stats)), 'Probe gap')
    lock={'version':2,'scene':digest(data),'core':core,'physics':digest(canonical(stats))}
    fp=io.StringIO(newline='')
    out=csv.DictWriter(fp,fieldnames=list(stats[0]))
    out.writeheader()
    out.writerows(stats)
    if check:
        require(Path('physics.csv').is_file() and Path('physics.csv').read_bytes()==fp.getvalue().encode(),
                'Probe data changed. Run compile.')
        require(generated.is_file() and generated.read_bytes()==data and Path('engine-lock.json').is_file()
                and json.loads(Path('engine-lock.json').read_text())==lock, 'Recompile the changed scene')
    else:
        generated.write_bytes(data)
        Path('engine-lock.json').write_bytes(canonical(lock))
        Path('physics.csv').write_bytes(fp.getvalue().encode())
    return doc


def verify_opening(plan, sample):
    before=json.loads((Path(sample['folder'])/'scene.json').read_text())
    count=sample['sample']
    for field in ['environment','version']:
        require(before[field]==plan[field], 'Approved environment changed')
    require(before['shots']==[s for s in plan['shots'] if s['start']<count], 'Approved shots changed')
    for shot in before['shots']:
        for actor in shot['actors']:
            require(before['cast'][actor]==plan['cast'][actor], 'Approved actor changed')
