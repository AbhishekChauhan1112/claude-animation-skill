import React,{useMemo} from 'react'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {art} from './paint'
import {Glow,Motes} from './kit'
import {Air,Part,Blocks,Rails,Ballast,rock,relief,vaultRelief,stoneMat,metal,TONE,random,noise} from './matter'
import {SAND,HONEY,EARTH,SLATE,LIME,arc,spin} from './Tunnel'
import {MOUTH,RISE} from './rig.mjs'
const {PI,sin,cos}=Math
const [MW,MS]=MOUTH
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x))
// ---- the tunnel mouth on opening day
export function sky(){const a=art(1536,1536,44),{tex,box,grad,g,rnd}=a;box(0,0,1536,1536,grad(0,0,0,1250,'#1f7fe0','#66b8f5','#e9f0ea'))
 const cloud=(x,y,k)=>{for(let i=0;i<46;i++){const t=rnd()*2-1,q=1-t*t;a.glow(x+t*190*k,y-rnd()*70*k*q,(26+44*rnd()*q)*k,'#ffffff66')}for(let i=0;i<16;i++)a.glow(x+(rnd()*2-1)*150*k,y+8*k,34*k,'#b9cdea3c')};cloud(330,620,1.2);cloud(1180,560,1.4);cloud(800,760,.9)
 const ridge=(y,h,c0,c1,s)=>{g.beginPath();g.moveTo(0,1536);let q=y;for(let x=0;x<=1536;x+=6){q=y-h*Math.abs(sin(x*.0031+s))-h*.34*Math.abs(sin(x*.0093+s*2))-h*.10*Math.abs(sin(x*.031+s))-h*.03*rnd();g.lineTo(x,q)}g.lineTo(1536,1536);const v=g.createLinearGradient(0,y-h*1.3,0,y+120);v.addColorStop(0,c0);v.addColorStop(1,c1);g.fillStyle=v;g.fill()};ridge(1150,330,'#7f97c9','#b9cfe6',.6);ridge(1240,200,'#5f86a8','#9cc3bd',2.1);return tex}
