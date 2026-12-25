// Motion for the palace pack. Plain numbers only, shared by the renderer, the probes and the foley script.
export const U=1/690,GY=1600,CX=550
export const build={taster:{b:114,h:318},emperor:{b:132,h:328},prince:{b:106,h:326},heir:{b:112,h:326},guard:{b:126,h:330},guard2:{b:126,h:330},alch:{b:110,h:318}}
const {sin,cos,PI,min,max,round,hypot,atan2,sqrt}=Math
export const robed=r=>['emperor','prince','heir','alch'].includes(r)
export const clamp=(x,a=0,b=1)=>min(b,max(a,x)),lerp=(a,b,t)=>a+(b-a)*t
export const ease=t=>{t=clamp(t);return t*t*(3-2*t)}
const mix=(a,b,t)=>a.map((v,i)=>lerp(v,b[i],t))
const rand=n=>{const x=sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)}
// Arrival with a small settle past the pose
const settle=t=>{if(t<=0)return 0;if(t>=1.6)return 1;const c=min(1,t);return c<1?1.06*ease(c):1+.06*cos((t-1)/.6*PI/2)**2}
export function lens(s,f){
 const t=ease((f-s.move[0])/(s.move[1]-s.move[0])),c=mix(s.camera[0],s.camera[1],t),q=mix(s.focus[0],s.focus[1],t)
 const eye=c.slice(0,3),aim=c.slice(3)
 // Hand-held drift of a few millimetres keeps a locked shot alive
 const w=.014;eye[0]+=w*sin(f*.043+s.start);eye[1]+=w*.7*sin(f*.031+1+s.start)
 // state.shake = [frame, size]: a blow that dies away
 const q_=s.state?.shake;if(q_&&f>=q_[0]){const k=q_[1]*Math.exp(-(f-q_[0])*.30)*max(0,1-(f-q_[0])/7);eye[1]+=k*cos((f-q_[0])*2.3);aim[1]+=k*.8*cos((f-q_[0])*2.3);aim[0]+=k*.5*sin((f-q_[0])*1.9)}
 const d=aim.map((v,i)=>v-eye[i]),l=hypot(...d)
 return {eye,aim,fov:lerp(s.fov[0],s.fov[1],t),focus:max(.2,d.reduce((a,v,i)=>a+v/l*(q[i]-eye[i]),0)),aperture:s.aperture}
}
// ---- steps. Feet plant on the floor and stay there until their next swing.
export function gait(st){
 const [a,b]=st.travel,D=hypot(st.to[0]-st.from[0],st.to[2]-st.from[2]),n=D<1e-6?0:max(1,round((b-a)/st.gait))
 return {a,b,D,n,g:n?(b-a)/n:1,dir:D<1e-6?[0,0,1]:[(st.to[0]-st.from[0])/D,0,(st.to[2]-st.from[2])/D]}
}
const LAND=.82
export function plants(st){const w=gait(st),L=w.D/(w.n||1);return Array.from({length:w.n},(_,i)=>{const d=min(w.D,(i+1.45)*L),e=(i%2?1:-1)*lateral(st);return {f:Math.ceil(w.a+(i+LAND)*w.g-1e-9),side:i%2,x:st.from[0]+w.dir[0]*d+w.dir[2]*e,z:st.from[2]+w.dir[2]*d-w.dir[0]*e}})}
const lateral=st=>(robed(st.role)?.055:.075)*st.k
function feet(st,f){
 const w=gait(st),L=w.D/(w.n||1),e=lateral(st),out=[]
 for(const side of [0,1]){
  let d=0,lift=0,id=-1
  for(let i=side;i<w.n;i+=2){const t=(f-w.a-i*w.g)/w.g,to=min(w.D,(i+1.45)*L);if(t>=LAND){d=to;id=i}else if(t>0){const u=ease(t/LAND);d=lerp(d,to,u);lift=sin(PI*t/LAND);id=-2}}
  const s=side?1:-1
  // A figure that stands still, or stops, ends on two level feet
  out.push({x:st.from[0]+w.dir[0]*d+w.dir[2]*e*s*(w.n?1:1),y:place(st,f)[1],z:st.from[2]+w.dir[2]*d-w.dir[0]*e*s,lift,id})
 }
 return out
}
const REST={h0:[-168,-40],h1:[172,-44],e:[.24,-.24],tilt:0,head:0,look:0,up:0,f0:[0,0,0],f1:[0,0,0],osc:[0,0,0],prop:0,down:0,lean:0,lit:1}
function keyed(st,f){
 let v={...REST},mood='wary',since=1e3
 st.keys.forEach((k,i)=>{const t=i?settle((f-k.at)/k.d):1;for(const n in REST)if(k[n]!==undefined)v[n]=Array.isArray(REST[n])?mix(v[n],k[n],t):lerp(v[n],k[n],t);if(k.mood&&(!i||f>=k.at+1)){if(k.mood!==mood)since=f-k.at;mood=k.mood}})
 return {...v,mood,since}
}
export function place(st,f){const w=gait(st),t=w.n?clamp((f-w.a)/(w.b-w.a)):0,rise=ease((f-st.travel[0])/(st.travel[1]-st.travel[0]));return [lerp(st.from[0],st.to[0],t),lerp(st.from[1],st.to[1],w.n?t:rise),lerp(st.from[2],st.to[2],t)]}
export function pose(st,f,eye){
 const pos=place(st,f),w=gait(st),walking=w.n>0&&f>=w.a&&f<w.b,v=keyed(st,f),K=U*st.k,ph=walking?(f-w.a)/w.g:0
 const yaw=atan2(eye[0]-pos[0],eye[2]-pos[2]),right=[cos(yaw),0,-sin(yaw)],n=[sin(yaw),0,cos(yaw)]
 const side=w.D>0?w.dir[0]*right[0]+w.dir[2]*right[2]:0,b=build[st.role]||{b:120,h:300}
 // Project a floor point through the lens onto the figure's card
 const card=q=>{const a=(pos[0]-eye[0])*n[0]+(pos[2]-eye[2])*n[2],c=(q[0]-eye[0])*n[0]+(q[2]-eye[2])*n[2],t=a/c,p=q.map((x,i)=>eye[i]+(x-eye[i])*t);return [CX+((p[0]-pos[0])*right[0]+(p[2]-pos[2])*right[2])/K,GY-(p[1]-pos[1])/K,t]}
 const world=q=>[pos[0]+right[0]*(q[0]-CX)*K,pos[1]+(GY-q[1])*K,pos[2]+right[2]*(q[0]-CX)*K]
 // Seen from ahead, the left leg on screen is the other foot
 const both=feet(st,f);if(Math.abs(side)<=.35&&w.dir[2]*right[0]-w.dir[0]*right[2]<0)both.reverse()
 const F=both.map((q,i)=>{const o=i?v.f1:v.f0;return {...q,x:q.x+o[0],z:q.z+o[2],lift:q.lift,raise:o[1]}})
 const still=!walking,breath=sin(f*.085+st.seed),bob=walking?-9*Math.abs(sin(PI*ph)):breath*1.6
 const hip=[CX+(still?breath*.8:0),1222+(robed(st.role)?-24:0)+bob-v.up]
 const pts=F.map((q,i)=>{const c=card([q.x,q.y,q.z]);return [still||robed(st.role)?c[0]+(still&&!w.n?(i?14:-14):0):c[0],c[1]-q.lift*(robed(st.role)?20:52)-q.raise,0,0]})
 if(still&&w.n&&Math.abs(side)>.35)pts.forEach((q,i)=>{q[0]=hip[0]+(i?52:-52)})
 const face=Math.abs(side)>.35?(side>0?1:-1):v.look<0?-1:1
 pts.forEach((p,i)=>{p[2]=Math.abs(side)>.35?face:(i?1:-1);p[3]=F[i].lift*(Math.abs(side)>.35?face*.45:0)-(F[i].raise>4?.25*p[2]:0)})
 const swing=walking?sin(PI*ph)*(robed(st.role)?10:42):0
 const osc=v.osc[2]?[v.osc[0]*sin(2*PI*f/v.osc[2]),v.osc[1]*cos(2*PI*f/v.osc[2])]:[0,0]
 const tilt=v.tilt+(walking?.022*sin(PI*ph)+side*.05:.004*breath),lag=walking?.03*sin(PI*ph-.7):.010*sin(f*.061+st.seed*2)
 const hands=[[hip[0]+v.h0[0]+swing*(st.hold?0:1),hip[1]+v.h0[1]],[hip[0]+v.h1[0]+swing*(st.hold?0:1)+osc[0],hip[1]+v.h1[1]+osc[1]]]
 // Blinks come from the seed, and never cover the first frames of a new expression
 const beat=74+round(rand(st.seed)*46),q=(f+round(rand(st.seed+7)*beat))%beat,blink=v.since>9&&q<6?[.55,1,1,.85,.45,.15][Math.floor(q)]:0
 const drift=.10*sin(f*.027+st.seed*3)
 const p={role:st.role,pos,yaw,right,n,K,hip,tilt,head:tilt*.4+v.head+lag,look:clamp(v.look+(Math.abs(v.look)<.8?drift:0),-1,1),face,mood:v.mood,blink,pop:max(0,1-v.since/7),hands,elbow:v.e,feet:pts,ground:F,back:st.back,front:st.front,open:st.open,prop:st.prop,turnProp:v.prop,sway:walking?sin(PI*ph)*15:breath*1.5,side,walking}
 // Legs are lines of fixed length. The knee takes up what the foot does not reach.
 p.knee=pts.map((q,i)=>{const o=[hip[0]+(i?1:-1)*b.b*.4,hip[1]+34],d=hypot(q[0]-o[0],q[1]-14-o[1]),r=max(1,338/d);return (Math.abs(side)>.35?-face:(i?-1:1))*min(.42,.5*sqrt(r*r-1)*.9)})
 p.world=world;p.card=card;p.v=v;p.id=st.id;p.down=v.down;p.lean=v.lean;p.lit=v.lit;p.sling=walking?.13*sin(PI*ph-.9):.03*sin(f*.07+st.seed);p.handWorld=i=>world(p.hands[i]);p.headWorld=world([hip[0]+(-b.h-122)*-sin(tilt),hip[1]+(-b.h-122)*cos(tilt)])
 return p
}
export function screen(q,c,ratio=.5625){ // normalised frame position, 0 to 1 from the top left
 const sub=(a,b)=>a.map((v,i)=>v-b[i]),dot=(a,b)=>a.reduce((t,v,i)=>t+v*b[i],0),z=sub(c.aim,c.eye),l=hypot(...z).valueOf(),k=z.map(v=>v/l)
 const rl=hypot(k[0],k[2]),r=[-k[2]/rl,0,k[0]/rl],u=[r[1]*k[2]-r[2]*k[1],r[2]*k[0]-r[0]*k[2],r[0]*k[1]-r[1]*k[0]],d=sub(q,c.eye),D=dot(d,k),h=Math.tan(c.fov*PI/360)
 return [.5+dot(d,r)/(D*h*ratio)/2,.5-dot(d,u)/(D*h)/2,D]
}
// ---- the hall. Every place that two drawings share is written once.
export const STEP=.16,TOP=.76,TABLE={x:1.18,z0:-.34,z1:.62}       // platform height, table surface, half width and depth
export const BOX=[.60,TOP,.24],CUP=[.86,TOP,.30],THRONE=[.36,STEP,-.78]
export const COLS=[1.40,3.3],ROWS=[2.6,-1.30,-3.9],BEAM=3.02      // columns and the underside of the beams
// Prison bars: distance from the back wall, half width of the door, and its hinge angle. state.door = [first frame, last frame] of the swing shut
export const BARS=1.6,DOOR=.44,doorAt=(s,f)=>{const d=s.state.door;if(!d)return 0;const t=clamp((f-d[0])/(d[1]-d[0]));return 1.55*(1-t*t*t)+(f>d[1]?.03*Math.exp(-(f-d[1])*.5)*Math.abs(sin((f-d[1])*1.3)):0)}
// The crown leaves his head and comes down on the roast duck. state.crown = [leaves, lands]
export const PERCH=[-.355,TOP+.205,.13]
export function crownAt(s,f){const c=s.state.crown;if(!c||f<c[0])return null;const t=c[1]>c[0]?clamp((f-c[0])/(c[1]-c[0])):1,A=[.50,1.52,-.55],k=f-c[1],p=PERCH.map((v,i)=>A[i]+(v-A[i])*t);p[1]+=.62*4*t*(1-t)*.72
 const b=k>0&&k<9?.055*sin(PI*k/9):0;p[1]+=b;return {p,turn:t<1?-2*PI*(1-t)-.10*t:-.10+(k<34?.16*Math.exp(-k*.12)*sin(k*.75):0),sway:k>=0?26*Math.exp(-k*.09)*cos(k*.6):18*sin(f*.9)}}
