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
# A pack is a folder with its own pack.json, probes and components. Only these three files come from src.
PACKS = tuple(sorted(p.parent.name for p in ROOT.glob('*/pack.json')))
PACK_BASE = ('Lens.tsx','paint.ts','index.tsx')
PACK_TOOLS = ('probes.mjs','pack.json')


def require(value, message):
    if not value:
        raise SystemExit(message)


def digest(data):
    return hashlib.sha256(data).hexdigest()


def canonical(doc):
    return (json.dumps(doc, indent=2, ensure_ascii=False, allow_nan=False) + '\n').encode()


def number(x):
    return type(x) in (float, int) and math.isfinite(x)


def pack_rules(name):
    return dict(json.loads((ROOT/name/'pack.json').read_text()),name=name)


def railway_state(shot, q, check, vector):
    """The train, soot, ribbon, water and cloth of the railway pack."""
    check('train' not in q or vector(q['train'],4) and q['train'][0]<q['train'][2], 'invalid train')
    check('sun' not in q or vector(q['sun'],3), 'invalid sun')
    check((shot['set']=='vale')==('front' in q) and ('front' not in q or vector(q['front'],4) and q['front'][0]<q['front'][2]), 'the valley needs a moving train')
    check('hush' not in q or shot['set']=='car' and vector(q['hush'],2) and q['hush'][0]<q['hush'][1], 'invalid darkness')
    check('lantern' not in q or vector(q['lantern'],3), 'invalid lantern')
    check('wet' not in q or vector(q['wet'],4) and q['wet'][0]<q['wet'][1] and .4<=q['wet'][2]<q['wet'][3]<=1, 'invalid water')
    check('puddle' not in q or vector(q['puddle'],5) and q['puddle'][2]<q['puddle'][3], 'invalid puddle')
    cloth=q.get('cloth',{})
    check(isinstance(cloth,dict) and set(cloth)<={'ripple','lamps','lift','push','lean'} and all(vector(cloth[k],n) for k,n in (('ripple',3),('lamps',2),('lift',2),('push',2)) if k in cloth), 'invalid cloth')
    check(shot['set']=='fork' or not {'wet','bare','cloth','puddle','steam'}&set(q), 'water and cloth belong to the fork')
    check('ribbon' not in q or number(q['ribbon']) and shot['set']=='mouth', 'invalid ribbon')
    check(number(q.get('soot',1)) and 0<=q.get('soot',1)<=1, 'invalid soot')


def island_state(shot, q, check, vector):
    """Flight and sailing paths, islands, eyes and the chart of the island pack."""
    for name,n in (('plane',7),('ship',4),('loose',4)):
        if name in q:
            keys=q[name]
            check(isinstance(keys,list) and keys and all(vector(k,n) for k in keys) and all(a[0]<b[0] for a,b in zip(keys,keys[1:])), 'invalid '+name)
    check('isles' not in q or q['isles']=='all' or isinstance(q['isles'],list) and len(q['isles'])<=14 and all(vector(p,4) and p[2]>0 for p in q['isles']), 'invalid islands')
    for name in ('speed','shake','chain','veil','spin'):
        check(name not in q or number(q[name]) or vector(q[name],4) and q[name][0]<q[name][2], 'invalid '+name)
    check(isinstance(q.get('ride',[]),list) and set(q.get('ride',[]))<=set(shot['actors']), 'nobody of that name to fly')
    check(not {'ride','mount','wing','wash'}&set(q) or 'plane' in q, 'an aircraft is needed')
    check((shot['set']=='lap')==('lap' in q), 'the chart belongs to the lap')
    check('bare' not in q or isinstance(q['bare'],list) and all(vector(b,2) or vector(b,3) for b in q['bare']), 'invalid opening in the jungle')


