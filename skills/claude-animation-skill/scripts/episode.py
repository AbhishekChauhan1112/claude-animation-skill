"""Create a fresh episode and run local narration, review and delivery stages."""
import argparse, hashlib, json, os, re, shutil, subprocess, sys, tempfile, wave
from pathlib import Path

HERE = Path(__file__).resolve().parents[1]
FILM = HERE/'assets/film'
CHECK = HERE.parent/'claude-animation-check/scripts/check.py'

def run(*args):
    subprocess.run(list(map(str,args)),check=True)

def save(path,data):
    Path(path).write_text(json.dumps(data,indent=2,ensure_ascii=False))

def load(path):
    return json.loads(Path(path).read_text())

def digest(path):
    with Path(path).open('rb') as stream:
        return hashlib.file_digest(stream,'sha256').hexdigest()

def need(ok, message):
    if not ok:
        raise SystemExit(message)

def init(seconds):
    n=round(seconds*30)
    need(n>2,'Choose a positive duration with room for a sample')
    save('episode.json',dict(frames=n))
    package=load(FILM/'package.json')
    package['name']='episode'
    del package['scripts']['render']
    save('package.json',package)
    shutil.copytree(FILM/'src','src',ignore=shutil.ignore_patterns('Gatehouse.tsx','*.json'))
    Path('public').mkdir()
    shutil.copy(FILM/'public/Lato-Black.ttf','public')
    shutil.copy(FILM/'Lato-license.txt','.')
    root=(FILM/'src/index.tsx').read_text().replace('Gatehouse','Episode').replace('{615}','{'+str(n)+'}')
    Path('src/index.tsx').write_text(root)
    shutil.copy(HERE/'assets/Episode.tsx','src')
    Path('script.txt').touch()
    save('cuts.json',[0])
    print(n,'frames. Write script.txt and replace starter blocking in src/Episode.tsx.')

def cloud(text,out):
    import http.client
    voice=os.getenv('ELEVENLABS_VOICE_ID','')
    key=os.getenv('ELEVENLABS_API_KEY')
    need(key and re.fullmatch('[a-zA-Z0-9_-]+',voice),'Missing credentials. Keep local narration.')
    client=http.client.HTTPSConnection('api.elevenlabs.io',timeout=90)
    try:
        client.request('POST','/v1/text-to-speech/'+voice,json.dumps(dict(text=text,model_id='eleven_multilingual_v2')),
                       {'xi-api-key':key,'Content-Type':'application/json','Accept':'audio/mpeg'})
        response=client.getresponse()
        need(response.status==200,f'Voice service returned {response.status}. Keep local narration.')
        out.write_bytes(response.read())
    finally:
        client.close()

def narration(a,n):
    text=Path('script.txt').read_text().strip()
    need(text,'Write the original script first')
    with tempfile.TemporaryDirectory(dir='.') as tmp:
        src=Path(tmp)/'voice.wav'
        if a.elevenlabs:
            need(a.cloud_consent,'Explicit permission for this final narration required')
            approved(n)
            src=src.with_suffix('.mp3')
            cloud(text,src)
        elif a.wav:
            src=a.wav
        elif a.espeak:
            subprocess.run(
                [shutil.which('espeak-ng') or 'espeak','-w',str(src),'--stdin'],input=text,text=True,check=True)
        else:
            try:
                from piper_tts import PiperVoice,SynthesisConfig
            except ImportError:
                from piper import PiperVoice,SynthesisConfig
            voice=PiperVoice.load(str(a.model))
            with wave.open(str(src),'wb') as fp:
                voice.synthesize_wav(text,fp,syn_config=SynthesisConfig(length_scale=a.scale))
        dst=Path(tmp)/'audio.wav'
        run('ffmpeg','-nostdin','-v','error','-i',src,'-ar',48000,'-ac',1,'-c:a','pcm_s16le',dst)
        with wave.open(str(dst)) as fp:
            samples=fp.getnframes()
        print('Narration seconds',samples/48000)
        need(0<samples<=1600*n,'Revise pacing or copy. No audio was replaced.')
        dst.replace('public/voice.wav')
        save('voice-state.json',dict(script=digest('script.txt'),audio=digest('public/voice.wav'),
                                     provider='elevenlabs' if a.elevenlabs else 'local'))

def align(a,n):
    import numpy as np
    from faster_whisper import WhisperModel
    model=WhisperModel(a.asr,device='cpu',compute_type='int8',local_files_only=a.offline)
    pcm=subprocess.check_output(['ffmpeg','-v','error','-i','public/voice.wav','-ar','16000','-f','f32le','-'])
    segments,_=model.transcribe(np.frombuffer(pcm,dtype='<f4').copy(),word_timestamps=True)
    words=[dict(word=w.word,start=w.start,end=w.end,probability=w.probability) for s in segments for w in s.words]
    need(words,'No speech detected')
    save('asr.json',words)
    save('src/words.json',[[w['word'].strip(),round(w['start']*30),round(w['end']*30)] for w in words])
    with wave.open('public/voice.wav','rb') as fp:
        audio=np.frombuffer(fp.readframes(fp.getnframes()),'<i2').astype(float)
    rms=np.sqrt(np.mean(np.pad(audio,(0,n*1600-len(audio))).reshape(n,1600)**2,axis=1))
    need(rms.max()>0,'Silent narration')
    save('src/voice.json',(rms/rms.max()).tolist())
    save('alignment.json',digest('public/voice.wav'))
    print('Verify every cue against script.txt and audio before rendering.')

