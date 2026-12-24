"""Make a finished film shorter without cutting anything: voice, picture, captions and sound move together.
usage: retime.py JOB SECONDS [--pauses .6] [--gaps .7] [--tail .76]
Pauses between phrases shrink to --pauses of their length, gaps over a second to --gaps, the ending after the last word to --tail.
The voice takes up the rest at constant pitch. Writes public/voice.wav, src/words.json, src/voice.json and voice/warp.json, and puts the
warp table into scene.json. The originals are kept in voice/before-retime. Foley scripts map their times through voice/warp.json."""
import argparse,json,re,shutil,subprocess,wave
from pathlib import Path
import numpy as np
SR,FPS=48000,30
REFERENCE=(188,236) # words a minute in the 20 reference films

def knots(pauses,length,speech_end,target,pause=.6,gap=.7,tail=.76):
    """Old and new times in seconds at the edges of every pause, and the tempo the speech needs."""
    inner=[(s,d) for s,d in pauses if s>.02 and s+d<speech_end-.02]
    new=[d*(gap if d>1 else pause) for _,d in inner];rest=(length-speech_end)*tail
    spoken=speech_end-sum(d for _,d in inner);room=target-sum(new)-rest
    if room<=0:raise SystemExit('Nothing is left for the speech. Choose a longer film.')
    tempo=spoken/room;old,out,t=[0.],[0.],0.
    for (s,d),n in zip(inner,new):
        t+=(s-old[-1])/tempo;old.append(s);out.append(t);t+=n;old.append(s+d);out.append(t)
    t+=(speech_end-old[-1])/tempo;old+= [speech_end,length];out+= [t,t+rest]
    return np.array(old),np.array(out),tempo

def smooth(old,out,sigma=8):
    """For every new frame, the old frame to draw. Smoothed, so the camera never jolts, and never backwards."""
    n=int(round(out[-1]*FPS));at=np.interp(np.arange(n),out*FPS,old*FPS);r=3*sigma
    pad=np.r_[at[0]-(at[1]-at[0])*np.arange(r,0,-1),at,at[-1]+(at[-1]-at[-2])*np.arange(1,r+1)]
    g=np.exp(-.5*(np.arange(-r,r+1)/sigma)**2);s=np.convolve(pad,g/g.sum(),'valid')
    s=np.clip(np.maximum.accumulate(s),0,old[-1]*FPS-1);s[0]=0;return s

def move_words(words,old,out):
    p=0;moved=[]
    for text,a,b in words:
        a,b=(int(round(float(np.interp(k,old*FPS,out*FPS)))) for k in (a,b));a=max(a,p);b=max(b,a+1);p=b;moved.append([text,a,b])
    return moved

def read(path):
    with wave.open(str(path)) as f:
        if (f.getframerate(),f.getnchannels(),f.getsampwidth())!=(SR,1,2):raise SystemExit('Need the 48 kHz mono narration made by episode.py voice')
        return np.frombuffer(f.readframes(f.getnframes()),'<i2').astype(float)

def write(path,x):
    with wave.open(str(path),'wb') as f:f.setnchannels(1);f.setsampwidth(2);f.setframerate(SR);f.writeframes(np.clip(x,-32767,32767).astype('<i2').tobytes())