def palace_state(shot, q, check, vector):
    """The table, the box, the mercury and the cell door of the palace pack."""
    hall={'box','crack','stick','swing','pick','crown','gone','grab','pill','drop','trail','grains','coronet','aura'}&set(q)
    check(shot['set']=='hall' or not hall, 'the table belongs to the hall')
    check(shot['set']=='cell' or not {'door','dawn','bars'}&set(q), 'bars and dawn belong to the cell')
    check('box' not in q or number(q['box']) or vector(q['box'],4) and q['box'][0]<q['box'][2], 'invalid box')
    for name in ('door','dawn','coronet'):
        check(name not in q or vector(q[name],2) and q[name][0]<q[name][1], 'invalid '+name)
    check('door' not in q or q.get('bars'), 'a door needs its bars')
    check('crown' not in q or vector(q['crown'],2) and q['crown'][0]<=q['crown'][1], 'invalid crown')
    check('shake' not in q or vector(q['shake'],2), 'invalid shake')
    check('pill' not in q or vector(q['pill'],3), 'invalid pill')
    check('aura' not in q or vector(q['aura'],3), 'invalid smoke')
    check('gone' not in q or isinstance(q['gone'],list) and len(q['gone'])<=9 and all(number(v) for v in q['gone']), 'nine pills at most')
    def path(keys, n):
        return isinstance(keys,list) and len(keys)>1 and all(vector(k,n) for k in keys) and all(a[0]<b[0] for a,b in zip(keys,keys[1:]))
    check('drop' not in q or path(q['drop'],5), 'invalid drop')
    check('pick' not in q or isinstance(q['pick'],dict) and path(q['pick'].get('keys'),5) and isinstance(q['pick'].get('food'),list) and all(len(k)==3 and k[2] in ('duck','fish','bun') for k in q['pick']['food']), 'invalid chopsticks')
    check('grab' not in q or isinstance(q['grab'],dict) and path(q['grab'].get('keys'),4) and number(q['grab'].get('take')), 'invalid hand')


def skyline_state(shot, q, check, vector):
    """The needle, the lid, the race, the trucks and the things on the roof of the skyline pack."""
    def track(k):
        return isinstance(k,list) and len(k)>0 and all(vector(v,2) for v in k) and all(a[0]<b[0] for a,b in zip(k,k[1:]))
    homes=dict(terrace={'banner','nobanner','table','camera','cork','pole'},race={'grow'},office={'tear'},street={'truck','truck2'},dome={'stack'},paper={'land'})
    for home,names in homes.items():
        check(shot['set']==home or not names&set(q), f'{", ".join(sorted(names))} belong to the {home}')
    check('rise' not in q or number(q['rise']) or track(q['rise']), 'invalid needle')
    for name in ('open','pole'):
        check(name not in q or number(q[name]) or vector(q[name],4) and q[name][0]<q[name][2], 'invalid '+name)
    for name,n in (('stage',4),('banner',3),('table',3),('camera',4),('shake',2),('lid',2),('airship',6),('birds',2),('spark',4)):
        check(name not in q or vector(q[name],n), 'invalid '+name)
    for name in ('crane','truck','truck2'):
        check(name not in q or track(q[name]), 'invalid '+name)
    for name in ('seed','tear','rule','white','land'):
        check(name not in q or number(q[name]), 'invalid '+name)
    check('pop' not in q or vector(q['pop'],4) or vector(q['pop'],5), 'invalid flash')
    check('cork' not in q or isinstance(q['cork'],list) and len(q['cork'])==3 and number(q['cork'][0]) and all(vector(v,3) for v in q['cork'][1:]), 'invalid cork')
    check('stack' not in q or isinstance(q['stack'],list) and len(q['stack'])<=5 and all(number(v) for v in q['stack']), 'five sections at most')
    check('grow' not in q or isinstance(q['grow'],dict) and set(q['grow'])<={'will','craig'} and all(track(v) for v in q['grow'].values()), 'invalid floors')
    check('party' not in q or isinstance(q['party'],list) and all(vector(v,3) for v in q['party']), 'invalid fireworks')


