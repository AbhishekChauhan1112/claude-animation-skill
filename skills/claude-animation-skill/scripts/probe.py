"""List every staging fault of a scene in one run: faces cut by the edge, heads too large, stretched limbs, collisions. compile stops at the first.
usage: probe.py JOB"""
import json,re,subprocess,sys,tempfile
from pathlib import Path
import engine

COLLECT="const seen={};let shot_=0;const assert=(ok,text)=>{if(!ok){const k=shot_+text.replace(/at \\d+$/,'').replace(/[-\\d.]+/g,'');(seen[k]??=[]).push(text)}};"

def faults(job):
    name=json.loads((job/'scene.json').read_text())['environment']
    engine.require(name in engine.PACKS,'Only packs with their own probes can be listed. Use compile.')
    source=(engine.ROOT/name/'probes.mjs').read_text()
    changed=re.sub(r"import assert from 'node:assert/strict'",lambda m:COLLECT,source)
    changed=re.sub(r'(c=lens\(s,f\))\n',lambda m:m[1]+';shot_=s.start\n',changed,count=1)
    changed=changed.replace('console.log(JSON.stringify(rows))','console.log(JSON.stringify(Object.values(seen)))')
    engine.require(changed.count('shot_')>2 and 'Object.values(seen)' in changed,'This pack writes its probes in another way')
    with tempfile.TemporaryDirectory() as folder:
        for module in (engine.ROOT/name).glob('*.mjs'):
            (Path(folder)/module.name).write_bytes(module.read_bytes())
        (Path(folder)/'all.mjs').write_text(changed)
        out=subprocess.run(['node',str(Path(folder)/'all.mjs'),str((job/'scene.json').resolve())],capture_output=True,text=True)
    engine.require(out.returncode==0,out.stderr[:800])
    return json.loads(out.stdout)

if __name__=='__main__':
    engine.require(len(sys.argv)==2,__doc__)
    found=faults(Path(sys.argv[1]))
    for f in found:print(f'{len(f)} frames: {f[0]}'+(f' ... {f[-1]}' if len(f)>1 else ''))
    print('No staging faults' if not found else f'{len(found)} kinds of fault')
