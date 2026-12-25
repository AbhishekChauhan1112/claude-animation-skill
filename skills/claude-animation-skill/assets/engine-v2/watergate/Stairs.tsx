// The stairwell of the office building, cut open: one flight a storey, back and forth, a painted number and an orange door on every landing.
import React,{useMemo} from 'react'
import * as T from 'three'
import {Part,stoneMat,cmu,cement,plane,Air,project} from './matter'
import {sign} from './Paper'
import {Glow,Motes} from './kit'
import {Leaf} from './Garage'
import {Torch} from './Effects'
import {STOREY,FLIGHT,track,over} from './rig.mjs'
const {PI,sin,cos}=Math,N=15,W=FLIGHT*2
export function Stairs({f,s,where}:any){const q=s.state,m=useMemo(()=>({w:stoneMat(cmu(),{n:.9,envMapIntensity:.6}),b:stoneMat(cmu(),{n:.9,color:'#3f7f9a',envMapIntensity:.8}),c:stoneMat(cement(),{n:.8,color:'#d6d2c6',envMapIntensity:.6})}),[]),floors=[-1,0,1,2]
 return <group><Air kind="dim" power={.75} fog={['#26303c',11,30]}/><hemisphereLight args={['#9fb4d8','#4a4038',.42]}/>
  <directionalLight position={[2.4,9,7]} target-position={[0,2,0]} intensity={.75} color="#cfe0ff" castShadow shadow-mapSize={[4096,4096]} shadow-bias={-.0004} shadow-normalBias={.012} shadow-radius={5} shadow-camera-left={-7} shadow-camera-right={7} shadow-camera-top={8} shadow-camera-bottom={-8} shadow-camera-near={.1} shadow-camera-far={24}/>
  {floors.map(j=>{const d=((j%2)+2)%2?-1:1,y=j*STOREY,n=(q.first??4)+j;return <group key={j} position={[0,y,0]}>
   <mesh position={[0,STOREY/2,-.80]} geometry={plane(9,STOREY,1.02)} material={m.w} receiveShadow/><mesh position={[0,.46,-.79]} geometry={plane(9,.92,1.02)} material={m.b} receiveShadow/><Part m="paint" share="stairband" make={k=>k.box([0,.92,-.785],[9,.05,.012],'#ffb21c')}/>
   <group scale={[d,1,1]}><Part m="concrete" share="flight" make={k=>{for(let i=0;i<N;i++){const x=-FLIGHT+(i+.5)*W/N,h=STOREY*(i+1)/N;k.soft([x,h-.07,0],[W/N+.03,.14,1.45],'#d9d5ca',.012);k.box([x-W/N*.42,h+.003,0],[.045,.008,1.42],'#ffb21c')}for(const e of [-1,1])k.soft([e*(FLIGHT+.85),e>0?STOREY-.07:-.07,0],[1.72,.14,1.5],'#d9d5ca',.012);k.box([0,STOREY/2-.17,0],[Math.hypot(W,STOREY),.12,1.40],'#a8a498',[0,0,Math.atan2(STOREY,W)])}}/>
    <Part m="enamel" share="stringer" make={k=>{const L=Math.hypot(W,STOREY),a=Math.atan2(STOREY,W);k.soft([0,STOREY/2+.04,.76],[L+.1,.36,.06],'#e0602c',.015,[0,0,a]);for(const e of [-1,1])k.soft([e*(FLIGHT+.85),(e>0?STOREY:0)+.02,.76],[1.7,.30,.06],'#e0602c',.015)}}/>
    <Part m="nirosta" share="handrail" make={k=>{k.tube([[-FLIGHT-1.7,.98,.78],[-FLIGHT,.98,.78],[FLIGHT,STOREY+.98,.78],[FLIGHT+1.7,STOREY+.98,.78]],.028,'#eef2f8',90);for(let i=0;i<=12;i++){const u=i/12;k.cyl([-FLIGHT+W*u,STOREY*u+.56,.78],.012,.012,.86,'#cfd6e2')}}}/></group>
   {/* number and door on the landing where the flight begins */}
   <mesh position={[-d*(FLIGHT-.10),1.86,-.782]}><planeGeometry args={[.95,.95]}/><meshStandardMaterial map={sign('flr'+n,400,400,'#ffb21c',[[String(n),200,212,330,'#1c2230']],{edge:'#1c2230',worn:.5})} roughness={.6}/></mesh>
   <group position={[-d*(FLIGHT+.75)-.42,0,-.74]}><Leaf label={String(n)}/></group>
   <mesh position={[0,STOREY-.35,-.70]}><boxGeometry args={[.9,.05,.12]}/><meshBasicMaterial color={[1.3,1.45,1.55]} toneMapped={false}/></mesh><pointLight position={[0,STOREY-.5,.3]} color="#cfe6ff" intensity={4.2} distance={5} decay={1.5}/></group>})}
  {(q.lamps||[]).map(([id,to]:any)=><Torch key={id} from={where(id,1)} to={track(to,f)} o={.10}/>)}
  <Motes box={[0,-1,.6,5,8,1]} f={f} n={40} c="#cfe0ff" s={.018} o={.5} rise={.001}/></group>}