def watergate_state(shot, q, check, vector):
    """The door and its tape, torches, papers on the table, burger, office lights and flying machines of the watergate pack."""
    def track(k,n):
        return isinstance(k,list) and len(k)>0 and all(vector(v,n) for v in k) and all(a[0]<b[0] for a,b in zip(k,k[1:]))
    def amount(v):
        return number(v) or vector(v,4) and v[0]<v[2] or track(v,2)
    def frames(v,most):
        return isinstance(v,list) and 0<len(v)<=most and all(number(x) for x in v) and v==sorted(v)
    def only(v,names):
        return isinstance(v,dict) and set(v)<=set(names.split())
    homes=dict(garage={'open','beam','spot','glove','toss','level','second'},office={'dark','frost','palm','dim','lampPower','peek'},diner={'burger'},stairs={'first'},field={'fly'},lawn={'rotor'},lobby={'time'})
    for home,names in homes.items():
        check(shot['set']==home or not names&set(q), f'{", ".join(sorted(names))} belong to the {home}')
    for name in ('open','dark','frost','dim','lampPower','rotor','time'):
        check(name not in q or amount(q[name]), 'invalid '+name)
    for name in ('seed','lit','second','peek','first'):
        check(name not in q or number(q[name]), 'invalid '+name)
    for name,n in (('stage',4),('shake',2),('toss',7)):
        check(name not in q or vector(q[name],n), 'invalid '+name)
    check('level' not in q or isinstance(q['level'],str) and 0<len(q['level'])<4, 'invalid floor name')
    check('flick' not in q or track(q['flick'],2), 'invalid flicker')
    check('spot' not in q or track(q['spot'],5), 'invalid light spot')
    check('fly' not in q or track(q['fly'],5), 'invalid flight')
    check('car' not in q or shot['set'] in ('motel','avenue') and only(q['car'],'x z ry lit') and amount(q['car'].get('x')), 'invalid car')
    check('tape' not in q or shot['set'] in ('garage','lobby') and only(q['tape'],'mode peel drift at off loose hand') and q['tape'].get('mode','side') in ('side','up'), 'invalid tape')
    check('burger' not in q or only(q['burger'],'id bites turn up size') and q['burger'].get('id') in shot['actors'] and amount(q['burger'].get('turn',0)) and ('bites' not in q['burger'] or frames(q['burger']['bites'],2)), 'invalid burger')
    check('lamps' not in q or shot['set'] in ('stairs','office') and isinstance(q['lamps'],list) and all(isinstance(v,list) and len(v)==2 and (v[0] in shot['actors'] or shot['set']=='office' and vector(v[0],3)) and track(v[1],4) for v in q['lamps']), 'invalid torches')
    show=q.get('show',{})
    check(shot['set'] in ('table','lobby') or not show, 'papers lie on the table')
    check(only(show,'off bills deal marks book flip turn finger spot bug log write'), 'unknown thing on the table')
    for name in ('deal','marks'):
        check(name not in show or 'bills' in show and frames(show[name],5) and len(show[name])==5, 'five notes need five frames')
    check('flip' not in show or 'book' in show and vector(show['flip'],2) and show['flip'][0]<show['flip'][1], 'invalid page')
    check('finger' not in show or track(show['finger'],4), 'invalid finger')
    check('spot' not in show or track(show['spot'],4), 'invalid light on the page')
    check('write' not in show or 'log' in show and track(show['write'],2) and all(0<=v[1]<=1 for v in show['write']), 'invalid writing')


def validate_pack(shot, end, cast, rules):
    """Keyframed staging for a self-contained pack. pack.json lists its sets, appearances, moods, props and state keys."""
    start=shot['start']
    def check(test, reason):
        require(test, f'Shot {start} – {reason}')
    def vector(p, n):
        return isinstance(p,list) and len(p)==n and all(number(v) for v in p)
    require(set(shot)==set('start set light actors staging camera move fov aperture focus caption state'.split()), f'Shot {start} – missing or unknown shot keys')
    check(type(start) is int and start<end, 'invalid start')
    check(shot['set'] in rules['sets'] and shot['light'] in rules['sets'][shot['set']], 'unknown set or lighting')
    check(vector(shot['fov'],2) and all(18<=v<=75 for v in shot['fov']), 'fov outside 18-75')
    check(number(shot['aperture']) and 0<=shot['aperture']<=9, 'invalid aperture')
    for key,n in (('camera',6),('focus',3)):
        check(isinstance(shot[key],list) and len(shot[key])==2 and all(vector(p,n) for p in shot[key]), 'invalid '+key)
    move=shot['move']
    check(isinstance(move,list) and len(move)==2 and all(type(i) is int for i in move) and start<=move[0]<move[1]<end, 'move outside shot')
    check(type(shot['caption']) is int and 0<=shot['caption']<=1790, 'caption outside canvas')
    staging=shot['staging']
    check(isinstance(staging,list) and len(staging)<=4, 'invalid staging')
    check(shot['actors']==[a.get('id') for a in staging] and len(set(shot['actors']))==len(staging), 'actors must match staging')
    for a in staging:
        require(set(a)==set('id role from to travel gait k keys seed prop hold back front open crop'.split()), f'Shot {start} – missing or unknown staging keys')
        check(a['id'] in cast and a['role']==cast[a['id']]['style'], 'actor missing from cast')
        check(vector(a['from'],3) and vector(a['to'],3) and number(a['k']) and .4<=a['k']<=1.2, 'invalid path or size')
        check(isinstance(a['travel'],list) and len(a['travel'])==2 and all(type(i) is int for i in a['travel']) and a['travel'][0]<a['travel'][1], 'invalid travel')
        check(type(a['gait']) is int and 5<=a['gait']<=24 and type(a['seed']) is int and a['prop'] in rules['props'], 'invalid gait or prop')
        check(isinstance(a['keys'],list) and a['keys'] and all(isinstance(k,dict) and type(k.get('at')) is int and number(k.get('d')) and k['d']>0 for k in a['keys']), 'invalid keys')
        check([k['at'] for k in a['keys']]==sorted(k['at'] for k in a['keys']), 'keys out of order')
        for k in a['keys']:
            check(set(k)<=set('at d h0 h1 e tilt head look up f0 f1 osc prop down lean lit mood'.split()), 'unknown key field')
            check(k.get('mood','wary') in rules['moods'], 'unknown mood')
        check(all(type(a[k]) is bool for k in ('hold','back','crop')), 'invalid flag')
    q=shot['state']
    check(isinstance(q,dict) and set(q)<=set(rules['state']), 'unknown state')
    check('cutin' not in q or vector(q['cutin'],3), 'invalid second opening')
    warp=q.get('warp',[0,1])
    check(isinstance(warp,list) and len(warp)>1 and all(number(v) and v>=0 for v in warp) and all(b>=a for a,b in zip(warp,warp[1:])), 'film time must not run backwards')
    if rules['name']=='railway':
        railway_state(shot,q,check,vector)
    if rules['name']=='island':
        island_state(shot,q,check,vector)
    if rules['name']=='palace':
        palace_state(shot,q,check,vector)
    if rules['name']=='skyline':
        skyline_state(shot,q,check,vector)
    if rules['name']=='watergate':
        watergate_state(shot,q,check,vector)