export const GREEN=['#3f8f3a','#57a844','#6fbf4e','#2f7a38','#8acb58','#4a9a40']
export function Mouth({f=0,s:shot}:any){
 const q=shot.state,far=!!q.far,soot=q.soot??1,sun=q.sun||(far?[4.6,4.4,4.2]:[-5.0,4.6,3.6])
 const g=useMemo(()=>{const s=far?SLATE():SAND(),top=far?LIME():HONEY(),e=EARTH(),gr=stoneMat(e,{n:2,color:'#ffe6d0'});for(const k of ['map','normalMap','roughnessMap']){gr[k]=gr[k].clone();gr[k].repeat.set(14,14);gr[k].needsUpdate=true}
  return {f:relief(-3.4,3.4,3.45+RISE,s,.48,.085,[0,MW+.02,MS]),v:vaultRelief(0,MW,MS,-1.9,-15,s,.48,.06,()=>soot,.08),m:stoneMat(s,{n:1.4,envMapIntensity:.8}),vm:stoneMat(s,{n:1.4,vertexColors:true,side:T.DoubleSide,color:'#6f6488',envMapIntensity:.35}),h:stoneMat(top,{vertexColors:true,envMapIntensity:.8}),gr,sk:sky(),turf:new T.MeshStandardMaterial({color:'#3f7f38',roughness:1,fog:false}),
   coping:[...Array.from({length:8},(_,i)=>[[-3.15+i*.9,3.50+RISE,-1.84],[.885,.18,.40],[0,0,0],i%2?'#fff4dc':'#f3dfc0']),...Array.from({length:12},(_,i)=>[[-3.3+i*.6,3.70+RISE,-1.87],[.34,.24,.30],[0,0,0],i%2?'#fff4dc':'#f0d8b0'])]}},[soot])
 const Z0=q.out?26:5.6,span=Z0+13,st=t=>({x:0,z:Z0-span*t,dx:0,dz:-1})
 return <group><color attach="background" args={['#8fd2f8']}/><Air kind="day" power={.50} fog={q.out?['#cfe3f2',9,46]:['#0a0916',7.5,17]}/>{!q.out&&<mesh position={[0,1.8,-13.6]}><planeGeometry args={[5,5]}/><meshBasicMaterial color="#07060f" fog={false} toneMapped={false}/></mesh>}<hemisphereLight args={['#cfe4ff','#b98f6a',.40]}/>
  <directionalLight position={sun as any} intensity={2.5} color={far?'#ffe0b0':'#ffeccb'} castShadow shadow-mapSize={[4096,4096]} shadow-bias={-.0004} shadow-normalBias={.012} shadow-radius={3} shadow-camera-left={-5} shadow-camera-right={5} shadow-camera-top={6} shadow-camera-bottom={-5} shadow-camera-far={20}/>
  <group position={[0,RISE,0]}><Peak/></group>{q.out&&<Outside/>}{far&&<Pines/>}
  <mesh position={[0,10.5,-19]}><planeGeometry args={[44,34]}/><meshBasicMaterial map={g.sk} fog={false} toneMapped={false}/></mesh>
  <mesh geometry={g.f} material={g.m} position={[0,0,-1.9]} castShadow receiveShadow/><mesh geometry={g.v} material={g.vm}/>
  <Blocks list={spin(arc(0,MW,MS,.05,.34,.30,['#fff4dc','#f3dfc0','#ffe9c4'],'#ffffff'),[0,0,-1.86],0)} mat={g.h}/><Blocks list={g.coping} mat={g.h}/>
  <mesh position={[0,4.05+RISE,-3.95]} rotation-x={-.99} material={g.turf} receiveShadow><planeGeometry args={[12,4]}/></mesh>
  <Ballast kind="blade" count={9000} seed={21} gloss={.75} cols={GREEN} place={r=>{const t=r(),x=(r()*2-1)*3.4;return [x,-2.25-3.3*t,.080+.08*r(),2.98+RISE+2.12*t]}}/>
  <mesh rotation-x={-PI/2} position={[0,-.035,0]} material={g.gr} receiveShadow><planeGeometry args={[9,q.out?52:30]}/></mesh>
  <Ballast count={9000} seed={3} cols={['#8b7b80','#b7a08e','#a3705c','#6f6472','#c9b7a4','#94675a','#7c7280']} place={r=>{const x=(r()*2-1)*2.4,z=4.0-6*r()*(.45+.55*r()),q=.026+.036*r()*r()+.012*r();return [x,z,q,-.012+q*.3*r()]}}/>
  {q.out&&<Ballast count={5200} seed={31} cols={['#8b7b80','#b7a08e','#a3705c','#6f6472','#7c7280']} place={r=>[(r()*2-1)*1.72,-12.0+10.4*r(),.026+.034*r(),-.004]}/>}
  <Rails fn={st} t0={0} t1={1} len={span} y={.05} n={60}/>
  {q.ribbon!==undefined&&<Ribbon f={f} at={q.ribbon}/>}
  {/* Leafy bushes at the foot of the wall */}
  {!far&&[-1,1].map(e=><Ballast key={e} kind="leaf" count={2300} seed={40+e} gloss={.5} cols={GREEN} place={r=>{const i=Math.floor(r()*4),a=r()*6.283,q=Math.acos(2*r()-1),R=.34+.05*r(),c=[[2.34,.28,-1.35],[2.68,.36,-1.25],[2.50,.62,-1.45],[2.93,.30,-1.05]][i];return [e*(c[0]+R*sin(q)*cos(a)),c[2]+R*sin(q)*sin(a),.040+.034*r(),c[1]+R*.9*cos(q)]}}/>)}
  {/* Bunting for opening day, only at the near end */}
  {!far&&<Part m="rubber" make={k=>{const at=x=>3.60-.34*cos(x/2.4*PI/2);k.tube(Array.from({length:17},(_,i)=>{const x=-2.4+i*.3;return [x,at(x),-1.43]}),.009,'#e9dcc2',80);for(let i=0;i<19;i++){const x=-2.25+i*.25,y=at(x),s=new T.Shape();s.moveTo(-.105,0);s.lineTo(.105,0);s.lineTo(.0,-.25);s.closePath();const q=new T.ExtrudeGeometry(s,{depth:.006,bevelEnabled:false});k.add(q,[x,y,-1.432],['#d8231c','#fff0d2','#1f4fd0','#ffb81f'][i%4],[.12*sin(i*2.1),.25*sin(i*1.7),.18*sin(x)])}}}/>}
  <Motes box={[0,.4,0,4,2.6,3]} f={f} n={14} c="#fff6c8" s={.02} o={.6}/></group>}
