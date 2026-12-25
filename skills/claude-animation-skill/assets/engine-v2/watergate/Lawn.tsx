// 9 August 1974: the south lawn, the White House and the helicopter with its door open.
import React,{useMemo} from 'react'
import * as T from 'three'
import {Part,stoneMat,Ballast,plane,once,field,fbm,noise,metal,tools,project,random} from './matter'
import {Sky,Light} from './Sky'
import {Tree} from './Avenue'
import {art} from './paint'
import {House,Fountain} from './House'
import {seal} from './Seal'
import {Globe} from './Avenue'
import {STEP,HELI,over} from './rig.mjs'
const {PI,sin,cos,abs,max,min,hypot}=Math
const grass=()=>once('grass',()=>field(1024,(u,v,o)=>{const a=fbm(u,v,5,4,3),g=noise(u*280,v*280,280,5),h=noise(u*110,v*140,140,9),m=Math.floor(v*8)%2?1.07:.94,s=(.62+.36*a+.34*(g-.5)+.18*(h-.5))*m;o[0]=g*.6+h*.4;o[1]=104*s;o[2]=176*s;o[3]=62*s;o[4]=.95},6))
// ---- the helicopter. Nose to the left, dark green below, white above. x along the body, origin on the grass under the door
const ST:any[]=[[-3.45,1.02,.02,.02],[-3.38,1.04,.34,.30],[-3.1,1.12,.62,.56],[-2.6,1.24,.86,.76],[-1.9,1.42,.96,1.00],[-1.0,1.46,.98,1.06],[1.6,1.46,.98,1.06],[2.6,1.52,.92,.98],[3.6,1.72,.66,.70],[4.8,1.98,.38,.42],[6.0,2.18,.24,.28],[6.7,2.30,.16,.20]]
const hullAt=x=>{for(let i=0;i<ST.length-1;i++)if(x<=ST[i+1][0]){const a=ST[i],b=ST[i+1],t=(x-a[0])/(b[0]-a[0]),s=t*t*(3-2*t)*.5+t*.5;return a.map((v,k)=>v+(b[k]-v)*s)}return ST[ST.length-1]}
function hull(){const n=170,m=72,P:number[]=[],C:number[]=[],ix:number[]=[],c=new T.Color('#ffffff');for(let i=0;i<=n;i++){const x=-3.45+10.15*i/n,[,y,w,h]=hullAt(x);for(let j=0;j<=m;j++){const t=j/m*2*PI,co=cos(t),si=sin(t),e=.62,z=Math.sign(co)*Math.pow(abs(co),e)*w,v=y+Math.sign(si)*Math.pow(abs(si),e)*h;P.push(x,v,z);C.push(c.r,c.g,c.b)}}
 for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=i*(m+1)+j;ix.push(a,a+m+1,a+1,a+1,a+m+1,a+m+2)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Array(P.length/3*2).fill(0),2));g.setIndex(ix);g.computeVertexNormals();return g}
