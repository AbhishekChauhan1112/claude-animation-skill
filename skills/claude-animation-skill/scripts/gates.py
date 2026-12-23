"""Evidence for animation reviews. Uses files in the current job only."""
import csv
import hashlib
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
REF = ROOT.parent / 'claude-animation-check/references'
LOCK = ('script.txt', 'cuts.json', 'beats.md', 'public/voice.wav', 'src/words.json',
        'src/voice.json', 'alignment.json', 'voice-state.json', 'package.json',
        'public/Lato-Black.ttf', 'episode.json')
SHOT = ('acting', 'contact', 'material_light', 'camera_focus', 'caption_sound', 'change_retest')
LISTEN = ('narration', 'sync_foley', 'pronunciation', 'clue_and_payoff')


def require(test, why):
    if not test:
        raise SystemExit(why)


def sha(path):
    with Path(path).open('rb') as stream:
        return hashlib.file_digest(stream, 'sha256').hexdigest()


def read(path):
    require(Path(path).is_file(), f'Missing {path}')
    return json.loads(Path(path).read_text())


def write(path, data):
    Path(path).write_text(json.dumps(data, indent=2, ensure_ascii=False) + '\n')


def rows(path):
    with Path(path).open(newline='') as stream:
        yield from csv.DictReader(stream)


def folder(label):
    require(re.fullmatch('[a-zA-Z0-9_-]+', label or ''), 'Invalid pass name')
    return Path('passes') / label


def index():
    return {r['id']: int(r['frame']) for r in rows(ROOT/'assets/reference_frames/index.csv')}


def inputs():
    files = set(map(Path, LOCK))
    for name in ('src', 'public'):
        files.update(p for p in Path(name).rglob('*') if p.is_file())
    files.update(p for p in [Path('package-lock.json'), Path('engine-lock.json'), Path('physics.csv'), Path('scene.json'), *Path('.').glob('remotion.config.*')] if p.is_file())
    return {str(p): sha(p) for p in sorted(files)}


def preflight(n):
    for path in LOCK:
        require(Path(path).is_file() and Path(path).stat().st_size, f'Missing {path}')
    require(Path('beats.md').read_text().strip(), 'Write shot and sound plan')
    entry = Path('src/Episode.tsx').read_text()
    require(entry != (ROOT/'assets/Episode.tsx').read_text(), 'Replace the starter scene')
    source = '\n'.join(p.read_text() for p in Path('src').rglob('*')
                       if p.suffix in ('.ts', '.tsx', '.js', '.jsx', '.mjs'))
    require(re.search(r'(?m)^\s*<ThreeCanvas\b',entry) and '<Lens' in entry and
            '</ThreeCanvas>' in entry and not re.search(r"<canvas\b",source),
            'Keep a direct ThreeCanvas and Lens for every frame. Use canvas textures inside WebGL.')
    require('Replace with original blocking' not in entry,
            'Remove the demonstration blocking')
    require('voice.wav' in source and '<Audio' in source and 'words' in source, 'Wire narration and captions')
    require(any(p.name != 'voice.wav' and p.name in source for p in Path('public').rglob('*.wav')),
            'Wire synced local WAV effects')
    cuts = read('cuts.json')
    require(cuts and all(type(i) is int for i in cuts) and cuts[0] == 0 and
            cuts == sorted(set(cuts)) and cuts[-1] < n, 'Invalid shot starts')
    return inputs()


