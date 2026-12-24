// Motion for the island pack. Plain numbers only, shared by the renderer, the probes and the foley script.
export const U=1/690,GY=1600,CX=550
// The wooden pier of the base and the stone quay in Australia: height of the planks and their extent
export const PIER={y:1.15,w:2.6,z0:-13,z1:7},QUAY={y:1.6,z0:0,z1:9}
export const build={digger:{b:142,h:318},docker:{b:122,h:328},pilot:{b:124,h:326},boss:{b:148,h:314},captain:{b:142,h:326},sailor:{b:118,h:326},sailor2:{b:126,h:318}}
const {sin,cos,PI,min,max,round,hypot,atan2,sqrt}=Math
export const robed=()=>false
export const clamp=(x,a=0,b=1)=>min(b,max(a,x)),lerp=(a,b,t)=>a+(b-a)*t
export const ease=t=>{t=clamp(t);return t*t*(3-2*t)}
const mix=(a,b,t)=>a.map((v,i)=>lerp(v,b[i],t))
const rand=n=>{const x=sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)}
// Arrival with a small settle past the pose
const settle=t=>{if(t<=0)return 0;if(t>=1.6)return 1;const c=min(1,t);return c<1?1.06*ease(c):1+.06*cos((t-1)/.6*PI/2)**2}
export function lens(s,f){
 const t=ease((f-s.move[0])/(s.move[1]-s.move[0])),c=mix(s.camera[0],s.camera[1],t),q=mix(s.focus[0],s.focus[1],t)
 // state.mount: the camera flies along with the aircraft, its numbers are distances from it
 if(s.state?.mount){const p=planeAt(s,f);for(let i=0;i<3;i++){c[i]+=p[i];c[i+3]+=p[i];q[i]+=p[i]}}
 const eye=c.slice(0,3),aim=c.slice(3)
 // Hand-held drift of a few millimetres keeps a locked shot alive
 const w=.014;eye[0]+=w*sin(f*.043+s.start);eye[1]+=w*.7*sin(f*.031+1+s.start)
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
const lateral=st=>(0.075)*st.k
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
 const hip=[CX+(still?breath*.8:0),1222+bob-v.up]
 const pts=F.map((q,i)=>{const c=card([q.x,q.y,q.z]);return [still?c[0]+(still&&!w.n?(i?14:-14):0):c[0],c[1]-q.lift*52-q.raise,0,0]})
 if(still&&w.n&&Math.abs(side)>.35)pts.forEach((q,i)=>{q[0]=hip[0]+(i?52:-52)})
 const face=Math.abs(side)>.35?(side>0?1:-1):v.look<0?-1:1
 pts.forEach((p,i)=>{p[2]=Math.abs(side)>.35?face:(i?1:-1);p[3]=F[i].lift*(Math.abs(side)>.35?face*.45:0)-(F[i].raise>4?.25*p[2]:0)})
 const swing=walking?sin(PI*ph)*42:0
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
// ---- the ship under the island. Bow at +z, waterline at y 0. The sea shader is built from the same numbers.
export const HULL={L:14,B:2.7,stern:.16,sw:.70,bow:.58,bp:2.3}
export const DECK=1.75
export const half=z=>{const u=(z+HULL.L)/(2*HULL.L);if(u<=0||u>=1)return 0;return HULL.B*(u<HULL.stern?HULL.sw+(1-HULL.sw)*sin(u/HULL.stern*PI/2):1)*(u>HULL.bow?1-((u-HULL.bow)/(1-HULL.bow))**HULL.bp:1)}
export const sheer=z=>DECK+.75*max(0,(z-5)/9)**2+.18*max(0,(-z-8)/6)**2
// Hull half width at height y. It narrows toward the water, most of all at the bow.
export const side=(z,y)=>half(z)*(1-(.10+.34*max(0,z/HULL.L)**2)*(1-clamp(y/sheer(z),-.4,1)))
// Palms on deck: [x, z, height, lean, turn]. The first one is the tallest and catches the scarf.
export const PALMS=[[.35,-1.6,8.6,.9,.6],[-1.0,3.4,6.6,1.0,2.6],[1.1,5.6,5.6,1.1,5.2],[-.7,-5.0,6.9,1.1,3.7],[.9,-8.0,5.7,1.0,.9],[-.3,8.6,5.0,.9,1.9],[-1.2,-10.6,4.7,1.0,4.3],[1.3,1.2,6.0,1.2,.1],[.2,-12.3,3.7,.8,5.6],[-1.4,.4,5.4,1.2,3.1]]
// Where the scarf hangs: over the bend of a frond of the tallest palm
export const SNAG=[0.827,0.479,0.566]
export const crown=([x,z,h,l,t])=>[x+l*cos(t),sheer(z)-.2+h,z+l*sin(t)]
// ---- the sea of the story, laid out for the view the pilot has: u is distance ahead, v is to the right.
export const VIEW=[.857,.514]
export const at=(u,v)=>[VIEW[0]*u-VIEW[1]*v,VIEW[1]*u+VIEW[0]*v]
export const ISLES=[[42,-13,6],[42,13,4.6],[66,-25,5],[66,27,6],[100,-31,7],[100,34,6.5],[132,-9,7.5],[152,25,9],[158,-37,9],[198,4,11],[198,52,10]].map(([u,v,r],i)=>[...at(u,v),r,i+1])
export const EXTRA=[...at(91,2),-.42]
// Paper position of a place at sea, and pixels for one unit of it. Ahead is up.
export const CHART=(x,z)=>{const u=x*VIEW[0]+z*VIEW[1],v=-x*VIEW[1]+z*VIEW[0];return [700+v*10.2,1660-Math.pow(u,.80)*21.5,8.2]}
// ---- keyframed paths. plane: [frame,x,y,z,yaw,pitch,roll], ship: [frame,x,z,yaw]. Smooth through every key.
export function path(keys,f){if(keys.length===1)return keys[0].slice(1)
 let i=0;while(i<keys.length-2&&f>=keys[i+1][0])i++;const a=keys[i],b=keys[i+1],p=keys[i-1]||a,q=keys[i+2]||b,h=b[0]-a[0],t=clamp((f-a[0])/h)
 return a.slice(1).map((v,k)=>{k++;const m=p===a?(b[k]-a[k])/h:(b[k]-p[k])/(b[0]-p[0]),n=q===b?(b[k]-a[k])/h:(q[k]-a[k])/(q[0]-a[0]),u=t*t,w=u*t;return (2*w-3*u+1)*a[k]+(w-2*u+t)*h*m+(3*u-2*w)*b[k]+(w-u)*h*n})}
export const planeAt=(s,f)=>s.state.plane?path(s.state.plane,f):null
export const shipAt=(s,f)=>s.state.ship?path(s.state.ship,f):null
// Turn a point of the aircraft into the world. Order: roll, pitch, yaw.
export function fly(p,q){const [x,y,z,a,b,c]=p,X=q[0]*cos(c)-q[1]*sin(c),Y=q[0]*sin(c)+q[1]*cos(c),y2=Y*cos(b)-q[2]*sin(b),z2=Y*sin(b)+q[2]*cos(b);return [x+X*cos(a)+z2*sin(a),y+y2,z-X*sin(a)+z2*cos(a)]}
export const aboard=(p,q)=>[p[0]+q[0]*cos(p[2])+q[2]*sin(p[2]),q[1],p[1]-q[0]*sin(p[2])+q[2]*cos(p[2])]
// Corners of the aircraft that come closest to anything it passes
// The scarf has one size everywhere: on his neck, in the air and in the tree
export const SCARF=[2.3,.30],NECK=[0,.885,-.74]
export const SPAN=4.1,FLOAT=-1.62,SEAT=[0,.02,-.62]
export const OUTLINE=[[-SPAN,1.55,.9],[SPAN,1.55,.9],[-3.5,-.12,.45],[3.5,-.12,.45],[-1.05,FLOAT,1.9],[1.05,FLOAT,1.9],[-1.05,FLOAT,-1.9],[1.05,FLOAT,-1.9],[0,1.05,-3.3],[0,0,2.35]]
// Smallest distance from the aircraft to the crowns and the jungle roof of the island. Below zero they touch.
export function room(s,f){const p=planeAt(s,f),q=shipAt(s,f);if(!p||!q)return null;let d=99
 for(const o of OUTLINE){const w=fly(p,o),c=cos(q[2]),n=sin(q[2]),x=(w[0]-q[0])*c-(w[2]-q[1])*n,z=(w[0]-q[0])*n+(w[2]-q[1])*c
  for(const t of PALMS){const k=crown(t);d=min(d,hypot(x-k[0],(w[1]-k[1])*1.3,z-k[2])-1.9)}
  if(half(z)>0&&Math.abs(x)<half(z)+.8)d=min(d,w[1]-ROOF(z))}
 return d}
// Top of the leaves. It rises over the bridge, so no steel shows by day.
export const ROOF=z=>sheer(z)+3.1*sqrt(max(0,1-(z/13.6)**2))+2.3*Math.exp(-(((z-3.0)/3.6)**2))
// state.ride lists who sits in the aircraft, state.crew who stands on the ship. Their places are given in its own coordinates.
export const staged=(s,f,eye)=>({list:s.staging.map(st=>{const q=s.state,p=planeAt(s,f),h=shipAt(s,f)
 if(p&&(q.ride||[]).includes(st.id)){const a=fly(p,st.from),u=fly([0,0,0,p[3],p[4],p[5]],[0,1,0]),o=pose({...st,from:a,to:a},f,eye);return {...o,riding:true,bank:atan2(-(u[0]*o.right[0]+u[2]*o.right[2]),u[1])}}
 if(h&&(q.crew||[]).includes(st.id)){const a=aboard(h,st.from),b=aboard(h,st.to);return pose({...st,from:a,to:b},f,eye)}
 return pose(st,f,eye)})})