def verify_cues(n):
    cues=load('src/words.json')
    need(cues and len(load('src/voice.json'))==n,'Missing timing')
    previous=0
    for word,start,end in cues:
        need(word.strip() and isinstance(start,int) and isinstance(end,int) and
             previous<=start<end<=n,f'Check timing for {word!r}')
        previous=end
    normalize=lambda text: ''.join(c for c in text.casefold() if c.isalnum())
    need(normalize(' '.join(c[0] for c in cues))==normalize(Path('script.txt').read_text()),
         'Caption wording differs from script.txt. Verify ASR against audio and repair src/words.json.')

def inspect_sample(n):
    meta=load('sample.json')
    report=load(Path(meta['folder'])/'qa/check.json')
    need(meta['frames']==n and meta['script']==digest('script.txt') and
         report['sha256']==digest(Path(meta['folder'])/'movie.mp4') and report['missing']==0 and
         report['frames']==meta['sample'] and report['reference_pairs']==20*meta['sample'],'Stale sample')
    notes=Path(meta['folder'])/'qa/review.md'
    need(notes.is_file() and notes.read_text().strip(),'Complete visual review first')
    need(notes.read_text().splitlines()[-1].strip()=='PASS','Review has not passed')
    return dict(meta=meta,movie=report['sha256'],review=digest(notes))

def approved(n):
    need(Path('approval.json').exists() and load('approval.json')==inspect_sample(n),'Obtain approval for this sample first')

def render(a,n):
    sample=a.command=='sample'
    if sample:
        need(a.frames and 1<a.frames<n,'Choose a shorter sample in frames')
    else:
        approved(n)
    count=a.frames if sample else n
    state=load('voice-state.json')
    need(state['script']==digest('script.txt') and state['audio']==digest('public/voice.wav')==load('alignment.json'),'Refresh narration and alignment')
    verify_cues(n)
    if not sample:
        need(state==load('sample.json')['voice'],'Check a new sample after changing narration')
    cuts=load('cuts.json')
    need(cuts and cuts[0]==0 and sorted(set(cuts))==cuts and cuts[-1]<n,'Check cuts.json')
    folder=Path('passes')/a.label
    need(re.fullmatch('[A-Za-z0-9_-]+',a.label),'Use a fresh simple pass name')
    folder.mkdir(parents=True)
    raw=folder/'raw.mp4'
    final=folder/'movie.mp4'
    run('node_modules/.bin/remotion','render','src/index.tsx','Episode',raw,'--frames=0-'+str(count-1),
        '--gl=swangle','--concurrency=3','--crf=11','--image-format=png','--timeout=120000')
    run(sys.executable,HERE/'scripts/master.py',raw,final,count)
    run(sys.executable,CHECK,final,folder/'qa',count,'--cuts',*[k for k in cuts if k<count])
    if sample:
        save('sample.json',dict(folder=str(folder),sample=count,frames=n,script=digest('script.txt'),voice=state))

def main():
    p=argparse.ArgumentParser()
    p.add_argument('command',choices=['init','voice','align','sample','approve','full'])
    p.add_argument('job',type=Path)
    p.add_argument('--seconds',type=float,default=0)
    g=p.add_mutually_exclusive_group()
    g.add_argument('--model',type=Path)
    g.add_argument('--wav',type=Path)
    g.add_argument('--espeak',action='store_true')
    g.add_argument('--elevenlabs',action='store_true')
    p.add_argument('--cloud-consent',action='store_true')
    p.add_argument('--sample-approved',action='store_true')
    p.add_argument('--scale',type=float,default=1)
    p.add_argument('--asr',default='small.en')
    p.add_argument('--offline',action='store_true')
    p.add_argument('--frames',type=int)
    p.add_argument('--label',default='v1')
    a=p.parse_args()
    if a.model:a.model=a.model.resolve()
    if a.wav:a.wav=a.wav.resolve()
    if a.command=='init':
        need(a.seconds>0,'Supply --seconds')
        a.job.mkdir(parents=True)
        os.chdir(a.job)
        return init(a.seconds)
    os.chdir(a.job)
    n=load('episode.json')['frames']
    if a.command=='voice':
        need(a.model or a.espeak or a.wav or a.elevenlabs,'Specify a Piper --model or local fallback')
        narration(a,n)
    elif a.command=='align':align(a,n)
    elif a.command=='approve':
        need(a.sample_approved,'Explicit sample approval required')
        save('approval.json',inspect_sample(n))
    else:render(a,n)

if __name__=='__main__':main()
