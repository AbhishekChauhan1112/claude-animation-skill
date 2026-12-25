// The garage under the Watergate office building: the stairwell door with its lock, the tape, columns, pipes, tubes and parked cars.
import React,{useMemo} from 'react'
import * as T from 'three'
import {Part,stoneMat,metal,once,cement,cmu,relief,plane,project,random,weave,Air} from './matter'
import {sign} from './Paper'
import {Glow,Motes} from './kit'
import {Car} from './Car'
import {Torch,Glove} from './Effects'
import {DOOR,TAPE,CARS,COLS,over,track} from './rig.mjs'
const {PI,sin,cos,min,max,hypot}=Math
// ---- one strip of tape in the coordinates of the door: over the latch edge from face to face, or flat along the edge
const LV=.17 // the lever stands this far above the latch
const HALF=DOOR.t/2+.0016
function strip(mode,peel,to,drift=[0,0,0]){const L=TAPE.face,W=TAPE.wide,X=DOOR.w+.0085,pts:any[]=[]
 // centre line with its outward normal, from the back of the door to the front
 const n=70;if(mode==='up'){for(let i=0;i<=n;i++)pts.push([[X,DOOR.y-.15+.30*i/n,0],[1,0,0]])}
 else{const total=2*L+DOOR.t;for(let i=0;i<=n;i++){const s=total*i/n,r=.007;pts.push(s<L-r?[[DOOR.w-L+s,DOOR.y,-HALF],[0,0,-1]]:s<L+r?[[X-r+r*sin((s-L+r)/(2*r)*PI/2),DOOR.y,-HALF+r-r*cos((s-L+r)/(2*r)*PI/2)],[sin((s-L+r)/(2*r)*PI/2),0,-cos((s-L+r)/(2*r)*PI/2)]]:s<L+DOOR.t-r?[[X,DOOR.y,-HALF+(s-L)],[1,0,0]]:s<L+DOOR.t+r?[[X-r+r*cos((s-L-DOOR.t+r)/(2*r)*PI/2),DOOR.y,HALF-r+r*sin((s-L-DOOR.t+r)/(2*r)*PI/2)],[cos((s-L-DOOR.t+r)/(2*r)*PI/2),0,sin((s-L-DOOR.t+r)/(2*r)*PI/2)]]:[[X-(s-L-DOOR.t),DOOR.y,HALF],[0,0,1]])}}
 if(peel>0){ // the free end leaves the surface at the tear line and runs in one curve to the fingers
  const k=max(1,Math.round(n*(1-peel)));if(hypot(...drift)>1e-4)for(let i=0;i<=k;i++)pts[i]=[pts[i][0].map((v,j)=>v+drift[j]),pts[i][1]];const [p,q]=pts[k],a=pts[max(0,k-1)][0],t=p.map((v,i)=>v-a[i]),l=hypot(...t)||1,D=hypot(...to.map((v,i)=>v-p[i])),c1=p.map((v,i)=>v+t[i]/l*.02+q[i]*D*.35),c2=to.map((v,i)=>v+(i===1?-.10*D:0)-(p[i]-v)*-.15);let last=p
  for(let i=k+1;i<=n;i++){const u=(i-k)/(n-k),w=1-u,x=[0,1,2].map(j=>w*w*w*p[j]+3*w*w*u*c1[j]+3*w*u*u*c2[j]+u*u*u*to[j]),d=x.map((v,j)=>v-last[j]),m=hypot(...d)||1,e=d.map(v=>v/m);last=x;const N=[e[1]*0-e[2]*1+0,0,e[0]];const h=hypot(...N)||1;pts[i]=[x,[-N[0]/h*-1,0,-N[2]/h*-1]]}}
 const r=random(77),P:number[]=[],U:number[]=[],ix:number[]=[],rag=Array.from({length:9},()=>r());for(let i=0;i<=n;i++){const [p,q]=pts[i];for(let j=0;j<=8;j++){const v=(j/8-.5)*W,end=i===0||i===n?(rag[j]-.5)*.012:0,b=.00022*sin(i*.41+j*.8);const nx=pts[min(n,i+1)][0],pv=pts[max(0,i-1)][0],tg=nx.map((c,k)=>c-pv[k]),tl=hypot(...tg)||1,ty=tg[1]/tl,wv=[-ty*tg[0]/tl,1-ty*ty,-ty*tg[2]/tl],wl=hypot(...wv)||1;if(mode==='up')P.push(p[0]+b,p[1]+end,v*.66);else if(peel>0&&i>n*(1-peel))P.push(p[0]+wv[0]/wl*v+(i===n?rag[j]*.012:0),p[1]+wv[1]/wl*v,p[2]+wv[2]/wl*v);else P.push(p[0]+q[0]*b-(i===0||i===n?Math.abs(end)*(q[2]?1:0):0),p[1]+v,p[2]+q[2]*b);U.push(...(mode==='up'?[j/8*1.0,i/n*6]:[i/n*7,j/8*1.4]))}}
 for(let i=0;i<n;i++)for(let j=0;j<8;j++){const a=i*9+j;ix.push(a,a+1,a+9,a+1,a+10,a+9)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setAttribute('color',new T.Float32BufferAttribute(new Array(P.length).fill(1),3));g.setIndex(ix);g.computeVertexNormals();return g}
const tapeMat=(flat)=>once('tapem'+flat,()=>{const w=weave();const m=new T.MeshPhysicalMaterial({color:'#cfd5df',metalness:.42,roughness:.40,normalMap:w.normalMap,normalScale:new T.Vector2(.16,.16),side:T.DoubleSide,envMapIntensity:1.35,clearcoat:.3,clearcoatRoughness:.4});if(flat)m.normalMap=null;return m})
export function Tape({mode='side',peel=0,to=[0,0,0],drift=[0,0,0]}:any){const g=useMemo(()=>strip(mode,peel,to,drift),[mode,peel,...to,...drift]);return <mesh geometry={g} material={tapeMat(mode==='up')} castShadow receiveShadow/>}
// ---- the door leaf. Origin at the hinge on the floor
export function Leaf({label='B-2',tape,to}:any){const {w,h,t,y}=DOOR
 return <group>
  <Part m="paint" scale={.5} share={'leaf'} make={k=>{const c='#e0602c';k.soft([w/2,h/2+.01,0],[w,h-.02,t],c,.006)
   for(const e of [-1,1]){k.soft([w/2,h-.16,e*(t/2+.004)],[w-.18,.012,.008],'#c44f20',.003)}}}/>
  <Part m="nirosta" scale={.7} share="leafsteel" make={k=>{const c='#e6eaf2';for(const e of [-1,1]){k.soft([w/2,.14,e*(t/2+.003)],[w-.06,.22,.006],c,.002);for(let i=0;i<7;i++)for(const v of [.05,.23])k.ball([.07+i*(w-.14)/6,v,e*(t/2+.006)],.006,'#ffffff')}
   // lock plate on the edge, escutcheon, lever and cylinder on both faces
   k.soft([w+.0005,y,0],[.004,.24,.036],'#d9b25e',.001);for(const v of [-.095,.095])k.cyl([w+.003,y+v,0],.007,.007,.004,'#8a6a2a',[0,0,PI/2],12)
   for(const e of [-1,1]){k.soft([w-.075,y+.20,e*(t/2+.006)],[.058,.25,.012],c,.005);k.cyl([w-.075,y+LV,e*(t/2+.03)],.017,.017,.05,'#ffffff',[PI/2,0,0],20);k.cyl([w-.075,y+LV+.095,e*(t/2+.014)],.017,.019,.016,'#e2bd6a',[PI/2,0,0],22);k.box([w-.075,y+LV+.095,e*(t/2+.0225)],[.004,.016,.002],'#2a2230')}}}/>
  <Part m="chrome" share="lever" make={k=>{for(const e of [-1,1]){k.tube([[w-.075,y+LV,e*(t/2+.055)],[w-.10,y+LV,e*(t/2+.062)],[w-.16,y+LV-.002,e*(t/2+.060)],[w-.20,y+LV-.006,e*(t/2+.052)]],.0115,'#f4f6fb',24);k.ball([w-.20,y+LV-.006,e*(t/2+.052)],.0125,'#f4f6fb');k.ball([w-.075,y+LV,e*(t/2+.055)],.015,'#ffffff')}}}/>
  {/* the latch bolt: a brass wedge. Tape keeps it in */}
  <Part key={'bolt'+(tape?'in':'out')} m="brass" share={'bolt'+(tape?'in':'out')} make={k=>{const o=tape?.003:.022;const s=new T.Shape();s.moveTo(0,-.014);s.lineTo(o,-.014);s.lineTo(o*.35,.014);s.lineTo(0,.014);s.closePath();k.add(new T.ExtrudeGeometry(s,{depth:.034,bevelEnabled:false}),[w,y+.017,0],'#ffcf62',[PI/2,0,0])}}/>
  {/* wired glass */}
  <mesh position={[w-.20,1.43,0]}><boxGeometry args={[.17,.56,t+.004]}/><meshPhysicalMaterial color="#2a3a3c" roughness={.08} clearcoat={1} envMapIntensity={1.5}/></mesh>
  <Part m="nirosta" share="lite" make={k=>{for(const e of [-1,1]){for(const q of [-1,1])k.soft([w-.20+q*.095,1.43,e*(t/2+.005)],[.022,.60,.014],'#dfe5ee',.004);for(const q of [-1,1])k.soft([w-.20,1.43+q*.29,e*(t/2+.005)],[.21,.022,.014],'#dfe5ee',.004);for(let i=1;i<7;i++)k.box([w-.285+i*.024,1.43,e*(t/2+.0035)],[.0018,.56,.001],'#aab8bc');for(let i=1;i<22;i++)k.box([w-.20,1.15+i*.0255,e*(t/2+.0035)],[.17,.0018,.001],'#aab8bc')}}}/>
  <mesh position={[.27,1.50,t/2+.004]}><planeGeometry args={[.30,.30]}/><meshStandardMaterial map={sign('st'+label,400,400,'#f4efe2',[['STAIR',200,96,84,'#20232e'],[label,200,214,150,'#c8322c'],['KEEP CLOSED',200,334,50,'#20232e']],{edge:'#20232e',worn:.2})} roughness={.5}/></mesh>
  <Part m="iron" share="hinges" make={k=>{for(const v of [.22,.95,1.68])k.cyl([0,v,t/2+.004],.014,.014,.15,'#8a93a6',[0,0,0],14)}}/>
  {tape&&<Tape {...tape} to={to}/>}
 </group>}
// Steel frame, strike and the closer above
export function Frame(){const {x,w,h}=DOOR;return <><Part m="paint" scale={.6} share="frame" make={k=>{const c='#2b6f6c';for(const e of [-1,1])k.soft([x+w/2+e*(w/2+.055),h/2+.03,.0],[.10,h+.06,.17],c,.008);k.soft([x+w/2,h+.06,.0],[w+.21,.10,.17],c,.008);for(const e of [-1,1])k.soft([x+w/2+e*(w/2+.008),h/2,-.045],[.03,h,.03],c,.004)}}/>
  <Part m="brass" share="strike" make={k=>{k.soft([x+w+.0065,DOOR.y,.0],[.004,.15,.04],'#e8c068',.001);k.box([x+w+.004,DOOR.y,0],[.003,.05,.026],'#1a1016')}}/></>}
const HOLE=(()=>{const {x,w,h}=DOOR;return [x-.10,x+w+.10,h+.11]})()
// The wall with its opening, painted cream over a teal band
function Wall({up=false}:any){const [a,b,h]=HOLE,X0=-9,X1=20,m=useMemo(()=>[stoneMat(cmu(),{n:.9,envMapIntensity:.75}),stoneMat(cmu(),{n:.9,color:up?'#4a6fa8':'#3f9a94',envMapIntensity:.9})],[]),piece=(x0,x1,y0,y1,k)=>{const q=plane(x1-x0,y1-y0,1),u=q.attributes.uv,p=q.attributes.position;for(let i=0;i<u.count;i++)u.setXY(i,(p.getX(i)+(x0+x1)/2)*1.02,(p.getY(i)+(y0+y1)/2)*1.02);return <mesh key={x0+'/'+y0+k} position={[(x0+x1)/2,(y0+y1)/2,0]} geometry={q} material={m[k]} receiveShadow/>}
 const L=.92;return <>{piece(X0,a,0,L,1)}{piece(b,X1,0,L,1)}{piece(X0,a,L,3.2,0)}{piece(b,X1,L,3.2,0)}{piece(a,b,h,3.2,0)}<Part m="paint" share="stripe" make={k=>{for(const [p,q] of [[X0,a],[b,X1]])k.box([(p+q)/2,L,.004],[q-p,.05,.012],'#ffb21c')}}/></>}
// Stairs behind the door
function Stair(){const m=useMemo(()=>stoneMat(cmu(),{n:.9,color:'#e9f0dc',envMapIntensity:.5}),[]);return <group><mesh position={[1.6,1.6,-1.6]} rotation-y={-PI/2} geometry={plane(3.2,3.2,1.02)} material={m}/><mesh position={[-1.1,1.6,-1.6]} rotation-y={PI/2} geometry={plane(3.2,3.2,1.02)} material={m} receiveShadow/><mesh position={[.2,1.6,-2.9]} geometry={plane(3,3.2,1.02)} material={m} receiveShadow/>
  <Part m="concrete" share="steps" make={k=>{for(let i=0;i<9;i++)k.soft([.0+0,.09+i*.17,-1.15-i*.24],[1.9,.18+.0,.27],'#c9c6bc',.01);for(let i=0;i<9;i++)k.box([0,.183+i*.17,-1.03-i*.24],[1.88,.008,.04],'#ffb21c')}}/><Part m="iron" share="rail" make={k=>{k.tube([[.70,.95,-.9],[.70,2.45,-3.0]],.024,'#e0602c',4);for(let i=0;i<5;i++)k.cyl([.70,.62+i*.34,-1.1-i*.48],.013,.013,.85,'#e0602c',[0,0,0],8)}}/>
  <pointLight position={[.2,2.6,-1.0]} color="#dfffe6" intensity={4.5} distance={6} decay={1.5}/></group>}
function Tube({x,z,ry=0,on=1}:any){return <group position={[x,2.80,z]} rotation-y={ry}><Part m="gloss" share="fixture" make={k=>{k.soft([0,.05,0],[1.5,.05,.20],'#f0ede2',.01);for(const e of [-1,1])k.soft([e*.72,.0,0],[.04,.07,.16],'#d9d5c8',.008);k.cyl([-.5,.24,0],.006,.006,.4,'#6a7080');k.cyl([.5,.24,0],.006,.006,.4,'#6a7080')}}/>{[-.045,.045].map(q=><mesh key={q} position={[0,-.002,q]} rotation-z={PI/2}><cylinderGeometry args={[.019,.019,1.38,12]}/><meshBasicMaterial color={[3.0*on,3.3*on,2.9*on] as any} toneMapped={false}/></mesh>)}<Glow p={[0,-.03,0]} w={1.9} h={.55} c="#dcffe8" o={.42*on}/></group>}
// The old strip is thrown away: q = [frame, x, y, z, speed x, speed up, speed z]. It turns, falls and slides to a stop
function Tossed({q,f}:any){const g=useMemo(()=>{const p=new T.PlaneGeometry(.30,TAPE.wide,30,4),a=p.attributes.position;for(let i=0;i<a.count;i++){const x=a.getX(i);a.setZ(i,.035*sin(x*13)+.020*cos(x*22+a.getY(i)*8))}p.computeVertexNormals();return p},[]),t=f-q[0];if(t<0)return null;const G=.0062,T0=(q[5]+Math.sqrt(q[5]*q[5]+2*G*(q[2]-.03)))/G,air=min(t,T0),z=max(0,t-T0),sl=(1-Math.exp(-z*.22))/.22*.6,y=t<T0?q[2]+q[5]*air-G*air*air/2:.030
 return <mesh geometry={g} position={[q[1]+q[4]*(air+sl),y,q[3]+q[6]*(air+sl)]} rotation={t<T0?[-PI/2*air/T0+.9*sin(air*.5)*(1-air/T0),air*.16,air*.21*(1-air/T0)]:[-PI/2,0,T0*.16+sl*.1]} material={tapeMat(false)} castShadow receiveShadow/>}
function Pool({x,y,z,o}:any){const target=useMemo(()=>new T.Object3D(),[]);target.position.set(x,y,z);return <><primitive object={target}/><spotLight target={target} position={[x+.55,y+.18,z+2.3]} angle={.105} penumbra={.45} intensity={13*o} distance={5} decay={1.2} color="#fff0cc"/></>}
export function Garage({f,s,hand,lamp}:any){const q=s.state,a=over(q.open,f,0),floor=useMemo(()=>stoneMat(cement(),{n:.7,envMapIntensity:1.0}),[]),fg=useMemo(()=>plane(30,16,.30),[]),con=useMemo(()=>stoneMat(cement(),{n:1.1,color:'#dcd8cc',roughness:1.6,envMapIntensity:.5}),[]),col=useMemo(()=>project(new T.BoxGeometry(.56,3.2,.56).toNonIndexed(),.4),[])
 const flick=q.flick?over(q.flick,f,1):1,P0=q.tape?over(q.tape.peel,f,0):0,local=hand?[(hand[0]-DOOR.x)*cos(a)+hand[2]*sin(a),hand[1],-(hand[0]-DOOR.x)*sin(a)+hand[2]*cos(a)]:[0,0,0],t=q.tape&&!(q.tape.off&&f>=q.tape.off)?{mode:q.tape.mode,peel:Math.min(.985,P0),drift:q.tape.drift?track(q.tape.drift,f):[0,0,0]}:null
 return <group><Air kind="garage" power={.42} fog={['#4f6466',9,34]}/><hemisphereLight args={['#dff0e6','#6a5a4c',.42]}/>
  <directionalLight position={[2.6,5.2,4.4]} intensity={.95} color="#f2fff0" castShadow shadow-mapSize={[4096,4096]} shadow-bias={-.0004} shadow-normalBias={.012} shadow-radius={5} shadow-camera-left={-5} shadow-camera-right={5} shadow-camera-top={5} shadow-camera-bottom={-5} shadow-camera-near={.1} shadow-camera-far={16}/>
  <pointLight position={[.6,2.5,1.7]} color="#eaffea" intensity={6.5*flick} distance={7} decay={1.5}/><pointLight position={[6,2.5,3]} color="#ffe9b8" intensity={12} distance={9} decay={1.4}/><pointLight position={[-4,2.5,3]} color="#cfe8ff" intensity={8} distance={8} decay={1.4}/>
  <Wall up={!!q.level}/><Frame/><Stair/><mesh rotation-x={-PI/2} position={[4,0,5]} geometry={fg} material={floor} receiveShadow/><mesh rotation-x={-PI/2} position={[.2,.002,-1.4]} geometry={plane(2.6,3,.3)} material={floor} receiveShadow/>
  <mesh rotation-x={PI/2} position={[4,3.2,5]} geometry={plane(30,16,.25)} material={con}/>
  <group position={[DOOR.x,0,0]} rotation-y={-a}><Leaf label={q.level||'B-2'} tape={t} to={local}/></group>
  {q.beam&&lamp&&<Torch from={lamp} to={track(q.beam.to,f)} o={q.beam.o??.5}/>}
  {q.toss&&<Tossed q={q.toss} f={f}/>}
  {q.spot&&(()=>{const [x,y,z,o]=track(q.spot,f);return <Pool x={x} y={y} z={z} o={o}/>})()}
  {q.glove&&f>=q.glove.show[0]&&f<q.glove.show[1]&&<Glove at={track(q.glove.at,f)} from={q.glove.from} via={q.glove.via} turn={over(q.glove.turn,f,0)} ry={-a}/>}
  {/* closer, exit sign, conduit, hose */}
  <Part m="nirosta" share="closer" make={k=>{k.soft([.05,DOOR.h+.06,.13],[.26,.07,.08],'#cfd6e2',.012)}}/>
  <mesh position={[0,2.30,.05]}><boxGeometry args={[.52,.22,.09]}/><meshStandardMaterial color="#e9e4d6" roughness={.5}/></mesh><mesh position={[0,2.30,.097]}><planeGeometry args={[.47,.175]}/><meshBasicMaterial map={sign('exit',470,175,'#fff2ea',[['EXIT',235,92,150,'#d81f1a']],{worn:0})} color={[1.25,1.15,1.15] as any} toneMapped={false}/></mesh><Glow p={[0,2.30,.13]} w={1.0} h={.6} c="#ff6a4a" o={.28}/>
  <mesh position={[2.42,1.62,.006]}><planeGeometry args={[.80,.60]}/><meshStandardMaterial map={sign('level'+(q.level||''),800,600,'#ffb21c',[[q.level?'FLOOR':'LEVEL',400,130,130,'#20232e'],[q.level||'B-2',400,370,330,'#20232e']],{edge:'#20232e',worn:.7})} roughness={.6}/></mesh>
  <Part m="paint" share="pipes" make={k=>{for(const [y,z,r,c] of [[2.62,.16,.07,'#d8362a'],[2.86,.30,.05,'#d9dfe6'],[2.90,.14,.035,'#ffb21c']] as any){k.cyl([5.5,y,z],r,r,29,c,[0,0,PI/2],20);for(let i=0;i<12;i++)k.cyl([-8+i*2.4,y,z],r*1.22,r*1.22,.10,c,[0,0,PI/2],20)}for(const x of [-1.35,2.9])k.cyl([x,1.6,.05],.022,.022,3.2,'#c9cfd8',[0,0,0],12)}}/>
  <Part m="enamel" share="extinguisher" make={k=>{k.turn([[.0,.52],[.075,.53],[.085,.56],[.085,.98],[.06,1.05],[.025,1.08],[.025,1.12],[0,1.12]],[-1.55,0,.13],'#d8231c')}}/><Part m="iron" share="exnozzle" make={k=>{k.tube([[-1.55,1.13,.13],[-1.48,1.16,.14],[-1.44,1.02,.16],[-1.45,.78,.17]],.012,'#2a2d38',20);k.soft([-1.55,1.15,.13],[.10,.03,.04],'#2a2d38',.008)}}/>
  {/* columns with warning stripes, bays, cars */}
  {!q.level&&COLS.map(([x,z])=><group key={x} position={[x,0,z]}><mesh position={[0,1.6,0]} geometry={col} material={con} castShadow receiveShadow/><Part m="paint" share="colstripe" make={k=>{for(let i=0;i<8;i++)k.box([0,.12+i*.13,0],[.572,.132,.572],i%2?'#1f2230':'#ffb21c')}}/></group>)}
  <Part m="paint" share="bays" cast={false} make={k=>{for(const x of [2.45,4.65,7.65,9.75])k.box([x,.004,2.3],[.09,.006,4.0],'#ffc63a')}}/>
  {!q.level&&CARS.map(([x,z],i)=>[x,z,PI/2,['#c8a24a','#3f7a9a','#a83226'][i],['#5a3a24','#e8e2d2','#2a2230'][i]]).map(([x,z,r,c,d]:any)=><group key={x} position={[x,0,z]} rotation-y={r}><Car c={c} roof={d}/></group>)}
  <Tube x={.7} z={1.5} on={flick}/><Tube x={4.4} z={1.5}/><Tube x={8} z={1.5}/><Tube x={2.2} z={4.6}/><Tube x={6} z={4.6}/><Tube x={-2.7} z={1.5}/><Motes box={[.5,.3,1.5,4,2.4,3]} f={f} n={30} c="#eafff0" s={.018} o={.5} rise={.001}/>
 </group>}