// The mountain itself, craggy rock with a snow cap
export function Peak(){const g=useMemo(()=>{const W=30,H=15,nx=300,ny=170,P:number[]=[],C:number[]=[],ix:number[]=[],c=new T.Color(),R=[new T.Color('#5d5f86'),new T.Color('#8b83a0'),new T.Color('#fbfdff'),new T.Color('#4d8a48')]
  for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const x=(i/nx-.5)*W,v=j/ny,cr=1-Math.abs(noise(x*.55+30,v*5+3,64,3)*2-1),cr2=1-Math.abs(noise(x*1.5+40,v*13+9,64,5)*2-1),fine=.6*noise(x*4+60,v*34+5,128,7)+.4*noise(x*9+60,v*80+5,256,9),peak=(Math.exp(-Math.pow((x-1.2)/4.6,2))+.62*Math.exp(-Math.pow((x+7)/3.2,2))+.55*Math.exp(-Math.pow((x-9)/3,2)))
   const h=v*H*Math.min(1,peak)*(.86+.14*cr),y=h+3.15,z=-5.9-v*11+cr*1.9+cr2*.85+fine*.42;P.push(x+(cr2-.5)*.35,y,z);const snow=Math.min(1,Math.max(0,(h-8.2+cr*2.2+cr2*1.4+fine*1.2)/.7)),grass=Math.min(1,Math.max(0,(2.6-h+cr2*1.6)/.8));c.copy(R[0]).lerp(R[1],.75*cr2+.25*fine).lerp(R[3],grass).lerp(R[2],snow);C.push(c.r,c.g,c.b)}
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i;ix.push(a,a+1,a+nx+1,a+1,a+nx+2,a+nx+1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(ix);g.computeVertexNormals();return g},[])
 return <mesh geometry={g}><meshStandardMaterial vertexColors fog={false} roughness={.95} envMapIntensity={.8}/></mesh>}
