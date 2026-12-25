// Virginia Avenue at two in the morning: the Watergate behind, wet asphalt, trees, globes of light, an unmarked car.
import React,{useMemo} from 'react'
import * as T from 'three'
import {Part,stoneMat,once,field,fbm,noise,st,Ballast,random,plane,project,masonry} from './matter'
import {Sky,Light} from './Sky'
import {Watergate} from './Watergate'
import {Car} from './Car'
import {Glow} from './kit'
import {over} from './rig.mjs'
const {PI,sin,cos,abs,max,hypot}=Math
export const asphalt=()=>once('asphalt',()=>field(1024,(u,v,o)=>{const a=fbm(u,v,5,4,3),g=noise(u*330,v*330,330,5),b=fbm(u,v,60,3,9),w=st(.46,.66,fbm(u,v,3,4,31)),c=st(.006,0,abs(fbm(u,v,4,5,51)-.5))*.6;o[0]=.5+.18*g*(1-.9*w)+.06*b*(1-w)-c*.35;const s=(.66+.38*a+.30*(g-.5))*(1-.46*w)*(1-.5*c);o[1]=92*s;o[2]=92*s;o[3]=106*s;o[4]=max(.07,.86-.76*w)},9))
const slabs=()=>masonry('walk',{rows:4,wide:1.0,cols:['#b9b0aa','#c6bdb4','#aaa29e'],joint:'#6e6664',seed:41,bevel:.03,chip:.10,wet:.5,rough:.85})
export function Tree({p,k=1,seed=1}:any){const r0=useMemo(()=>{const r=random(seed*91+7);return Array.from({length:7},(_,i)=>[cos(i*2.4)*(.5+.5*r()),2.6+1.5*r()+(i===0?.7:0),sin(i*2.4)*(.4+.5*r()),.75+.45*r()])},[])
 return <group position={p} scale={k}><Part m="copper" share={'trunk'+seed} make={k=>{k.tube([[0,0,0],[.04,.9,.02],[-.02,1.8,0],[.05,2.8,0]],.10,'#5a4034',16);for(let i=0;i<4;i++)k.tube([[0,1.7+i*.15,0],[cos(i*1.7)*.4,2.4,sin(i*1.7)*.4],[cos(i*1.7)*.8,3.0,sin(i*1.7)*.7]],.045,'#5a4034',10)}}/>
  {r0.map(([x,y,z,q],i)=><mesh key={i} position={[x,y,z] as any} scale={q*.80} castShadow><icosahedronGeometry args={[1,2]}/><meshStandardMaterial color="#1d3a2c" roughness={1}/></mesh>)}
  <Ballast kind="leaf" seed={seed+3} count={2600} gloss={.75} cols={['#4f9a4a','#3a7f46','#6cb457','#2f6a40']} place={r=>{const b=r0[Math.floor(r()*r0.length)],t=r()*2*PI,u=r()*2-1,h=Math.sqrt(1-u*u),R=b[3]*(.80+.22*r());return [b[0]+cos(t)*h*R,b[2]+sin(t)*h*R,.085+.05*r(),b[1]+u*R]}}/></group>}
export function Globe({x,z,o=1}:any){return <group position={[x,0,z]}><Part m="iron" share="globepost" make={k=>{k.turn([[.14,0],[.14,.08],[.06,.16],[.045,.4],[.036,2.7],[.07,2.74],[.05,2.82]],[0,0,0],'#2a3040')}}/><mesh position={[0,3.0,0]}><sphereGeometry args={[.21,28,20]}/><meshBasicMaterial color={[2.9,2.3,1.45]} toneMapped={false}/></mesh><Glow p={[0,3.0,0]} w={2.1} c="#ffca82" o={.60*o}/><pointLight position={[0,2.8,.2]} color="#ffc27a" intensity={15} distance={10} decay={1.6}/></group>}
export function Avenue({f,s}:any){const q=s.state,m=useMemo(()=>({a:stoneMat(asphalt(),{n:1.2,envMapIntensity:1.25}),w:stoneMat(slabs(),{n:.8,envMapIntensity:.9})}),[]),k=q.car?over(q.car.x,f,0):0
 return <group><Sky time="night" f={f} seed={q.seed??2.2}/><Light time="night" at={q.stage||[0,1,-.5,7]}/>
  <Watergate p={[3,0,-17]} lit={.07} six={q.lit?1:0}/>
  <mesh rotation-x={-PI/2} position={[0,0,-1]} geometry={useMemo(()=>plane(120,11,.24),[])} material={m.a} receiveShadow/><mesh position={[0,.06,3.0]} geometry={useMemo(()=>project(new T.BoxGeometry(120,.16,5.4).toNonIndexed(),.62),[])} material={m.w} receiveShadow castShadow/><mesh position={[0,.06,-9.2]} geometry={useMemo(()=>project(new T.BoxGeometry(120,.16,5.4).toNonIndexed(),.62),[])} material={m.w} receiveShadow/>
  <mesh rotation-x={-PI/2} position={[0,-.02,-30]}><planeGeometry args={[200,46]}/><meshStandardMaterial color="#27402f" roughness={1}/></mesh>
  <Part m="concrete" share="curbs" make={k=>{for(const z of [.24,-6.44])k.soft([0,.06,z],[120,.19,.16],'#cfc6bc',.03)}}/>
  <Part m="paint" share="centre" cast={false} make={k=>{for(let i=-20;i<20;i++)k.box([i*2.6,.005,-3.2],[1.5,.006,.10],'#ffd25a')}}/>
  <Ballast kind="blade" seed={12} count={5000} cols={['#3f7a44','#2f6a3c','#57944c']} place={r=>[(r()-.5)*44,-12.2-r()*6,.12+.08*r(),.05]}/>
  <Globe x={-3.4} z={-7.2}/><Globe x={3.6} z={-7.2}/><Globe x={10.5} z={-7.2}/><Globe x={-10.4} z={-7.2}/>
  <Tree p={[-6.2,0,-8.8]} k={1.15} seed={3}/><Tree p={[6.8,0,-9.0]} k={1.25} seed={5}/><Tree p={[-12,0,-9]} k={1.3} seed={8}/><Tree p={[13,0,-9]} k={1.2} seed={11}/>
  {q.car&&<group position={[k,0,q.car.z??-.95]} rotation-y={q.car.ry??PI}><Car c="#7fa8cc" roof="#6d95ba" lit={q.car.lit?1:0} roll={-k}/></group>}{q.car?.lit&&<spotLight position={[k-2.4,.7,-.95]} angle={.5} penumbra={.8} intensity={30} distance={14} decay={1.4} color="#ffe6b0"/>}
 </group>}