def verify_tables(q, count, cuts):
    report = read(q/'check.json')
    require(report.get('sha256') == sha(q.parent/'movie.mp4') and report.get('frames') == count
            and report.get('missing') == 0 and report.get('repeated_adjacent') == 0
            and report.get('reference_pairs') == count*20 and report.get('reference_frames') == 38110,
            'Movie, frame count, duplicates or comparison mismatch')
    tables = {}
    for name in ('frames', 'features'):
        data = list(rows(q/(name+'.csv')))
        require([int(r['frame']) for r in data] == list(range(count)), f'{name} has gaps')
        tables[name] = data
    crc = [r['bgr_crc32'] for r in tables['frames']]
    require(all(a != b for a,b in zip(crc,crc[1:])), 'Adjacent repeated image')
    refs = {r['id']:int(r['target_N']) for r in rows(REF/'verified.csv')}
    require(len(refs)==20 and set(refs)==set(index()) and sum(refs.values())==38110, 'Reference set mismatch')
    for name, inverse in [('by-render',False), ('by-reference',True)]:
        seen = set()
        for r in rows(q/(name+'.csv')):
            key = r['reference']
            require(key in refs, 'Unknown source')
            m = refs[key]
            i,j = int(r['frame']),int(r['source_frame'])
            require(0<=i<count and 0<=j<m, 'Index outside timeline')
            u,v,l,h = (j,i,m,count) if inverse else (i,j,count,m)
            require((key,u) not in seen and v == (2*u+1)*h//(2*l), 'Repeated or misaligned pair')
            seen.add((key,u))
        require(len(seen)==(38110 if inverse else count*20), f'Incomplete {name}')
    events = list(rows(q/'events.csv'))
    ids = {int(r['frame']) for r in events}
    require(len(ids)==len(events)==report['event_frames'] and set(cuts+[count-1]) <= ids
            and ids <= set(range(count)), 'Missing or invalid events')
    for i in ids:
        require((q/'events'/f'{i:06}.png').is_file(), f'Missing event {i}')
    return tables['frames'], events


def sheets(count):
    return [f'{kind}-{i:04}.jpg' for kind,step in [('all',100),('dense',150)]
            for i in range((count+step-1)//step)]


def fields(keys):
    return {k:'' for k in keys}


def template(count, cuts):
    return dict(sheets=fields(sheets(count)), audio=fields(LISTEN),
                anchors={k:dict(reference_frame=v,render_frame=None,observation='') for k,v in index().items()},
                shots=[dict(start=i,end=j,**fields(SHOT)) for i,j in zip(cuts,cuts[1:]+[count])],
                edit='', remaining_blockers=[], verdict='PENDING')


def note(value):
    return isinstance(value,str) and value.strip().lower() not in {
        '', 'pass', 'pending', 'todo', 'done', 'ok', 'n/a', 'yes', 'checked', 'none', '-'}


def validate(form,count,cuts,events,final):
    for section,keys in [('sheets',sheets(count)),('audio',LISTEN)]:
        require(all(note(form[section].get(key)) for key in keys), f'Incomplete {section}')
    require(all(note(r['note']) for r in events), 'Review every event pair and annotate events.csv')
    observations = set()
    for key,frame in index().items():
        row = form['anchors'].get(key,{})
        i = row.get('render_frame')
        require(row.get('reference_frame')==frame and type(i) is int and 0<=i<count
                and note(row.get('observation')), f'Compare reference {key}')
        observations.add(row['observation'].strip())
    require(len(observations)==20, 'Write individual reference observations')
    require(len(form['shots'])==len(cuts), 'Shot count differs')
    for row,i,j in zip(form['shots'],cuts,cuts[1:]+[count]):
        require((row['start'],row['end'])==(i,j) and all(note(row.get(k)) for k in SHOT),
                f'Incomplete shot {i}–{j-1}')
    require(note(form['edit']), 'Record the actual edit and result')
    if final:
        require(note(form.get('opening_comparison')) and note(form.get('style_continuity')),
                'Review prefix differences and full style continuity')
    require(form['verdict'] in ('REVISE','PASS'), 'Choose REVISE or PASS')
    if form['verdict']=='PASS':
        require(form['remaining_blockers']==[], 'Unresolved issues')


def snapshot(p):
    files = [p/'movie.mp4',p/'manifest.json', *sorted((p/'qa').rglob('*'))]
    if (p/'scene.json').exists():
        files.append(p/'scene.json')
    if (p/'approval.json').exists():
        files.append(p/'approval.json')
    return {str(f.relative_to(p)):sha(f) for f in files if f.is_file()}


def receipt(label):
    p = folder(label)
    data = read(p/'receipt.json')
    require(data['evidence']==snapshot(p), f'Changed reviewed evidence in {label}')
    return data


def series(labels, count, locked):
    images, designs = set(), set()
    require(len(labels)==len(set(labels)) and len(labels)>=3, 'Need three distinct reviewed passes')
    for label in labels:
        data = receipt(label)
        m = read(folder(label)/'manifest.json')
        require(m['kind']=='sample' and m['count']==count and m['locked']==locked,
                'Use one sample length, timing and narration for calibration')
        images.add(data['pictures'])
        designs.add(data['design'])
    require(len(images)==len(designs)==len(labels), 'Repeated visuals or unchanged design')
    require(data['verdict']=='PASS', 'Latest calibration needs revision')


def prefix(p,label,count):
    import cv2
    left = cv2.VideoCapture(str(folder(label)/'movie.mp4'))
    right = cv2.VideoCapture(str(p/'movie.mp4'))
    try:
        with (p/'qa/prefix.csv').open('w',newline='') as fp:
            out=csv.writer(fp)
            out.writerow(['frame','mean_absolute_channel_delta','max_channel_delta'])
            for i in range(count):
                ok,a=left.read()
                ok2,b=right.read()
                require(ok and ok2 and a.shape==b.shape, 'Missing opening frame')
                diff=cv2.absdiff(a,b)
                out.writerow([i,float(diff.mean()),int(diff.max())])
    finally:
        left.release()
        right.release()


def prepare(p,kind,count,files):
    import statistics
    require(inputs()==files,'Inputs changed while rendering')
    cuts=[k for k in read('cuts.json') if k<count]
    q=p/'qa'
    form=template(count,cuts)
    if kind=='full':
        sample=read('sample.json')
        prefix(p,Path(sample['folder']).name,sample['sample'])
        form.update(opening_comparison='',style_continuity='')
    data=list(rows(q/'frames.csv'))
    ranges=list(rows(q/'ranges.csv'))
    with (q/'shot-metrics.csv').open('w',newline='') as h:
        out=csv.writer(h)
        out.writerow(['start','end_exclusive','metric','median','ref_p50','below_p10','above_p90'])
        for shot in form['shots']:
            i,j=shot['start'],shot['end']
            for r in ranges:
                k=r['metric']
                values=[float(x[k]) for x in data[i:j] if x[k]]
                if values:
                    out.writerow([i,j,k,statistics.median(values),r['ref_p50'],
                                  sum(v<float(r['ref_p10']) for v in values),
                                  sum(v>float(r['ref_p90']) for v in values)])
    write(q/'inspection.json',form)
    immutable={str(f.relative_to(q)):sha(f) for f in q.rglob('*')
               if f.is_file() and f.name not in ('events.csv','inspection.json','review.md')}
    event_keys=[[r[k] for k in ('frame','candidates','crop_x','crop_y')] for r in rows(q/'events.csv')]
    write(p/'manifest.json',dict(kind=kind,count=count,inputs=files,immutable=immutable,event_keys=event_keys,
                                 locked={f:files[f] for f in LOCK},cuts=cuts,
                                 movie=sha(p/'movie.mp4')))
    print('Internal render. Complete',q/'inspection.json','and review.md and events.csv before sealing.')


def seal(label):
    p=folder(label)
    q=p/'qa'
    require(not (p/'receipt.json').exists(),'Already reviewed. Use a fresh label.')
    m=read(p/'manifest.json')
    require(inputs()==m['inputs'] and sha(p/'movie.mp4')==m['movie'],'Stale artwork, audio or movie')
    count=m['count']
    require(all((q/k).is_file() and sha(q/k)==v for k,v in m['immutable'].items()),
            'Generated measurements, crops or sheets changed')
    data,events=verify_tables(q,count,m['cuts'])
    require([[r[k] for k in ('frame','candidates','crop_x','crop_y')] for r in events]==m['event_keys'],
            'Edit only the note column in events.csv')
    for name in sheets(count)+['ranges.csv','shot-metrics.csv']:
        require((q/name).is_file() and (q/name).stat().st_size, f'Missing {name}')
    form=read(q/'inspection.json')
    final=m['kind']=='full'
    validate(form,count,m['cuts'],events,final)
    log=read(q/'anchors.json')
    for key in index():
        require(log.get(key)==[form['anchors'][key]['render_frame'],sha(q/'anchors'/(key+'.png'))],
                'Stale native pair. Run compare again.')
    if final:
        require([int(r['frame']) for r in rows(q/'prefix.csv')]==list(range(read('sample.json')['sample'])),
                'Missing opening comparison')
    lines=(q/'review.md').read_text().strip().splitlines()
    require(len(lines)>1 and lines[-1]==form['verdict'],'Review and verdict disagree')
    write(p/'receipt.json',dict(verdict=form['verdict'],**identity(m['inputs'],data),
                                evidence=snapshot(p)))
    print(label,form['verdict'],'review recorded. This is not user approval.')


def compare(label):
    """Build actual, native, action-matched visual pairs before review."""
    import cv2
    import numpy as np
    p=folder(label)
    m=read(p/'manifest.json')
    q=p/'qa'
    require(not (p/'receipt.json').exists() and sha(p/'movie.mp4')==m['movie'],'Stale or sealed pass')
    picks=read(q/'inspection.json')['anchors']
    source=ROOT/'assets/reference_frames'
    captures={}
    for r in rows(source/'index.csv'):
        i=picks[r['id']]['render_frame']
        require(type(i) is int and 0<=i<m['count'], 'Choose a render_frame for every anchor')
        captures.setdefault(i,[]).append(r)
    directory=q/'anchors'
    directory.mkdir(exist_ok=True)
    v=cv2.VideoCapture(str(p/'movie.mp4'))
    import zlib
    log={}
    try:
        for i in range(max(captures)+1):
            require(v.grab(), 'Incomplete video')
            if i not in captures:
                continue
            ok,draft=v.retrieve()
            require(ok and draft.shape==(1920,1080,3),'Wrong raster')
            for r in captures[i]:
                ref=cv2.imread(str(source/r['file']))
                require(ref is not None and zlib.crc32(ref)==int(r['bgr_crc32']),'Reference changed')
                path=directory/(r['id']+'.png')
                require(cv2.imwrite(str(path),np.hstack((ref,draft))),'Image write failed')
                log[r['id']]=[i,sha(path)]
    finally:
        v.release()
    write(q/'anchors.json',log)
    print('Inspect all native pairs in',directory)


def identity(files,data):
    design={k:v for k,v in files.items() if k=='src/scene.json' or (k.startswith('src/') and not k.endswith('.json'))}
    pictures=hashlib.sha256(','.join(r['bgr_crc32'] for r in data).encode()).hexdigest()
    return dict(pictures=pictures,design=hashlib.sha256(json.dumps(design,sort_keys=True).encode()).hexdigest())
