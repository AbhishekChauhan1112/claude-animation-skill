// The valley from above: the line winds down to the tunnel under the mountain. Built at full size, shown at .36.
import React,{useMemo} from 'react'
import * as T from 'three'
import {Air,Blocks,Rails,Ballast,relief,stoneMat,noise} from './matter'
import {Convoy,Trail,CHIMNEY} from './Engine'
import {sky,Peak,GREEN,foliage} from './Mouth'
import {SAND,HONEY,EARTH,arc,spin} from './Tunnel'
import {ease,clamp,MOUTH,RISE} from './rig.mjs'
const {PI,sin,hypot}=Math
export const SMALL=.36
const PORT=-17,Z1=78
const bend=z=>6.4*ease((z-PORT-3)/16)*sin(2*PI*(z-PORT-3)/41)
// Distance along the line, from the valley to well inside the mountain
const LINE=(()=>{const L:any[]=[];let d=0,p:any=null;for(let z=Z1;z>=PORT-48;z-=.25){const x=z>PORT?bend(z):0;if(p)d+=hypot(x-p.x,.25);p={x,z,d};L.push(p)}return L})()
export const PORTAL=LINE.find(p=>p.z<=PORT).d
export const at=d=>{let a=0,b=LINE.length-1;while(b-a>1){const m=(a+b)>>1;LINE[m].d<=d?a=m:b=m}const p=LINE[a],q=LINE[b],t=clamp((d-p.d)/(q.d-p.d)),i=Math.max(0,a-5),j=Math.min(LINE.length-1,b+5),X=LINE[j].x-LINE[i].x,Z=LINE[j].z-LINE[i].z,l=hypot(X,Z);return {x:p.x+(q.x-p.x)*t,z:p.z+(q.z-p.z)*t,dx:X/l,dz:Z/l}}
const rise=(x,z)=>{const e=Math.abs(x-bend(Math.max(z,PORT))),n=noise(x*.12+30,z*.12+30,64,3),m=noise(x*.5+40,z*.5+40,64,5),k=ease((e-2.6)/9);return -.06+k*(1.1+5.2*n*n+ .035*Math.max(0,e-8)*e*.5)+.22*m*Math.min(1,Math.max(0,e-2.4))}
export function Vale({f=0,s}:any){
 const w=s.state.front,front=w[1]+(w[3]-w[1])*(f-w[0])/(w[2]-w[0])
 const g=useMemo(()=>{const P:number[]=[],C:number[]=[],ix:number[]=[],nx=150,nz=190,c=new T.Color(),A=new T.Color('#37793a'),B=new T.Color('#7fb556'),D=new T.Color('#7a6a78')
  for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const x=(i/nx-.5)*76,z=PORT+.1+(Z1-PORT)*j/nz,y=rise(x,z),e=Math.abs(x-bend(z)),n=noise(x*.3+9,z*.3+9,64,7),q=noise(x*1.7+9,z*1.7+9,128,9);P.push(x,y,z);c.copy(A).lerp(B,.6*n+.4*q).lerp(D,1-ease((e-1.7)/.7));C.push(c.r,c.g,c.b);if(i<nx&&j<nz){const a=j*(nx+1)+i;ix.push(a,a+nx+1,a+1,a+1,a+nx+1,a+nx+2)}}
  const land=new T.BufferGeometry();land.setAttribute('position',new T.Float32BufferAttribute(P,3));land.setAttribute('color',new T.Float32BufferAttribute(C,3));land.setIndex(ix);land.computeVertexNormals()
  const t=sky();t.wrapS=T.MirroredRepeatWrapping;t.repeat.set(4,1)
  return {land,sky:t,face:relief(-5.4,5.4,3.45+RISE,SAND(),.48,.085,[0,MOUTH[0]+.02,MOUTH[1]],.04),m:stoneMat(SAND(),{n:1.4,envMapIntensity:.8}),h:stoneMat(HONEY(),{vertexColors:true,envMapIntensity:.8}),
   coping:[...Array.from({length:12},(_,i)=>[[-4.95+i*.9,3.50+RISE,.06],[.885,.18,.40],[0,0,0],i%2?'#fff4dc':'#f3dfc0']),...Array.from({length:18},(_,i)=>[[-5.1+i*.6,3.70+RISE,.03],[.34,.24,.30],[0,0,0],i%2?'#fff4dc':'#f0d8b0'])]}},[])
 const trees=useMemo(()=>[[-9,-6,3.4],[10,-8,3.8],[-13,3,4.2],[12.5,6,3.6],[-10.5,16,3.8],[13.5,20,4.4],[-14,28,4.0],[9.5,33,3.4],[-9,40,3.8],[17,-2,4.6],[-18,-9,4.8],[-19,14,4.6]],[])
 const line=t=>at(4+t*(PORTAL+6-4))
 return <group><color attach="background" args={['#8fd2f8']}/><Air kind="day" power={.55} fog={['#cfe3f2',16,64]}/><hemisphereLight args={['#cfe4ff','#8a9a6a',.55]}/>
  <directionalLight position={[-9,9,9]} intensity={2.6} color="#ffeccb" castShadow shadow-mapSize={[4096,4096]} shadow-bias={-.0004} shadow-normalBias={.02} shadow-radius={3} shadow-camera-left={-13} shadow-camera-right={13} shadow-camera-top={13} shadow-camera-bottom={-13} shadow-camera-far={40}/>
  <mesh position={[0,7,2]} rotation-y={.5}><cylinderGeometry args={[42,42,44,72,1,true]}/><meshBasicMaterial map={g.sky} side={T.BackSide} fog={false} toneMapped={false}/></mesh>
  <group scale={SMALL}>
   <group position={[0,-4,-9]} scale={2.1}><Peak/></group>
   <mesh geometry={g.land} receiveShadow><meshStandardMaterial vertexColors roughness={1}/></mesh>
   <group position={[0,0,PORT]}><mesh geometry={g.face} material={g.m} castShadow receiveShadow/><Blocks list={spin(arc(0,MOUTH[0],MOUTH[1],.05,.34,.30,['#fff4dc','#f3dfc0','#ffe9c4'],'#ffffff'),[0,0,.04],0)} mat={g.h}/><Blocks list={g.coping} mat={g.h}/><mesh position={[0,1.8,-1.2]}><planeGeometry args={[4.4,4.4]}/><meshBasicMaterial color="#0a0916" fog={false} toneMapped={false}/></mesh></group>
   <Rails fn={line} t0={0} t1={1} len={PORTAL} y={.05} n={260} plates={false} gap={.55}/>
   <Ballast count={7000} seed={13} cols={['#8b7b80','#b7a08e','#a3705c','#6f6472','#c9b7a4']} place={r=>{const p=at(6+r()*(PORTAL-8)),o=(r()*2-1)*1.75;return [p.x-p.dz*o,p.z+p.dx*o,.06+.05*r(),.0]}}/>
   <Ballast kind="blade" count={11000} seed={23} gloss={.75} cols={GREEN} place={r=>{const z=PORT+1+r()*62,e=(r()<.5?-1:1)*(2.3+13*r()*r()),x=bend(z)+e;return [x,z,.20+.20*r(),rise(x,z)-.05]}}/>
   {trees.map(([x,z,y],i)=>{const h=rise(x,z);return <React.Fragment key={i}><Ballast kind="leaf" count={1000} seed={160+i} gloss={.55} cols={GREEN} place={r=>{const q=foliage(1,x,z,h+y,1.9+.3*(i%3))(r);q[2]*=3.4;return q}}/><mesh position={[x,h+y/2,z]} castShadow><cylinderGeometry args={[.16,.26,y,9]}/><meshStandardMaterial color="#6b4630" roughness={.95}/></mesh></React.Fragment>})}
   <Convoy front={front} at={at} f={f}/>
  </group>
  <Trail f={f} from={t=>{const d=w[1]+(w[3]-w[1])*(t-w[0])/(w[2]-w[0])-CHIMNEY,p=at(d);return p.z<PORT+.3?null:[p.x*SMALL,2.72*SMALL,p.z*SMALL]}} n={40} w={.34} o={.72} drift={.5}/>
 </group>}
