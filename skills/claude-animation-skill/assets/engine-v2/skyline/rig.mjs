// Motion for the skyline pack. Plain numbers only, shared by the renderer, the probes and the foley script.
export const U=1/690,GY=1600,CX=550
export const build={lady:{b:112,h:330},driver:{b:112,h:318},will:{b:106,h:322},craig:{b:140,h:318},photo:{b:112,h:316},worker:{b:124,h:324},worker2:{b:112,h:322}}
const {sin,cos,PI,min,max,round,hypot,atan2,sqrt}=Math
export const robed=r=>false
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
 {const y=crane(s,f);eye[1]+=y;aim[1]+=y;q[1]+=y}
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
 const p={role:st.role,pos,yaw,right,n,K,hip,tilt,head:tilt*.4+v.head+lag,look:clamp(v.look+(Math.abs(v.look)<.8?drift:0),-1,1),face,mood:v.mood,blink,pop:max(0,1-v.since/7),hands,elbow:v.e,feet:pts,ground:F,back:st.back,front:st.front,open:st.open,bust:st.role==='driver',prop:st.prop,turnProp:v.prop,sway:walking?sin(PI*ph)*15:breath*1.5,side,walking}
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
// ---- New York. One unit is about 3.85 feet, so a person is 1.5 units tall. Origin: the ledge of William's tower.
export const GROUND=-190,DECK=0,LEDGE=17,LID=51.6               // street, ledge floor, half width of the ledge, height of the lid (925 feet over the street)
export const ARCH=[[26,17.5],[23.6,25.5],[20.6,32.5],[17.2,38.6],[13.6,43.8],[10,48],[6.6,49.7]] // width and height of each steel arch
export const PERCH=.64                                            // size of the eagles
export const EAGLE=[.7854,2.3562,-.7854,-2.3562]
export const NEEDLE={L:48,r:1.9,out:31.5}                       // the needle: 185 feet long, 121 feet of it above the lid
export const needle=u=>.035+(NEEDLE.r-.035)*(1-u)**.80
export const COLLAR=2.25                                         // inside radius of the round opening
export const FLOOR2=10,TERRACE=12,PEAK={z:6,half:7,h:26,pole:42.2} // the rival: terrace floor above the ledge, its half width, the copper roof, tip of the pole (927 feet)
export const FAR_BANK=[155,FLOOR2,-22],NEAR_BANK=[-17,FLOOR2,150]
export const CLEAR=[[0,0,38],[155,-22,28],[-17,150,28]]
export const over=(v,f,d=0)=>v===undefined?d:Array.isArray(v)?v[1]+(v[3]-v[1])*ease((f-v[0])/(v[2]-v[0])):v
// ---- the race: towers grow one floor at a time under the men who stand on them.
// state.grow = {will:[[frame, floors], ...], craig:[...]}: each floor arrives in five frames with a small bounce
export const FH=3.125
export function level(s,f,who){const g=s.state?.grow?.[who];if(!g)return 0;let v=0;for(const [a,n] of g)v+=n*settle((f-a)/5);return v}
export const roofY=(s,f,who)=>FH*level(s,f,who)
// state.crane = [[frame, dy], ...]: the camera rides up and down on top of its own move
export function crane(s,f){const K=s.state?.crane;if(!K)return 0;if(f<=K[0][0])return K[0][1];for(let i=0;i<K.length-1;i++)if(f<K[i+1][0])return lerp(K[i][1],K[i+1][1],ease((f-K[i][0])/(K[i+1][0]-K[i][0])));return K[K.length-1][1]}
// The lid falls shut and rebounds a little. state.lid = [first frame, frame of the clang]
export function lidAt(s,f){const l=s.state?.lid;if(!l)return null;const t=clamp((f-l[0])/(l[1]-l[0]));return t<1?1-t*t*t:.035*Math.exp(-(f-l[1])*.35)*Math.abs(sin((f-l[1])*.8))}
// Straight-line tracks, [[frame, value], ...]
export function track(K,f){if(f<=K[0][0])return K[0][1];for(let i=0;i<K.length-1;i++)if(f<K[i+1][0])return lerp(K[i][1],K[i+1][1],(f-K[i][0])/(K[i+1][0]-K[i][0]));return K[K.length-1][1]}
export const riseAt=(s,f)=>{const r=s.state?.rise;return r===undefined?null:Array.isArray(r)?track(r,f):r}
export const truckX=(s,f,k='truck')=>track(s.state[k],f)
// The drawing two partners hold. HALF is half its width. state.tear = the frame it gives way
export const HALF=.50
export const staged=(s,f,eye)=>({list:s.staging.map(st=>{const y=s.set==='race'?roofY(s,f,st.role):0;return pose(y?{...st,from:[st.from[0],st.from[1]+y,st.from[2]],to:[st.to[0],st.to[1]+y,st.to[2]]}:st,f,eye)})})
