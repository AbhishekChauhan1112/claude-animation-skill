"""Final film at a higher resolution, in pieces that survive an interruption. Run it again to continue.
usage: hires.py JOB LABEL [--width 1440] [--piece 128]
Needs an approved sample and a compiled scene. To correct one passage, delete its files in passes/LABEL/pieces and run again.
The result is not a sealed receipt: review every frame of it as WORKFLOW.md asks before handing it over."""
import argparse,json,os,shutil,subprocess,sys
from pathlib import Path
from stills import browser,bundle
import engine

def length(job):
    """A film that was retimed is as long as its warp table. Otherwise it is as long as its scene."""
    scene=json.loads((job/'scene.json').read_text())
    warp=next((s['state']['warp'] for s in scene['shots'] if 'warp' in s.get('state',{})),None)
    return len(warp) if warp else scene['frames']

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('job',type=Path);p.add_argument('label');p.add_argument('--width',type=int,default=1440);p.add_argument('--piece',type=int,default=128)
    a=p.parse_args();job=a.job.resolve();os.chdir(job)
    engine.require(Path('approval.json').is_file(),'The user approves a sample before the full film is rendered')
    engine.require(a.label.replace('-','').replace('_','').isalnum() and a.width%2==0 and a.piece>1,'Check label, width and piece')
    total=json.loads(Path('episode.json').read_text())['frames'];engine.compile_scene(total,check=True)
    n=length(job);out=Path('passes')/a.label;store=out/'pieces';store.mkdir(parents=True,exist_ok=True)
    key=json.dumps(dict(plan=engine.digest(Path('scene.json').read_bytes()),words=engine.digest(Path('src/words.json').read_bytes()),code=engine.verify_core(total),width=a.width,piece=a.piece),sort_keys=True)
    mark=store/'made-from.json'
    engine.require(not mark.is_file() or mark.read_text()==key,'The scene changed since these pieces were drawn. Use a new label, or delete the changed pieces and made-from.json.')
    if not mark.is_file():
        shutil.rmtree(out/'bundle',ignore_errors=True);mark.write_text(key)
    site=bundle(job,out/'bundle');names=[]
    for start in range(0,n,a.piece):
        part=store/f'{start:05}.mp4'
        if not part.is_file():
            temp=store/'partial.mp4'
            subprocess.run(['node_modules/.bin/remotion','render',site,'Episode',str(temp),f'--frames={start}-{min(n,start+a.piece)-1}',f'--scale={a.width/1080}','--muted','--crf=11','--image-format=png',*browser()],check=True)
            temp.replace(part)
        names.append(part);print('piece',part.name,flush=True)
    (store/'list.txt').write_text(''.join(f"file '{q.name}'\n" for q in names))
    run=lambda *k:subprocess.run(['ffmpeg','-nostdin','-v','error','-y',*map(str,k)],check=True)
    raw,film=out/'raw.mp4',out/'movie.mp4'
    run('-f','concat','-safe',0,'-i',store/'list.txt','-i','public/voice.wav','-i','public/foley.wav','-filter_complex',
        '[1:a]apad[v];[2:a]volume=.8,apad[f];[v][f]amix=inputs=2:normalize=0,aformat=channel_layouts=stereo[a]','-map','0:v:0','-map','[a]','-c:v','copy','-c:a','aac','-b:a','320k','-t',n/30,raw)
    film.unlink(missing_ok=True)
    subprocess.run([sys.executable,str(Path(__file__).with_name('master.py')),str(raw),str(film),str(n)],check=True)
    raw.unlink();print(film,n,'frames',round(n/30,2),'seconds')

if __name__=='__main__':main()