// The paint is worked out per pixel, so the gold line and the cockpit panes have clean edges
const livery=()=>once('livery',()=>{const m=(metal('enamel') as any).clone();m.onBeforeCompile=q=>{q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 hull;').replace('#include <begin_vertex>','#include <begin_vertex>\nhull=position;');q.fragmentShader=q.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 hull;').replace('#include <color_fragment>',`float up=hull.y-1.62-max(0.,hull.x-2.2)*.17;vec3 white=vec3(.96,.95,.91),gold=vec3(.80,.52,.10),green=vec3(.013,.10,.045);
 diffuseColor.rgb=mix(green,mix(gold,white,smoothstep(.052,.056,up)),smoothstep(-.002,.002,up));float x=hull.x+3.1,z=abs(hull.z);
 float seam=step(abs(mod(hull.x+.4,1.15)-.5),.006)*step(-2.2,hull.x);diffuseColor.rgb*=1.-.28*seam;float pane=step(-.02,x)*step(x,1.12)*step(1.68+.02*x,hull.y)*step(hull.y,2.00+.17*x)*step(.03,z)*step(.035,abs(x-.54))*(1.-step(x,.35)*step(abs(z-.30),.025));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.008,.014,.035),pane);`)};return m})
const title=()=>once('usa',()=>{const a=art(2048,160),{g}=a;g.clearRect(0,0,2048,160);g.font='700 118px "Liberation Serif"';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#17352a';(g as any).letterSpacing='14px';g.fillText('UNITED STATES OF AMERICA',1024,84,2000);a.tex.anisotropy=16;return a.tex})
export function Helicopter({f,rotor=0}:any){const g=useMemo(hull,[]),sp=rotor*f
 return <group><mesh geometry={g} material={livery()} castShadow receiveShadow/>
  <Part m="enamel" share="heliroof" make={k=>{const w='#fbfaf4';k.add(new T.CapsuleGeometry(.44,2.3,10,30).scale(1,1,1.35),[-.2,2.60,0],w,[0,0,PI/2]);for(const e of [-1,1])k.add(new T.CapsuleGeometry(.26,1.1,8,24),[-1.35,2.62,e*.36],w,[0,0,PI/2]);k.add(new T.CapsuleGeometry(.34,1.5,8,24).scale(1,1,.9),[1.6,.62,1.02],'#1f5a3c',[0,0,PI/2]);k.add(new T.CapsuleGeometry(.34,1.5,8,24).scale(1,1,.9),[1.6,.62,-1.02],'#1f5a3c',[0,0,PI/2]);
    const s=new T.Shape();s.moveTo(-.35,0);s.lineTo(.75,0);s.lineTo(1.15,2.0);s.lineTo(.62,2.05);s.closePath();k.add(new T.ExtrudeGeometry(s,{depth:.10,bevelEnabled:true,bevelSize:.03,bevelThickness:.04}),[5.9,2.3,-.05],'#1f5a3c');k.soft([6.4,3.55,-.6],[.5,.06,1.3],'#fbfaf4',.02)}}/>
  <Part m="iron" share="rotorhead" make={k=>{k.cyl([0,3.20,0],.09,.13,.5,'#5a6278',[0,0,0],20);k.cyl([0,3.44,0],.24,.24,.10,'#3a4152',[0,0,0],24);for(const [x,z] of [[1.6,1.12],[1.6,-1.12],[4.9,0]]){k.cyl([x,x>4?.95:.45,z],.045,.045,x>4?1.9:.5,'#8a93a6',[0,0,0],12)}}}/><Part m="rubber" share="heliwheels" make={k=>{for(const [x,z] of [[1.6,1.02],[1.6,1.24],[1.6,-1.02],[1.6,-1.24],[4.9,.10],[4.9,-.10]])k.add(new T.TorusGeometry(.13,.085,14,30),[x,.21,z],'#22202a')}}/>
  <group position={[0,3.46,0]} rotation-y={sp}><Part m="iron" share="blades" make={k=>{for(let i=0;i<5;i++){const a=i*2*PI/5;for(let j=0;j<9;j++){const r=.5+j*.86;k.soft([cos(a)*r,-.010*j*j*.5,-sin(a)*r],[.92,.035,.30],j===8?'#ffc63a':'#3a4256',.012,[0,a,-.010*j])}}}}/></group>
  <group position={[6.95,4.2,-.12]} rotation-z={sp*2.3}><Part m="iron" share="tailrotor" make={k=>{for(let i=0;i<5;i++){const a=i*2*PI/5;k.soft([cos(a)*.42,sin(a)*.42,0],[.84,.12,.025],'#3a4256',.01,[0,0,a])}k.cyl([0,0,0],.09,.09,.16,'#5a6278',[PI/2,0,0],16)}}/></group>
  {/* cockpit glass, windows, letters */}
  <Part m="lacquer" share="heliglass" make={k=>{const c='#18243c';for(const e of [-1,1]){for(let i=0;i<5;i++){if(e>0&&i===0)continue;k.soft([-.15+i*.62,1.60,e*.985],[.36,.38,.05],'#0c1424',.09)}}}}/><Part m="nirosta" share="helitrim" make={k=>{for(let i=1;i<5;i++)for(const q of [-1,1]){k.soft([-.15+i*.62+q*.20,1.60,.99],[.03,.44,.04],'#eef2f8',.01);k.soft([-.15+i*.62,1.60+q*.21,.99],[.42,.03,.04],'#eef2f8',.01)}}}/>
  <mesh position={[1.36,2.06,.958]} rotation-x={-.30}><planeGeometry args={[3.7,.29]}/><meshStandardMaterial map={title()} transparent roughness={.4} polygonOffset polygonOffsetFactor={-2}/></mesh>
  <mesh position={[-1.95,1.22,.985]}><circleGeometry args={[.22,40]}/><meshStandardMaterial map={seal()} transparent roughness={.35} polygonOffset polygonOffsetFactor={-3}/></mesh>
  <Part m="chrome" share="heliexhaust" make={k=>{for(const e of [-1,1]){k.turn([[.20,0],[.24,.05],[.20,.10],[.15,.06]],[-2.10,2.62,e*.36],'#eef2f8',[0,0,PI/2],30)}k.cyl([-3.62,1.06,0],.012,.012,.5,'#eef2f8',[0,0,PI/2],8);for(const e of [-1,1]){k.tube([[1.0,1.05,e*.86],[1.3,.80,e*1.02]],.04,'#dfe5ee',6);k.tube([[2.2,1.05,e*.86],[1.95,.80,e*1.02]],.04,'#dfe5ee',6)}}}/>
  <Part m="nirosta" share="heliseams" make={k=>{for(const x of [-1.72,.95,2.35])for(const y of [1.05])k.box([x,y-.0,y>2?.80:.97],[.010,.40,.012],'#8a93a6',[y>2?-.55:0,0,0]);for(let i=0;i<58;i++)k.ball([-1.7+i*.075,1.225,.984],.0065,'#6a8a78')}}/>
  {/* the open front door: dark inside, a lit wall, folding steps with rails, a red runner */}
  <mesh position={[-1.18,1.60,.995]}><planeGeometry args={[.80,1.56]}/><meshStandardMaterial color="#3a2a24" roughness={1}/></mesh><mesh position={[-1.18,1.98,1.0]}><planeGeometry args={[.70,.72]}/><meshStandardMaterial color="#c9a878" emissive="#c98a4a" emissiveIntensity={.35} roughness={.9}/></mesh>
  <Part m="nirosta" share="helidoor" make={k=>{for(const e of [-1,1])k.soft([-1.18+e*.43,1.60,1.01],[.07,1.66,.10],'#eef2f8',.02);k.soft([-1.18,2.42,1.01],[.93,.07,.10],'#eef2f8',.02);for(const e of [-1,1]){k.soft([-1.18+e*.40,.46,1.52],[.04,.10,1.36],'#dfe5ee',.012,[.72,0,0]);k.tube([[-1.18+e*.42,1.55,1.08],[-1.18+e*.42,1.42,1.35],[-1.18+e*.42,.72,2.02]],.016,'#ffffff',16);for(const [y,z] of [[1.12,1.30],[.72,1.68]])k.cyl([-1.18+e*.42,y,z],.010,.010,.62,'#ffffff')}for(let i=0;i<5;i++)k.soft([-1.18,STEP.y-.03-i*.19,1.12+i*.215],[.80,.04,.23],'#cfd6e2',.01)}}/>
  <Part m="cloth" share="runner" make={k=>{for(let i=0;i<5;i++)k.box([-1.18,STEP.y-.006-i*.19,1.12+i*.215],[.56,.010,.232],'#c8241f');k.box([-1.18,.012,3.6],[.86,.02,3.2],'#c8241f');for(const e of [-1,1])k.box([-1.18+e*.38,.024,3.6],[.03,.004,3.2],'#ffcf62')}}/>
 </group>}
export function Lawn({f,s}:any){const q=s.state,m=useMemo(()=>stoneMat(grass(),{n:1.1,envMapIntensity:.5}),[]),r=q.rotor?over(q.rotor,f,0):0
 return <group><Sky time="day" f={f} seed={q.seed??3.1}/><Light time="day" at={q.stage||[0,1.5,0,9]} sun={[-.42,.72,.62]}/>
  <mesh rotation-x={-PI/2} geometry={useMemo(()=>plane(260,200,.16),[])} material={m} receiveShadow/><Ballast kind="blade" seed={5} count={15000} cols={['#7cc84a','#5aa83c','#94d65a','#4a9438']} place={r=>{const x=(r()-.5)*15,z=6.5-r()*11;return abs(x+1.18)<.5&&z>1.9&&z<5.3?null:[x,z,.05+.035*r(),.03]}}/>
  <House f={f} p={[-6.2,0,-47]}/>{[[-17,-33,2.2],[-12,-38,1.8],[17,-32,2.3],[12.5,-38,1.7],[-24,-28,2.6],[25,-27,2.7]].map(([x,z,k],i)=><Tree key={i} p={[x,0,z]} k={k} seed={i+1}/>)}
  <group position={[q.car?.x??0,q.car?.y??0,HELI.z]}><Helicopter f={f} rotor={r}/></group>
 </group>}
// The same front at night, with its fountain
export function HouseNight({f,s}:any){const m=useMemo(()=>stoneMat(grass(),{n:1.0,color:'#7a9a8a',envMapIntensity:.4}),[]);return <group><Sky time="night" f={f} seed={s.state.seed??2.6}/><Light time="night" at={[0,3,6,24]}/><mesh rotation-x={-PI/2} geometry={useMemo(()=>plane(260,200,.16),[])} material={m} receiveShadow/><House f={f} night={1}/><Fountain p={[0,0,24]} f={f} night/>
  <Part m="concrete" share="drive" make={k=>{k.add(new T.TorusGeometry(6.2,1.0,4,70).scale(1,1,.03),[0,.02,24],'#b9b0a4',[PI/2,0,0])}}/>{[[-24,2,2.9],[-18.5,10,2.2],[24,2,2.9],[19,10,2.3],[-15.5,20,1.7],[16,20,1.7]].map(([x,z,k],i)=><Tree key={i} p={[x,0,z]} k={k} seed={i+1}/>)}
  {[-9.5,9.5].map(x=><Globe key={x} x={x} z={17}/>)}</group>}
