// Two half-built towers side by side. Floors slide in under the roof, the men ride up.
import React,{useMemo} from 'react'
import * as T from 'three'
import {metal,Part,project,stoneMat,once,rock,Blocks} from './matter'
import {builder,wallMat,flatMat} from './City'
import {FH,level} from './rig.mjs'
import {Steam} from './kit'
const {PI,sin,cos,min,max,floor,ceil}=Math
const IN=1.12,OUT=8.6,DEEP=7.2
const one=()=>1
function Tower({side,kind,f,s,who}:any){const L=level(s,f,who),x0=side<0?-OUT:IN,x1=side<0?-IN:OUT,mid=(x0+x1)/2,trim=side<0?'#d9dce6':'#f0dfc0',tint=side<0?'#ffffff':'#ffeccd'
 const g=useMemo(()=>{const b=builder(),m=builder();b.tower(kind,x0,x1,-FH*24,-.0,-DEEP,0,tint,0,19,25,y=>min(1,.55+(y+75)/90));for(let i=0;i<24;i++)b.slab(x0-.10,x1+.10,-FH*i-.34,-FH*i-.02,-DEEP-.1,.10,trim,one);m.tower(kind,x0,x1,0,FH,-DEEP,0,tint,2,19,25,one);m.slab(x0-.10,x1+.10,FH-.34,FH-.02,-DEEP-.1,.10,trim,one);return {b:b.done(),m:m.done()}},[])
 const roof=useMemo(()=>stoneMat(rock('concrete','#b9b2ae'),{vertexColors:true,envMapIntensity:.7}),[]),n=ceil(L-1e-6),swing=.25*sin(f*.035+side)
 const W=(k)=>k.walls.map(([q,b]:any)=><mesh key={q} geometry={b} material={wallMat(q)} castShadow receiveShadow/>)
 return <group><group position={[0,-.16,0]}>{W(g.b)}<mesh geometry={g.b.flat} material={flatMat()} castShadow receiveShadow/></group>
  {Array.from({length:max(0,n)},(_,i)=><group key={i} position={[0,FH*i-.16,0]} scale={[1,max(.002,min(i===n-1?9:1,L-i)),1]}>{W(g.m)}<mesh geometry={g.m.flat} material={flatMat()} castShadow receiveShadow/></group>)}
  <group position={[0,FH*L,0]}>
   <Blocks list={[[[mid,-.13,-DEEP/2],[OUT-IN+.5,.26,DEEP+.5],[0,0,0],'#efe8e2']]} mat={roof} r={.05} wear={.01}/>
   <Part m="paint" scale={.6} share={'frame'+side} make={k=>{const C='#b8452e',beam=(a,b,h=.34)=>{const v=b.map((x,i)=>x-a[i]),l=Math.hypot(...v),c=a.map((x,i)=>(x+b[i])/2),ry=Math.atan2(v[0],v[2]),rx=-Math.asin(v[1]/l);for(const [dx,dy,w,t] of [[0,h/2-.03,.24,.06],[0,-h/2+.03,.24,.06],[0,0,.06,h]]){const g=new T.BoxGeometry(w,t,l);g.translate(dx,dy,0);k.add(g,c,C,[rx,ry,0])}}
     const xs=[x0+.5,mid,x1-.5],zs=[-2.6,-6.6];for(const x of xs)for(const z of zs){beam([x,0,z],[x,3.4,z]);for(let y=.3;y<3.3;y+=.36)for(const e of [-.07,.07])k.ball([x+e,y,z+.18],.03,'#e06a4c')}
     for(const z of zs){beam([x0+.5,3.1,z],[x1-.5,3.1,z]);}for(const x of xs)beam([x,3.1,-2.6],[x,3.1,-6.6]);beam([x0+.5,.2,-6.6],[mid,3.0,-6.6],.2)}}/>
   <Part m="oak" scale={1.2} share={'planks'+side} make={k=>{for(let i=0;i<5;i++)for(let j=0;j<3;j++)k.soft([mid+side*1.4+j*.30-.3,.05+i*.075,-1.7+(i%2)*.06],[.27,.065,1.9],['#e2b27c','#d09a62','#eec793'][(i+j)%3],.01,[0,.12,0]);for(let i=0;i<4;i++)k.soft([mid-.6+i*.02,3.32,-4.6+i*.34],[6.2,.07,.31],'#d8a670',.01)}}/>
   <Part m="iron" share={'keg'+side} make={k=>{const x=side<0?-3.5:3.5;k.cyl([x,.22,-1.5],.19,.17,.44,'#4a7a5a',[0,0,0],22);for(const y of [.06,.22,.38])k.ring([x,y,-1.5],.19,.012,'#c9d0de',[PI/2,0,0]);for(let i=0;i<12;i++)k.ball([x+.1*cos(i*2.4),.44,-1.5+.1*sin(i*2.4)],.035,'#c98a5a')}}/>
   {/* derrick */}
   <group position={[mid+side*1.2,0,-4.6]} rotation-y={side*.6+swing}><Part m="enamel" share="derrick" make={k=>{const c='#e8b02a';for(const [a,b] of [[-.22,-.22],[.22,-.22],[-.22,.22],[.22,.22]])k.box([a,3.6,b],[.09,7.2,.09],c);for(let i=0;i<12;i++){const y=i*.6+.3;for(const e of [-.22,.22]){k.box([0,y,e],[.62,.05,.05],c,[0,0,i%2?.9:-.9]);k.box([e,y,0],[.05,.05,.62],c,[i%2?.9:-.9,0,0])}}const L=6.4,t=.75;k.box([cos(t)*L/2,1.2+sin(t)*L/2,.13],[L,.08,.08],c,[0,0,t]);k.box([cos(t)*L/2,1.2+sin(t)*L/2,-.13],[L,.08,.08],c,[0,0,t]);for(let i=0;i<14;i++){const d=i*.45+.2;k.box([cos(t)*d,1.2+sin(t)*d,0],[.05,.05,.32],c,[0,(i%2?.5:-.5),t])}k.cyl([cos(t)*L,1.2+sin(t)*L-1.6,0],.018,.018,3.2,'#2a2230',[0,0,0],6);k.soft([cos(t)*L,1.2+sin(t)*L-3.3,0],[.24,.34,.20],'#c8322c',.05);k.tube([[0,7.2,0],[cos(t)*L*.55,1.2+sin(t)*L*.55+1.2,0],[cos(t)*L,1.2+sin(t)*L,0]],.016,'#2a2230',12)}}/></group>
  </group></group>}
export function Race({f,s}:any){return <><Tower side={-1} kind="white" who="will" f={f} s={s}/><Tower side={1} kind="stone" who="craig" f={f} s={s}/></>}