def main():
    p=argparse.ArgumentParser(description=__doc__);p.add_argument('job',type=Path);p.add_argument('seconds',type=float)
    for k,v in (('pauses',.6),('gaps',.7),('tail',.76)):p.add_argument('--'+k,type=float,default=v)
    a=p.parse_args();import os,episode,hires;os.chdir(a.job)
    scene=episode.load('scene.json');first=scene['shots'][0]
    if 'state' not in first:raise SystemExit('This environment has no warp support. Use a pack with state, such as railway.')
    frames=hires.length(Path('.'));keep=Path('voice/before-retime')
    if keep.exists():raise SystemExit('Already retimed once. Restore voice/before-retime first, so the voice is not stretched twice.')
    words=episode.load('src/words.json');end=words[-1][2]/FPS;length=frames/FPS
    if a.seconds>=length:raise SystemExit(f'The film already runs {length:.1f} seconds')
    x=read('public/voice.wav')[:frames*SR//FPS];x=np.pad(x,(0,frames*SR//FPS-len(x)))
    log=subprocess.run(['ffmpeg','-hide_banner','-i','public/voice.wav','-af','silencedetect=noise=-38dB:d=0.12','-f','null','-'],capture_output=True,text=True).stderr
    pauses=[(float(b)-float(d),float(d)) for b,d in re.findall(r'silence_end: ([\d.]+) \| silence_duration: ([\d.]+)',log)]
    old,out,tempo=knots(pauses,length,end,a.seconds,a.pauses,a.gaps,a.tail)
    # Cut every pause to its new length, measured before the tempo change
    fade=int(.008*SR);y=x[:int(old[1]*SR)].copy()
    def soft(u,v):
        r=np.linspace(0,1,fade);u[-fade:]*=1-r;v=v.copy();v[:fade]*=r;return u,v
    for i in range(1,len(old)-2,2):
        gap=np.zeros(max(1,int(round((out[i+1]-out[i])*tempo*SR))));y,nxt=soft(y,x[int(old[i+1]*SR):int(old[i+2]*SR)]);y=np.concatenate([y,gap,nxt])
    keep.mkdir(parents=True)
    for f in ('public/voice.wav','src/words.json','src/voice.json','scene.json','voice-state.json','alignment.json'):
        if Path(f).is_file():shutil.copy(f,keep/f.replace('/','-'))
    write(keep/'cut.wav',y);made=keep/'fast.wav'
    for effect in (f'rubberband=tempo={tempo}:formant=preserved',f'atempo={tempo}'):
        if subprocess.run(['ffmpeg','-v','error','-y','-i',str(keep/'cut.wav'),'-af',effect+',alimiter=limit=.95','-ar',str(SR),'-ac','1','-c:a','pcm_s16le',str(made)],capture_output=True).returncode==0:break
    else:raise SystemExit('FFmpeg could not change the tempo')
    table=smooth(old,out)
    if 'warp' in first['state']:table=np.interp(table,np.arange(frames),first['state']['warp'])
    n=len(table);z=read(made)[:n*SR//FPS];z=np.pad(z,(0,n*SR//FPS-len(z)));write('public/voice.wav',z);moved=move_words(words,old,out);table=[round(float(k),3) for k in table]
    first['state']['warp']=table;Path('scene.json').write_text(json.dumps(scene,indent=1));Path('voice/warp.json').write_text(json.dumps(table));Path('src/words.json').write_text(json.dumps(moved,ensure_ascii=False))
    N=episode.load('episode.json')['frames'];r=np.sqrt(np.mean(np.pad(z,(0,max(0,N*SR//FPS-len(z))))[:N*SR//FPS].reshape(N,-1)**2,axis=1));Path('src/voice.json').write_text(json.dumps((r/r.max()).tolist()))
    state=episode.load('voice-state.json');state['audio']=episode.digest('public/voice.wav');episode.save('voice-state.json',state);episode.save('alignment.json',episode.digest('public/voice.wav'))
    pace=round(len(moved)/((moved[-1][2]/FPS-sum(d for d in np.diff(out)[1:-1:2] if d>1))/60));v=np.diff(table)
    print(f'{n} frames, {n/FPS:.2f} seconds. Voice {tempo:.2f} times faster, about {pace} words a minute (references {REFERENCE[0]}-{REFERENCE[1]}).')
    if pace>REFERENCE[1]:print('Above the reference range. Cutting a sentence keeps the story clearer than speaking faster.')
    print(f'Picture speed {v.min():.2f} to {v.max():.2f}. Compile, rebuild foley.wav through voice/warp.json, transcribe the new voice, then check stills at every cut.')

if __name__=='__main__':main()
