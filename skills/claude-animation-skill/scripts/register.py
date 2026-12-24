"""Engine developers only: record the hashes of one pack in core.json after an edit, and optionally sync it into a job.
usage: register.py PACK [JOB]. Other packs and the shared engine stay as released. Never run it to excuse an edit made inside a job."""
import hashlib,json,sys
from pathlib import Path
import engine

def register(pack,job=None):
    folder=engine.ROOT/pack
    engine.require((folder/'pack.json').is_file(),f'{pack} is not a pack. Add pack.json, probes.mjs and the components first.')
    path=engine.ROOT/'core.json'
    core={k:v for k,v in json.loads(path.read_text()).items() if not k.startswith(pack+'/')}
    files=[p for p in folder.glob('*') if p.is_file()]
    core.update({pack+'/'+p.name:hashlib.sha256(p.read_bytes()).hexdigest() for p in files})
    path.write_text(json.dumps(dict(sorted(core.items())),indent=2)+'\n')
    if job:
        for p in files:
            if p.name not in engine.PACK_TOOLS:
                (Path(job)/'src'/p.name).write_bytes(p.read_bytes())
    return len(files)

if __name__=='__main__':
    engine.require(len(sys.argv) in (2,3),__doc__)
    print(register(*sys.argv[1:]),'files registered')