// A state value is a number, or [first frame, from, last frame, to]
export const over=(v,f,d=0)=>v===undefined?d:Array.isArray(v)?v[1]+(v[3]-v[1])*ease((f-v[0])/(v[2]-v[0])):v
// The drop: [frame, x, z, radius, gap]. gap opens it into two halves round the rice and closes again
export const GRAINS=[.735,.468]
export function dropAt(s,f){const K=s.state.drop;if(!K)return null;let i=0;while(i<K.length-2&&f>=K[i+1][0])i++;const a=K[i],b=K[min(i+1,K.length-1)],t=b[0]>a[0]?clamp((f-a[0])/(b[0]-a[0])):0,u=i===K.length-2?ease(.5+t*.5)*2-1:t,v=k=>a[k]+(b[k]-a[k])*u,g=v(4);return f<K[0][0]?null:{x:v(1),z:v(2),r:v(3),gap:g,roll:min(1,abs_(b[1]-a[1])/(b[0]-a[0]||1)*160*(i===K.length-2?1-u:1))}}
const abs_=Math.abs
// The crown sinks onto the new emperor. state.coronet = [first frame, last frame]
export function coronetAt(s,f){const c=s.state.coronet;if(!c||f>=c[1])return null;const t=clamp((f-c[0])/(c[1]-c[0]));return {p:[.452,1.505+.62*(1-t)*(1-t*.3),-.54],turn:.05*sin(f*.3)*(1-t),sway:12*sin(f*.35)}}
export const staged=(s,f,eye)=>({list:s.staging.map(st=>pose(st,f,eye))})
