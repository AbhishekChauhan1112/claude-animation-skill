// The tunnel fork, the painted wall, the tunnel mouth and the engine.
import React,{useMemo} from 'react'
import * as T from 'three'
import {art,ink} from './paint'
import {Glow,Motes,Steam} from './kit'
import {Air,Part,Blocks,Rails,Ballast,masonry,rock,ripples,relief,vaultRelief,stoneMat,metal,TONE,random} from './matter'
import {clamp,ease,RAIL,BORE,flow} from './rig.mjs'
const {PI,sin,cos,hypot,atan2}=Math
// ---- fork layout. The buried branch leaves the main line and runs under the wall.
export const TURN=32*PI/180,A0=[.10,-2.30],HW=1.20,SPR=1.32,GAUGE=RAIL
export const along=(s,off=0,y=0)=>[A0[0]+s*cos(TURN)-off*sin(TURN),y,A0[1]+s*sin(TURN)+off*cos(TURN)]
const S0=[-.86,5.2],S1=[-.86,1.55],S2=along(1.42)
export const branch=t=>{const q=(a,b,c)=>(1-t)*(1-t)*a+2*t*(1-t)*b+t*t*c,d=(a,b,c)=>2*(1-t)*(b-a)+2*t*(c-b),x=q(S0[0],S1[0],S2[0]),z=q(S0[1],S1[1],S2[2]),X=d(S0[0],S1[0],S2[0]),Z=d(S0[1],S1[1],S2[2]),l=hypot(X,Z);return {x,z,dx:X/l,dz:Z/l}}
const main=t=>{const x=-.86-.44*ease(t*1.5),z=5.2-27*t;return {x,z,dx:0,dz:-1}}
const strip=(fn,off,w,t0,t1,n=150)=>{const p:number[]=[],u:number[]=[],ix:number[]=[];for(let i=0;i<=n;i++){const t=t0+(t1-t0)*i/n,q=fn(t),nx=-q.dz,nz=q.dx,wob=w*(1+.20*sin(i*.21+off*9)+.11*sin(i*.47));for(const e of [-1,1]){p.push(q.x+nx*(off+e*wob*.5),0,q.z+nz*(off+e*wob*.5));u.push((e+1)/2,i/14)}if(i<n){const a=i*2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(ix);g.computeVertexNormals();return g}

// ---- surfaces
export const SLATE=()=>masonry('slate',{rows:6,wide:2.0,cols:['#6d779f','#7f86ad','#5c678f','#8f8fae','#757a9a','#9a92a8'],joint:'#2c2f4e',wet:1,rough:.80,seed:5})
export const SAND=()=>masonry('sand',{rows:6,wide:2.0,cols:['#d9ab6c','#e6c084','#c9965a','#f0d09a','#d3a878'],joint:'#6e4a34',rough:.88,seed:8})
const BRICK=()=>masonry('brick',{rows:20,wide:2.3,cols:['#b5402a','#c9502f','#9c3324','#d66238','#7f2a26','#bf4a32'],joint:'#94796c',rough:.82,seed:12,bevel:.09,chip:.75})
export const LIME=()=>rock('lime','#c8bfc4',.6)
export const HONEY=()=>rock('honey','#e9cf9f')
export const EARTH=()=>rock('earth','#5d4c50')
export const arc=(c,hw,spr,z=.05,d=.30,t=.26,tone=['#ffffff','#e9e2ee','#d9d4e6'],key='#ffe1a8')=>{const L:any[]=[],r=random(97);for(const s of [-1,1]){const n=Math.round(spr/.31);for(let j=0;j<n;j++){const h=spr/n;L.push([[c+s*(hw+t*.5-.02+(j%2)*.03),h*(j+.5),z],[t+(j%2)*.09,h-.014,d+(j%2)*.03],[0,0,0],tone[Math.floor(r()*3)]])}}
 const n=13;for(let i=0;i<n;i++){const a=PI*(i+.5)/n,k=i===6,q=hw+t*.5-.02+(k?.05:0);L.push([[c+q*cos(a),spr+q*sin(a),z+(k?.04:0)],[t+(k?.15:0),PI*(hw+t*.5)/n-.010+(k?.03:0),d+(k?.08:0)],[0,0,a],k?key:tone[Math.floor(r()*3)]])}return L}
export const spin=(L,p,yaw)=>L.map(([a,s,q,c])=>{const x=a[0]*cos(yaw)+a[2]*sin(yaw),z=-a[0]*sin(yaw)+a[2]*cos(yaw);const e=new T.Euler().setFromQuaternion(new T.Quaternion().setFromEuler(new T.Euler(0,yaw,0)).multiply(new T.Quaternion().setFromEuler(new T.Euler(...q as [number,number,number]))));return [[x+p[0],a[1]+p[1],z+p[2]],s,[e.x,e.y,e.z],c]})
export const STONE=['#6f6472','#8b7b80','#a3908c','#5a5464','#94675a','#b7a79f','#77707f','#4e4a5a']
// Water with moving ripples. It mirrors the lamp, the sky and the match.
function Water({geo,f=0,span=null}:any){if(geo.index&&span){const n=geo.index.count/6,i=Math.floor(clamp((span[0]-.40)/.60)*n),j=Math.ceil(clamp((span[1]-.40)/.60)*n);geo.setDrawRange(i*6,Math.max(0,j-i)*6)}const m=wetMat();m.normalMap!.offset.set(0,-f*.012);return <mesh geometry={geo} material={m} position-y={.030} receiveShadow/>}
// Loose stones lying in the two grooves. The water carries them off as it passes.
function Cover({run}:any){const ref=useMemo<any>(()=>({list:[]}),[]),g=useMemo(()=>{const r=random(1717),L=Array.from({length:1500},()=>{const t=.40+.60*r(),q=branch(t),e=r()<.5?-1:1,o=e*GAUGE+(r()*2-1)*.14,k=.026+.034*r();return {t,x:q.x-q.dz*o,z:q.z+q.dx*o,k,a:r()*7,b:r()*3,c:STONE[Math.floor(r()*STONE.length)],s:.7+.55*r()}}).sort((a,b)=>(+(b.t<.70)-+(a.t<.70))||b.t-a.t)
  const m=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshStandardMaterial({roughness:.72,envMapIntensity:.9}),L.length),o=new T.Object3D(),c=new T.Color();L.forEach((p,i)=>{o.position.set(p.x,p.k*.42,p.z);o.rotation.set(p.b,p.a,p.b*.7);o.scale.set(p.k*1.12,p.k*.74,p.k*.95);o.updateMatrix();m.setMatrixAt(i,o.matrix);m.setColorAt(i,c.set(p.c).multiplyScalar(p.s))});m.castShadow=m.receiveShadow=true;m.frustumCulled=false;ref.list=L;return m},[])
 // A run starts part way along the branch: the stones before it stay, those the water has reached go
 const n=run?ref.list.filter(p=>p.t<.70||p.t>run[1]).length:ref.list.length;g.count=n;return <primitive object={g}/>}
function Puddle({at:[x,z,f0,f1,R],f}:any){const g=useMemo(()=>{const q=new T.CircleGeometry(1,60),p=q.attributes.position;for(let i=1;i<p.count;i++){const a=Math.atan2(p.getY(i),p.getX(i)),k=1+.13*sin(a*3+1)+.08*sin(a*5+2)+.05*sin(a*9);p.setXY(i,p.getX(i)*k,p.getY(i)*k*.8)}return q},[]),t=clamp((f-f0)/(f1-f0));if(t<=0)return null;return <group position={[x,.034,z]} scale={R*Math.sqrt(t)} rotation-x={-PI/2}><mesh geometry={g} material={wetMat()}/></group>}
let _wet:any=null;const wetMat=()=>_wet||(_wet=new T.MeshPhysicalMaterial({color:'#0f5894',transparent:true,opacity:.90,metalness:.25,roughness:.05,clearcoat:1,clearcoatRoughness:.03,normalMap:(()=>{const n=ripples().normalMap.clone();n.needsUpdate=true;return n})(),normalScale:new T.Vector2(1.3,1.3),envMapIntensity:1.9,emissive:'#0f4f96',emissiveIntensity:.26,side:T.DoubleSide}))
// The painted wall.
// ripple [x,y,frame] starts a wave where her finger lands. lamps [frame,frame] switch the headlights on behind it.
// lift [from,to] curls the lower left corner. push [from,to] bulges it as the engine starts to move.
export function Cloth({f=0,ripple=null,lean=.05,lamps=null,lift=null,push=null}:any){
 const u=useMemo(()=>({lampA:{value:0},lampB:{value:0}}),[]),m=useMemo(()=>{const m=stoneMat(BRICK(),{side:T.FrontSide,n:1.5});m.onBeforeCompile=q=>{q.uniforms.lampA=u.lampA;q.uniforms.lampB=u.lampB;q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vCloth;').replace('#include <begin_vertex>','#include <begin_vertex>\nvCloth=position.xy;')
   q.fragmentShader=q.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vCloth;uniform float lampA,lampB;float beam(vec2 c){vec2 d=vCloth-c;float r=dot(d,d);return 1.9*exp(-r*13.)+.40*exp(-r*2.4);}float core(vec2 c){return smoothstep(.185,.150,distance(vCloth,c));}')
    .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n{float rim=smoothstep(.80,.74,length(vCloth-vec2(0.,.20)))*smoothstep(.02,.10,vCloth.y+.18);float k=lampA*beam(vec2(-.62,-.115))+lampB*beam(vec2(.62,-.115));totalEmissiveRadiance+=(diffuseColor.rgb*vec3(1.25,1.05,.62)+vec3(.10,.075,.03))*k*(1.-.62*rim);float d=lampA*core(vec2(-.62,-.115))+lampB*core(vec2(.62,-.115));totalEmissiveRadiance+=(vec3(1.9,1.62,.98)+diffuseColor.rgb*.8)*d;}')};return m},[])
 const back=useMemo(()=>new T.MeshStandardMaterial({color:'#cbb48c',roughness:.95,side:T.BackSide}),[])
 const g=useMemo(()=>{const q=new T.PlaneGeometry(2.62,2.72,110,114),a=q.attributes.uv;for(let i=0;i<a.count;i++)a.setXY(i,a.getX(i),a.getY(i)*1.04);return q},[]),p=g.attributes.position,base=useMemo(()=>Float32Array.from(p.array as any),[])
 const on=(k)=>{if(!lamps||f<lamps[k])return 0;const t=f-lamps[k];return t<2?.55:t<4?.25:Math.min(1,.7+t*.05)*(1+.03*sin(f*1.7+k))};u.lampA.value=on(0);u.lampB.value=on(1)
 const L=lift?ease((f-lift[0])/(lift[1]-lift[0])):0,B=push?ease((f-push[0])/(push[1]-push[0])):0
 for(let i=0;i<p.count;i++){let x=base[3*i],y=base[3*i+1],z=-lean*(1-B)*cos(x/1.31*PI/2)*cos(y/1.36*PI/2)
  if(ripple&&f>=ripple[2]){const r=hypot(x-ripple[0],y-ripple[1]),t=(f-ripple[2])/30,w=clamp(t*3.4-r+.25)*Math.exp(-t*.62);z+=.21*w*sin(r*6.2-t*12)*(1-.55*clamp((y+.2)/1.5))}
  if(B>0){const r=hypot(x,y-.0),d=hypot(Math.abs(x)-.62,y+.60);z+=B*(.62*Math.exp(-r*r*1.3)+.20*Math.exp(-d*d*16)+.012*sin(f*1.1+x*9+y*7))}
  if(L>0){const q=(-x-y)*.7071,q0=1.92-.80*L-.015*L*sin(f*.21),R=.13;if(q>q0){const a=(q-q0)/R,n=a<PI?q0+R*sin(a):q0-(q-q0-PI*R),k=(n-q)*.7071;x-=k;y-=k;z+=a<PI?R*(1-cos(a)):2*R+.05*(q-q0-PI*R)}}
  p.setXYZ(i,x,y,z)}
 p.needsUpdate=true;g.computeVertexNormals();const c=along(1.42,-.10,1.30),lit=u.lampA.value+u.lampB.value
 return <group position={c as any} rotation-y={-TURN}><mesh geometry={g} material={m} castShadow receiveShadow/><mesh geometry={g} material={back}/>
  {/* The dark branch behind the cloth */}<mesh position={[0,0,-.9]}><planeGeometry args={[3.4,3.4]}/><meshBasicMaterial color="#07060f" fog={false} toneMapped={false}/></mesh>
  {[0,1].map(k=>{const v=k?u.lampB.value:u.lampA.value,x=k?.62:-.62;return v>0&&<React.Fragment key={k}><Glow p={[x,-.115,.30+.3*B]} w={1.7*(.8+.5*B)} c="#ffe9b0" o={.30*v*(1+.8*B)}/><pointLight position={[x,-.05,.75]} color="#ffe0a0" intensity={3.2*v*(1+1.6*B)} distance={7} decay={1.35}/></React.Fragment>})}{lit>1.2&&<Motes box={[0,-.9,1.1,2.2,1.6,1.6]} f={f} n={26} c="#ffe9b0" s={.02} o={.8}/>}</group>}
const nearLine=(fn,x,z,off,w)=>{let b=9;for(let i=0;i<=26;i++){const q=fn(.40+.60*i/26),d=(x-q.x)*-q.dz+(z-q.z)*q.dx,l=(x-q.x)*q.dx+(z-q.z)*q.dz;if(Math.abs(l)<.16)b=Math.min(b,Math.abs(Math.abs(d)-off))}return b<w}
export function Fork({f=0,s}:any){
 const st=s?.state||{}
 const run=s?flow(s,f):null,wet=1
 const g=useMemo(()=>{const s=SLATE(),smoke=art(512,340,6);for(let i=0;i<22;i++)smoke.glow(256+(smoke.rnd()-.5)*270,262-smoke.rnd()*200,60+smoke.rnd()*60,'#0d0a1890')
  return {big:vaultRelief(-.1,2.75,1.0,5.2,-2.32,s,.48,.085,()=>1),left:vaultRelief(-1.30,1.0,1.14,-2.30,-24,s,.48,.07,z=>clamp((z+3.1)*.8),.11),l:relief(-3.4,.10,4.4,s,.48,.085,[-1.30,1.02,1.14]),r:relief(0,3.6,4.4,s,.48,.085,[1.42,HW+.02,SPR]),w1:strip(branch,-GAUGE,.30,.40,1,150),w2:strip(branch,GAUGE,.30,.40,1,150),smoke:smoke.tex,
   m:stoneMat(s,{n:1.4,envMapIntensity:1.5}),v:stoneMat(s,{n:1.4,vertexColors:true,side:T.DoubleSide,envMapIntensity:.4}),lm:stoneMat(LIME(),{vertexColors:true,envMapIntensity:1.2}),gr:(()=>{const q=EARTH(),m=stoneMat(q,{n:2});for(const k of ['map','normalMap','roughnessMap']){m[k]=m[k].clone();m[k].repeat.set(12,40);m[k].needsUpdate=true}return m})(),
   quoin:Array.from({length:11},(_,j)=>[[A0[0],.18+j*.345,-2.26],[.30+(j%2)*.10,.332,.30],[0,-TURN/2,0],['#ffffff','#e9e2ee','#d9d4e6'][j%3]])}},[])
 return <group><color attach="background" args={['#1b1a38']}/><Air kind="tunnel" power={.58} fog={['#8d8fc4',7,34]}/>
  <hemisphereLight args={['#aab4ff','#6a4a52',.62]}/>
  <directionalLight position={[-3.0,3.3,4.2]} intensity={2.3} color="#dfe4ff" castShadow shadow-mapSize={[2048,2048]} shadow-bias={-.0005} shadow-normalBias={.015} shadow-radius={5} shadow-camera-left={-5} shadow-camera-right={5} shadow-camera-top={5} shadow-camera-bottom={-5} shadow-camera-far={18}/>
  {/* Daylight pouring back along the main line */}
  <spotLight position={[-1.30,1.5,-9]} target-position={[-.9,0,1]} color="#ffe9c0" intensity={9} angle={.34} penumbra={.6} distance={16} decay={1.3}/>
  <mesh geometry={g.big} material={g.v} receiveShadow/><mesh geometry={g.left} material={g.v}/>
  <mesh geometry={g.l} material={g.m} position={[0,0,-2.30]} castShadow receiveShadow/><mesh geometry={g.r} material={g.m} position={[A0[0],0,A0[1]]} rotation-y={-TURN} castShadow receiveShadow/>
  <Blocks list={g.quoin} mat={g.lm}/><Blocks list={spin(arc(-1.30,1.0,1.14),[0,0,-2.30],0)} mat={g.lm}/><Blocks list={spin(arc(1.42,HW,SPR),[A0[0],0,A0[1]],-TURN)} mat={g.lm}/>
  <group position={[A0[0],0,A0[1]]} rotation-y={-TURN}><mesh position={[1.42,2.95,.045]}><planeGeometry args={[3.0,2.0]}/><meshBasicMaterial map={g.smoke} transparent depthWrite={false} opacity={.9}/></mesh>
   {/* Brass plate on the keystone */}
   <group position={[1.42,SPR+HW+.16,.27]}><Part m="brass" make={k=>{k.cyl([0,0,0],.115,.115,.03,TONE.brass,[PI/2,0,0],40);k.ring([0,0,.016],.105,.012,TONE.brass);for(let i=0;i<8;i++)k.box([.07*cos(i*PI/4),.07*sin(i*PI/4),.02],[.06,.014,.014],TONE.brass,[0,0,i*PI/4]);k.ball([0,0,.02],.028,TONE.brass)}}/></group></group>
  <mesh rotation-x={-PI/2} position={[0,-.035,-7]} material={g.gr} receiveShadow><planeGeometry args={[7,32]}/></mesh>
  <Rails fn={main} t0={0} t1={1} len={27} y={.05} n={90}/>
  {st.bare>0&&<group position-y={-.115-.075*(1-st.bare)}><Rails fn={branch} t0={.67} t1={1} len={3} ties={false} n={40}/></group>}{st.bare>.4&&<Mounds/>}
  <Ballast count={11500} cols={STONE} place={r=>{const x=-2.7+5.6*r(),z=3.2-5.7*r(),q=.026+.036*r()*r()+.010*r();if(wet&&nearLine(branch,x,z,GAUGE,.115))return null;return [x,z,q*(Math.abs(x+.95)<.75?1.05:1),-.012+q*.25*r()]}}/>
  <Ballast count={2600} seed={9} cols={STONE} place={r=>[-1.3+(r()*2-1)*.98,-2.4-11*r(),.034+.036*r(),.0]}/>
  <Cover run={run}/>{run&&<><Water geo={g.w1} f={f} span={run}/><Water geo={g.w2} f={f+40} span={run}/></>}{st.puddle&&<Puddle at={st.puddle} f={f}/>}
  {/* Daylight at the far end */}
  <mesh position={[-1.30,1.0,-23.6]}><planeGeometry args={[2.2,2.4]}/><meshBasicMaterial color={new T.Color(1.12,1.02,.80)} fog={false} toneMapped={false}/></mesh><Glow p={[-1.30,1.0,-20]} w={4} c="#ffe9a8" o={.35}/>
  <Cloth f={f} {...(st.cloth||{})}/>
  {st.steam&&f>=st.steam&&[-.95,.95,0].map((x,i)=>{const q=along(1.42+x,.22);return <Steam key={i} p={[q[0],.06,q[2]]} f={f} n={9} life={46} rise={.55} w={.85} o={.62*clamp((f-st.steam)/14)} c="#fff1d8" spread={.25} drift={-.5}/>})}
  <Motes box={[0,.3,-.6,4,2.6,3]} f={f} n={34} c="#ffe2a0" s={.022} o={.7}/>
 </group>}
// Straight run of the main tunnel. soot 1 after the train has passed.
export function Bore({f=0,s}:any){const st=s.state,soot=st.soot??1,edge=st.edge,dirt=z=>edge===undefined?soot:clamp((z-edge)/.55+.5)
 const g=useMemo(()=>{const q=SLATE(),e=EARTH(),gr=stoneMat(e,{n:2});for(const k of ['map','normalMap','roughnessMap']){gr[k]=gr[k].clone();gr[k].repeat.set(8,40);gr[k].needsUpdate=true}
  return {v:vaultRelief(0,BORE[0],BORE[1],5.2,-6,q,.48,.075,dirt,.05),w:vaultRelief(0,BORE[0]+.04,BORE[1],-4.9,-26,q,.48,.030,dirt,.09),m:stoneMat(q,{n:1.4,vertexColors:true,side:T.DoubleSide,envMapIntensity:.55,...(edge===undefined?{}:{color:new T.Color(1.45,1.42,1.5)})}),gr}},[soot,edge])
 const line=t=>({x:0,z:5.6-31*t,dx:0,dz:-1})
 return <group><color attach="background" args={['#1b1a38']}/><Air kind="tunnel" power={.62} fog={['#6f74b4',6,30]}/><hemisphereLight args={['#aab4ff','#6a4a52',.75]}/>
  <directionalLight position={[-1.6,3.0,6.2]} intensity={1.7} color="#dfe4ff" castShadow shadow-mapSize={[2048,2048]} shadow-bias={-.0005} shadow-normalBias={.015} shadow-radius={5} shadow-camera-left={-4} shadow-camera-right={4} shadow-camera-top={5} shadow-camera-bottom={-6} shadow-camera-far={18}/>
  <mesh geometry={g.v} material={g.m} receiveShadow/><mesh geometry={g.w} material={g.m}/>
  <mesh rotation-x={-PI/2} position={[0,-.035,-10]} material={g.gr} receiveShadow><planeGeometry args={[4.4,32]}/></mesh><Rails fn={line} t0={0} t1={1} len={31} y={.05} n={60}/>
  <Ballast count={6000} cols={STONE} place={r=>[(r()*2-1)*2.0,4.6-8.6*r(),.026+.036*r()*r()+.012*r(),-.004]}/><Ballast count={2200} seed={9} cols={STONE} place={r=>[(r()*2-1)*2.0,-4-12*r(),.036+.036*r(),.0]}/>
  <mesh position={[0,1.35,-25.6]}><planeGeometry args={[4.4,3.6]}/><meshBasicMaterial color={new T.Color(1.12,1.02,.80)} fog={false} toneMapped={false}/></mesh><Glow p={[0,1.2,-22]} w={5} c="#ffe9a8" o={.35}/>
  <Motes box={[0,.3,0,3.4,2.4,4]} f={f} n={30} c="#ffe2a0" s={.02} o={.6}/></group>}
// Stones still heaped where the washed rails run back under the gravel
function Mounds(){return <>{[-1,1].map(e=>{const q=branch(.685);return <Ballast key={e} count={130} seed={70+e} cols={STONE} place={r=>{const a=r()*6.283,k=.21*Math.sqrt(r());return [q.x-q.dz*e*GAUGE+k*cos(a),q.z+q.dx*e*GAUGE+k*sin(a),.036+.030*r(),.15*(1-k/.21)+.012]}}/>})}</>}
export function Lantern({p,f=0,power=5}:any){const glass=useMemo(()=>new T.MeshPhysicalMaterial({color:'#ffd27a',emissive:'#ff9a2a',emissiveIntensity:.55,roughness:.05,metalness:0,clearcoat:1,transparent:true,opacity:.42,envMapIntensity:2,depthWrite:false}),[])
 return <group position={p}><Part m="brass" make={k=>{k.turn([[0,0],[.150,0],[.155,.018],[.140,.036],[.135,.052],[.112,.066],[0,.066]],[0,0,0],TONE.brass);k.turn([[.118,.312],[.150,.318],[.152,.330],[.112,.372],[.068,.396],[.062,.424],[.074,.434],[.050,.456],[.018,.468],[0,.470]],[0,0,0],TONE.brass);for(let i=0;i<4;i++){const a=PI/4+i*PI/2;k.cyl([.120*cos(a),.19,.120*sin(a)],.0075,.0075,.26,TONE.brass)}for(const y of [.13,.25])k.ring([0,y,0],.121,.0055,TONE.brass,[PI/2,0,0])
   k.tube([[-.085,.40,0],[-.10,.50,0],[-.05,.585,0],[0,.605,0],[.05,.585,0],[.10,.50,0],[.085,.40,0]],.0085,TONE.brass)}}/><Part m="rubber" make={k=>k.tube([[-.03,.598,0],[0,.606,0],[.03,.598,0]],.017,'#5a2a1c',8)}/>
  <mesh position={[0,.19,0]} material={glass}><cylinderGeometry args={[.098,.108,.246,40,1,true]}/></mesh>
  <mesh position={[0,.165,0]} scale={[1,2.0,1]}><sphereGeometry args={[.032,20,16]}/><meshBasicMaterial color={new T.Color(5,3.2,1.2)} toneMapped={false}/></mesh><Glow p={[0,.2,-.62]} w={1.5+.05*sin(f*.7)} c="#ffb347" o={.5}/><pointLight position={[0,.30,.22]} color="#ffab55" intensity={power} distance={5} decay={1.5}/></group>}