def validate(doc, frames, cuts):
    require(isinstance(doc, dict) and doc.get('version') == 2, 'Need a V2 scene document')
    require(set(doc) == {'version','title','frames','cast','shots','environment'}, 'Unknown or missing scene field')
    n = doc['frames']
    require(type(n) is int and 1 < n <= frames, 'Invalid compiled length')
    require(doc['environment'] in ('harbor','district',*PACKS), 'Unsupported environment. Use a registered set.')
    require(isinstance(doc['title'], str) and doc['title'].strip(), 'Give the scene a title')
    require(isinstance(doc['cast'], dict) and doc['cast'], 'Empty cast')
    for key, actor in doc['cast'].items():
        require(isinstance(actor,dict) and set(actor)=={'style','coat','accent'}, 'Invalid actor '+key)
        styles=pack_rules(doc['environment'])['styles'] if doc['environment'] in PACKS else ('skipper','boy','bowler','scarf')
        require(actor['style'] in styles, 'Unknown appearance '+key)
        for color in ('coat','accent'):
            require(re.fullmatch('#[0-9A-Fa-f]{6}', str(actor[color])), 'Use six-digit hex colors')
    shots = doc['shots']
    require(isinstance(shots,list) and shots and all(isinstance(s,dict) for s in shots), 'Need shots')
    require(cuts and cuts[0]==0 and all(type(k) is int for k in cuts) and
            sorted(set(cuts))==cuts and cuts[-1]<frames, 'Invalid cuts')
    starts = [s.get('start') for s in shots]
    require(starts == [f for f in cuts if f<n], 'Shot list must cover the compiled cuts exactly')
    if doc['environment'] in PACKS:
        rules=pack_rules(doc['environment'])
        for shot,end in zip(shots,starts[1:]+[n]):
            validate_pack(shot,end,doc['cast'],rules)
        return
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
    actual={str(p.relative_to(ROOT)):digest(p.read_bytes()) for p in [*SRC.glob('*'),*(ROOT/'district').glob('*'),*(f for k in PACKS for f in (ROOT/k).glob('*')),ROOT/'probes.mjs'] if p.is_file()}
    require(actual==registry,'Installed V2 engine differs from its release manifest')
    result={p.name:p.read_bytes() for p in SRC.glob('*') if p.is_file()}
    if environment in PACKS:
        result={k:result[k] for k in PACK_BASE}
        result.update({p.name:p.read_bytes() for p in (ROOT/environment).glob('*') if p.is_file() and p.name not in PACK_TOOLS})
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
    seed=json.loads((ROOT/(environment+'.json' if environment in PACKS else 'ferryman.json')).read_text())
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
    raw=subprocess.check_output(['node',str(ROOT/(doc['environment']+'/probes.mjs' if doc['environment'] in PACKS else 'probes.mjs')),str(PLAN.resolve())],text=True)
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
