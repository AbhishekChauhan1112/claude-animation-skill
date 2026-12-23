"""Copy the finished video unchanged and master its stereo audio to the measured corpus target."""
import subprocess as sp,json,sys
src,dst=sys.argv[1:3]
args=['ffmpeg','-nostdin','-v','info','-i',src]
flt='loudnorm=I=-14:TP=-1.95:LRA=7:print_format=json'
def measure(f):
 r=sp.run(args+['-vn','-af',f,'-f','null','-'],capture_output=True,text=True,check=True)
 return json.loads(r.stderr[r.stderr.rfind('{'):r.stderr.rfind('}')+1])
d=measure(flt)
for k,v in [('measured_I','input_i'),('measured_TP','input_tp'),('measured_LRA','input_lra'),('measured_thresh','input_thresh'),('offset','target_offset')]:
 flt+=':'+k+'='+d[v]
sp.run(args+['-map','0:v:0','-map','0:a:0','-af',flt+':linear=true,aresample=48000,asetpts=N/SR/TB,apad,atrim=end_sample='+str(int(sys.argv[3])*1600),'-ar','48000','-c:v','copy','-c:a','aac','-b:a','256k','-video_track_timescale','30','-movflags','+faststart',dst],check=True)