export function foliage(e,x,z,y,R,H=R){return r=>{const a=r()*6.283,q=Math.acos(2*r()-1),k=R*(.82+.22*r());return [e*x+k*sin(q)*cos(a),z+k*.9*cos(q),.055+.05*r(),y+H*(.82+.22*r())*sin(q)*sin(a)]}}
// The valley the train comes from, seen from inside the tunnel
function Outside(){const s=useMemo(()=>{const t=sky();t.wrapS=T.MirroredRepeatWrapping;t.repeat.set(4,1);return t},[]),g=useMemo(()=>{const f=(e)=>{const P:number[]=[],C:number[]=[],ix:number[]=[],nx=34,nz=70,c=new T.Color(),A=new T.Color('#3f8f3a'),B=new T.Color('#8acb58');for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const u=i/nx,x=e*(1.9+u*13),z=-1.2+j/nz*26,n=noise(x*.5+30,z*.5+30,64,3),m=noise(x*3+40,z*3+40,128,5);P.push(x,-.05+2.9*u*u+u*1.5*n*1.6+.16*m*Math.min(1,u*8),z);c.copy(A).lerp(B,.55*n+.45*m);C.push(c.r,c.g,c.b);if(i<nx&&j<nz){const a=j*(nx+1)+i;e>0?ix.push(a,a+nx+1,a+1,a+1,a+nx+1,a+nx+2):ix.push(a,a+1,a+nx+1,a+1,a+nx+2,a+nx+1)}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(ix);g.computeVertexNormals();return g};return [f(-1),f(1)]},[])
 const trees=[[-1,4.2,9,1.9,1.15],[1,4.6,12,2.1,1.3],[-1,6.2,15,2.7,1.5],[1,3.9,17,2.0,1.1],[-1,3.7,20,1.9,1.0]] as any
 return <group><mesh position={[0,8.4,2]} rotation-y={.4}><cylinderGeometry args={[29,29,32,72,1,true]}/><meshBasicMaterial map={s} side={T.BackSide} fog={false} toneMapped={false}/></mesh>{g.map((q,i)=><mesh key={i} geometry={q} receiveShadow><meshStandardMaterial vertexColors roughness={1} side={T.DoubleSide}/></mesh>)}
  <Ballast count={6500} seed={13} cols={['#8b7b80','#b7a08e','#a3705c','#6f6472','#c9b7a4']} place={r=>[(r()*2-1)*1.9,3.6+14*r()*r(),.035+.035*r(),.0]}/>
  <Ballast kind="blade" count={6500} seed={23} gloss={.75} cols={GREEN} place={r=>{const e=r()<.5?-1:1,u=r()*r();return [e*(1.85+u*4),-1+11*r(),.08+.08*r(),-.03+2.9*Math.pow((u*4)/13,2)+u*.2]}}/>
  {trees.map(([e,x,z,y,R],i)=><React.Fragment key={i}><Ballast kind="leaf" count={1500} seed={60+i} gloss={.55} cols={GREEN} place={r=>{const q=foliage(e,x,z,y,R)(r);q[2]*=2.1;return q}}/><mesh position={[e*x,y/2,z]} castShadow><cylinderGeometry args={[.10,.16,y,10]}/><meshStandardMaterial color="#6b4630" roughness={.95}/></mesh></React.Fragment>)}</group>}
// Dark pines mark the far end of the line
function Pines(){const L=[[-2.48,-1.1,2.8],[2.52,-1.0,3.2],[-3.2,.9,2.4],[3.1,1.0,2.7]] as any;return <>{L.map(([x,z,h],i)=><React.Fragment key={i}><Ballast kind="leaf" count={2600} seed={80+i} gloss={.6} cols={['#1f5d4a','#2a7358','#184a40','#378a63']} place={r=>{const t=r(),a=r()*6.283,tier=(t*5)%1,R=(.50*(1-t)+.05)*(.55+.45*(1-tier))*(.75+.3*r());return [x+R*cos(a),z+R*sin(a),.045+.035*r(),.35+t*h*.86]}}/><mesh position={[x,.3,z]}><cylinderGeometry args={[.05,.08,.7,10]}/><meshStandardMaterial color="#5a3a2a" roughness={.95}/></mesh></React.Fragment>)}</>}
// Red ribbon across the new tunnel. It falls in two when it is cut at frame at.
export function Ribbon({f,at}:any){const t=Math.max(0,(f-at)/16),swing=t<=0?0:1.42*(1-Math.exp(-3.2*t)*cos(t*7)),m=useMemo(()=>new T.MeshPhysicalMaterial({color:'#e01f2a',roughness:.35,clearcoat:.4,sheen:1,side:T.DoubleSide}),[])
 const g=useMemo(()=>{const q=new T.PlaneGeometry(1.36,.13,40,3);q.translate(.68,0,0);const p=q.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,.025*sin(p.getX(i)*9+p.getY(i)*8));q.computeVertexNormals();return q},[])
 return <group position={[0,.78,-.86]}>{[-1,1].map(e=><group key={e} position={[e*1.36,0,0]}><group rotation-z={e*swing} scale={[-e,1,1]}><mesh geometry={g} material={m} castShadow position-y={-.05*sin(Math.min(1,t)*PI)}/></group><Part m="brass" make={k=>{k.cyl([0,-.34,0],.022,.026,.82,TONE.brass);k.ball([0,.10,0],.055,TONE.brass);k.cyl([0,-.74,0],.14,.16,.05,TONE.brass)}}/></group>)}</group>}
