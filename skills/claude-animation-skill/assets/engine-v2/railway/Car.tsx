// Inside an armoured coach: riveted plate, barred slits, gold stacked to the windows, one lantern swinging.
import React,{useMemo} from 'react'
import * as T from 'three'
import {Air,Part,Blocks,TONE,metal,random} from './matter'
import {Bars} from './Engine'
import {Glow,Motes} from './kit'
import {Lantern} from './Tunnel'
import {ease,clamp} from './rig.mjs'
const {PI,sin,cos}=Math
const W=1.18,Z0=-4.2,Z1=3.2,SLITS=[-3.45,-2.15,-.85,.45,1.75]
export function Car({f=0,s}:any){
 const h=s.state.hush,gone=z=>h?ease((f-h[0]-(z-Z0)/(Z1-Z0)*(h[1]-h[0]-6))/6):0
 // Trees and posts outside break the light. The coach rocks and knocks over each rail joint.
 const flick=1-.42*Math.max(0,sin(f*.47)*sin(f*.19+1)),day=(1-gone(-.6))*flick,knock=Math.exp(-((f%9.5))*.55),rock=.016*sin(f*.37)+.007*sin(f*.83)
 const g=useMemo(()=>{const r=random(515),L:any[]=[]
  for(const e of [-1,1])for(let y=0;y<9;y++)for(let i=0;i<(y<5?3:y<8?2:1);i++)for(let j=0;j<44-(y>6?6:0);j++)L.push([e*(W-.24-i*.315)+(r()-.5)*.014,.20+y*.097,Z0+.45+j*.152+(y>6?.4:0)+(r()-.5)*.012,(r()-.5)*.07])
  // A pyramid at the far end, in front of the vault door
  for(let y=0;y<6;y++)for(let i=0;i<3-(y>3?1:0)-(y>4?1:0);i++)for(let j=0;j<6-y;j++)L.push([(i-(3-(y>3?1:0)-(y>4?1:0)-1)/2)*.315,.20+y*.097,-3.55+(j-(5-y)/2)*.152,(r()-.5)*.09])
  // A few bars have slid into the aisle
  for(const [x,z,a] of [[.02,-.35,.9],[-.10,.62,2.2],[.12,-1.5,.35]])L.push([x,.10,z,a]);return L},[])
 return <group><color attach="background" args={['#0c0c18']}/><Air kind="tunnel" power={.13+.70*day}/><hemisphereLight args={['#c9d6ff','#7a4a2a',.05+.52*day]}/>
  <directionalLight position={[4.6,3.9,-.6+.9*sin(f*.05)]} intensity={4.6*day} color="#fff0cf" castShadow shadow-mapSize={[2048,2048]} shadow-bias={-.0006} shadow-normalBias={.012} shadow-camera-left={-4.5} shadow-camera-right={4.5} shadow-camera-top={3.5} shadow-camera-bottom={-3.5} shadow-camera-far={14}/>
  <group position={[.010*sin(f*.41),.010*sin(f*.77)-.016*knock,0]} rotation-z={rock}>
   {/* Floor boards, plate walls with open slits, ribs and rivets */}
   <Blocks mat={metal('wood')} wear={.004} r={.012} list={Array.from({length:12},(_,i)=>[[-1.08+i*.196,.02,-.5],[.19,.06,7.5],[0,0,0],['#ffffff','#e4d6d0','#d5c6c0'][i%3]])}/>
   <Part share="carwall" m="iron" scale={1.2} make={k=>{const A='#56617a',B='#66728c',C='#3c4559'
    for(const e of [-1,1]){k.box([e*(W+.05),.80,-.5],[.10,1.52,7.6],A);k.box([e*(W+.05),2.07,-.5],[.10,.42,7.6],A)
     let z=Z0-.1;for(const q of [...SLITS,99]){const b=q===99?Z1+.1:q-.34;k.box([e*(W+.05),1.71,(z+b)/2],[.10,.32,b-z],A);z=q+.34}
     for(let i=0;i<7;i++){const z=Z0+.10+i*1.30-.0;k.soft([e*(W-.03),1.15,z],[.09,2.25,.13],B,.025);for(let j=0;j<13;j++)k.add(new T.SphereGeometry(.018,8,6),[e*(W-.078),.16+j*.17,z],'#a3afc6')}
     for(const y of [1.50,1.92])k.soft([e*(W-.01),y,-.5],[.05,.05,7.5],B,.015);for(let i=0;i<48;i++)for(const y of [1.44,1.98])k.add(new T.SphereGeometry(.013,7,5),[e*(W-.005),y,Z0+.15+i*.155],'#a3afc6')}
    // Curved roof
    for(let i=0;i<9;i++){const a=PI*(.10+.80*i/8),x=1.30*cos(a),y=1.98+.52*sin(a);k.box([x,y,-.5],[.50,.05,7.6],i%2?A:C,[0,0,a-PI/2])}for(let i=0;i<7;i++){const z=Z0+.10+i*1.30;for(let j=0;j<9;j++){const a=PI*(.10+.80*j/8);k.box([1.25*cos(a),1.95+.50*sin(a),z],[.48,.07,.12],B,[0,0,a-PI/2])}}
    k.box([0,1.2,Z0-.02],[2.6,2.7,.10],A);for(let i=0;i<13;i++)for(const y of [.18,2.16])k.add(new T.SphereGeometry(.02,8,6),[-1.08+i*.18,y,Z0+.04],'#a3afc6')}}/>
   {/* Round vault door in the end wall */}
   <group position={[0,1.28,Z0+.06]}><Part share="cardoor" m="chrome" make={k=>{k.cyl([0,0,0],.74,.78,.12,TONE.steel,[PI/2,0,0],64);k.cyl([0,0,.07],.60,.62,.06,'#aab4c8',[PI/2,0,0],64);for(let i=0;i<16;i++){const a=i*PI/8;k.cyl([.68*cos(a),.68*sin(a),.08],.036,.036,.05,TONE.chrome,[PI/2,0,0],12)}for(let i=0;i<8;i++){const a=i*PI/4+PI/8;k.cyl([.84*cos(a),.84*sin(a),.0],.035,.035,.22,TONE.chrome,[0,0,a-PI/2],14)}}}/><Part share="cardoorb" m="brass" make={k=>{k.hoop([0,0,.06],.745,.026,TONE.brass);k.hoop([0,0,.20],.27,.026,TONE.brass);for(let i=0;i<5;i++){const a=i*2*PI/5+.3;k.cyl([.14*cos(a),.14*sin(a),.18],.015,.019,.28,TONE.brass,[0,0,a-PI/2],12);k.ball([.30*cos(a),.30*sin(a),.20],.034,TONE.brass)}k.cyl([0,0,.14],.06,.09,.14,TONE.brass,[PI/2,0,0],28)}}/></group>
   {/* Bars across the slits, daylight behind them */}
   <Part share="carbars" m="chrome" make={k=>{for(const e of [-1,1])for(const z of SLITS)for(let i=0;i<5;i++)k.cyl([e*(W+.03),1.71,z-.24+i*.12],.014,.014,.33,'#9aa6bd')}}/>
   {[-1,1].map(e=>SLITS.map(z=>{const d=(1-gone(z))*(1-.42*Math.max(0,sin(f*.47-z*.5*0)*sin(f*.19+1)));return <React.Fragment key={e+'_'+z}><mesh position={[e*(W+.115),1.71,z]} rotation-y={-e*PI/2}><planeGeometry args={[.70,.33]}/><meshBasicMaterial color={new T.Color(.02+1.9*d,.03+1.85*d,.06+1.6*d)} toneMapped={false} fog={false}/></mesh>{d>.05&&<Glow p={[e*(W-.12),1.71,z]} w={.95} h={.55} c="#fff0c8" o={.30*d}/>}</React.Fragment>}))}
   <Bars list={g} seed={9}/>
   {/* Leather straps over the stacks */}
   <Part share="carstrap" m="rubber" make={k=>{for(const e of [-1,1])for(const z of [-2.85,-1.45,-.05,1.35])k.tube([[e*(W-.02),1.22,z],[e*.86,1.115,z],[e*.70,1.04,z],[e*.42,.76,z],[e*.36,.62,z],[e*.36,.10,z]],.020,'#5a2a1c',26)}}/>
   {/* Hanging lantern, always warm */}
   <group position={[0,2.36,-1.35]} rotation={[.05*sin(f*.21+1),0,.20*sin(f*.23)]}><group position={[0,-.72,0]}><Lantern p={[0,0,0]} f={f} power={3.0+.9*(1-day)}/></group><Part share="carchain" m="iron" make={k=>k.cyl([0,-.05,0],.008,.008,.16,'#8b97b0')}/></group>
   <Motes box={[0,.5,-.6,1.4,1.5,4.5]} f={f} n={46} c="#ffe2a0" s={.016} o={.75}/>
  </group></group>}
