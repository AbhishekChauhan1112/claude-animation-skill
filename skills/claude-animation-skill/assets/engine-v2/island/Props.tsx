// Things the story hangs on: the chart on the pilot's knee, the flying scarf, and leaves close to the lens.
import React,{useMemo} from 'react'
import * as T from 'three'
import {art,ink} from './paint'
import {Part,Ballast,metal,TONE,random} from './matter'
import {Ribbon,JUNGLE} from './Island'
import {chartSheet,W,H} from './Chart'
import {mark} from './Cast'
import {NECK,CHART,clamp,ease,path} from './rig.mjs'
const {PI,sin,cos,min,max}=Math
// ---- the chart. CHART in rig.mjs turns a place at sea into a place on paper, so paper and sea agree.
function drawChart(a,isles,f,lap){const {g}=a,n=lap.count?clamp((f-lap.count[0])/(lap.count[1]-lap.count[0]))*isles.length:isles.length
 g.setTransform(1.6,0,0,1.6,0,0);g.drawImage(chartSheet(),0,0,W,H);g.textAlign='center';g.textBaseline='middle'
 // His own count, in soft blue pencil: a loose ring and a number on every island
 isles.forEach((q,i)=>{if(i>=n)return;const [x,y]=CHART(q[0],q[1]),e=min(1,n-i),z=1+.35*(1-ease(e));g.save();g.translate(x,y);g.rotate(.07*sin(i*2.7));g.fillStyle='#f6ecd0e0';g.beginPath();g.ellipse(0,0,35*z,31*z,0,0,7);g.fill();g.strokeStyle='#1d3f8f';g.lineWidth=4.5;g.beginPath();for(let k=0;k<=40;k++){const t=-1.2+k/40*6.7;g.lineTo((36+1.5*sin(t*2+i))*z*cos(t),(32+k*.05)*z*sin(t))}g.stroke();g.font=`italic 700 ${52*z}px "Liberation Serif",serif`;g.fillStyle='#1d3f8f';g.fillText(String(i+1),-1,3);g.restore()})
 if(lap.draw){const [x,y]=CHART(...(lap.at as [number,number])),t=clamp((f-lap.draw[0])/(lap.draw[1]-lap.draw[0]));g.strokeStyle='#d41525';for(const [w,o,d] of [[11,1,0],[5,.55,3]] as any){g.globalAlpha=o;g.lineWidth=w;g.beginPath();for(let j=0;j<=60*t;j++){const [X,Y]=stroke(x,y,j/60);g.lineTo(X+d,Y-d)}if(t>0)g.stroke()}g.globalAlpha=1
  const m=clamp((f-lap.draw[1]-5)/7);if(m>0){g.font='italic 700 72px "Liberation Serif",serif';g.fillStyle='#d41525';g.globalAlpha=m;g.lineWidth=16;g.strokeStyle='#f1ead0d8';g.strokeText('12',x,y+4);g.fillText('12',x,y+4);g.globalAlpha=1}}
 a.tex.needsUpdate=true}
// The pencil line round the new island: long and narrow, like the thing itself
export const stroke=(x,y,t)=>{const a=-2.2+t*6.6;return [x+118*cos(a)*(1+.03*sin(a*3)),y+52*sin(a)*(1+.05*cos(a*2))]}
const SW=1.52,SH=1.90,onSheet=(x,y)=>[(x/W-.5)*SW,0,(y/H-.5)*SH]
const crease=(v,at,w)=>Math.max(0,1-Math.abs(v-at)/w)
const bulge=(x,z)=>.062+.026*Math.pow(Math.abs(x)/.76,3)+.010*sin(x*4.2+1)+.008*sin(z*3.1)+.020*crease(x,-SW/6,.16)-.014*crease(x,SW/6,.16)+.016*crease(z,-SH/4,.16)-.012*crease(z,0,.16)+.016*crease(z,SH/4,.16)
// A round ink hand on a line arm, as the drawn figures have
function Fist({p,from,r=.085}:any){const g=useMemo(()=>new T.SphereGeometry(r,28,20),[]),t=useMemo(()=>new T.MeshBasicMaterial({color:ink,toneMapped:false}),[]);t.onBeforeCompile=mark;const c=new T.CatmullRomCurve3([p,[(p[0]+from[0])/2+.05,(p[1]+from[1])/2+.10,(p[2]+from[2])/2],from].map(a=>new T.Vector3(...(a as [number,number,number]))));return <><mesh geometry={g} material={t} position={p} castShadow/><mesh material={t} geometry={new T.TubeGeometry(c,24,.036,10)} castShadow/></>}
export function Lap({f,isles,lap}:any){const a=useMemo(()=>{const a=art(W*1.6,H*1.6);a.tex.anisotropy=16;return a},[]);drawChart(a,isles,f,lap)
 const sheet=useMemo(()=>{const g=new T.PlaneGeometry(SW,SH,96,120);g.rotateX(-PI/2);const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,bulge(p.getX(i),p.getZ(i)));g.computeVertexNormals();return g},[])
 const t=lap.draw?clamp((f-lap.draw[0])/(lap.draw[1]-lap.draw[0])):0,c=lap.at?CHART(...(lap.at as [number,number])):[0,0],gone=lap.draw?ease((f-lap.draw[1]-10)/9):0,on=lap.draw&&stroke(c[0],c[1],t),lift=lap.draw?.42*(1-ease((f-lap.draw[0]+9)/9))+.30*ease((f-lap.draw[1])/9):0
 const tip=on?onSheet(on[0],on[1]):[0,0,0],T0=on?[tip[0]+lift*.5+1.1*gone,bulge(tip[0],tip[2])+lift,tip[2]+lift*.3+.5*gone]:null,dir=[.40,.80,.44]
 // While he counts, the other hand taps along the islands
 const k=lap.count?clamp((f-lap.count[0])/(lap.count[1]-lap.count[0]))*isles.length:0,j=min(isles.length-1,Math.floor(k)),u=k-Math.floor(k),A=isles[j]&&CHART(isles[j][0],isles[j][1]),B=isles[min(isles.length-1,j+1)]&&CHART(isles[min(isles.length-1,j+1)][0],isles[min(isles.length-1,j+1)][1]),e=ease((u-.35)/.65),q=A&&onSheet(A[0]+(B[0]-A[0])*e+66,A[1]+(B[1]-A[1])*e+74)
 const away=lap.count?ease((f-lap.count[1]+1)/6):0
 return <group>
  <Part m="leather" make={k=>{k.soft([0,-1.1,.1],[5.4,.3,5.0],'#4a2c22',.1);for(const e of [-1,1]){k.cyl([e*.82,-.55,.5],.46,.42,3.2,'#34405f',[PI/2,0,0],40);k.cyl([e*.82,-.56,-1.05],.465,.465,.09,'#28324e',[PI/2,0,0],40)}}}/>
  <Part m="wood" scale={1.1} make={k=>{k.soft([0,-.005,.0],[1.76,.06,2.16],'#ffffff',.025)}}/>
  <Part m="brass" make={k=>{k.soft([0,.075,-.98],[.62,.05,.17],TONE.brass,.02);k.cyl([0,.115,-.93],.045,.045,.50,TONE.brass,[0,0,PI/2],20);for(const e of [-1,1])for(const z of [-1.02,1.02])k.cyl([e*.83,.028,z],.026,.030,.02,TONE.brass)
   for(const e of [-1,0,1]){k.hoop([e*.72,.12,-1.62],.27,.030,TONE.brass,[PI/2-.45,0,0])}}}/>
  <Part m="iron" make={k=>{k.soft([0,.02,-1.72],[2.7,.12,.86],'#2b2f3a',.05,[.45,0,0])}}/>
  {[-1,0,1].map(e=><group key={e} position={[e*.72,.115,-1.625]} rotation-x={-PI/2+.45}><mesh><circleGeometry args={[.262,40]}/><meshStandardMaterial map={dial(e)} roughness={.35}/></mesh><mesh position-z={.012} rotation-z={.9-e*.7+.05*sin(f*.5+e)}><planeGeometry args={[.018,.34]}/><meshBasicMaterial color="#e8452e" toneMapped={false}/></mesh></group>)}
  <mesh geometry={sheet} castShadow receiveShadow><meshStandardMaterial map={a.tex} color="#e4dac8" roughness={.88} side={T.DoubleSide} envMapIntensity={.6}/></mesh>
  <Fist p={[-.70,.10,.52]} from={[-1.5,.45,1.9]}/>
  {lap.count&&q&&<Fist p={[q[0]+.40*away,bulge(q[0],q[2])+.09+.11*Math.pow(sin(PI*clamp(u)),2)+.25*away,q[2]+.45*away]} from={[1.45,.75,1.75]}/>}
  {lap.tap&&<Fist p={[onSheet(...(lap.tap as [number,number]))[0]+.10*sin(f*.16),.17+.07*Math.abs(sin(f*.42)),onSheet(...(lap.tap as [number,number]))[2]+.07*cos(f*.19)]} from={[1.45,.75,1.9]}/>}
  {T0&&gone<1&&<><Pencil tip={T0} dir={dir}/><Fist p={[T0[0]+dir[0]*.36,T0[1]+dir[1]*.36,T0[2]+dir[2]*.36]} from={[1.5,.95,1.8]}/></>}</group>}
const store:any={};function dial(e){if(store[e])return store[e];const a=art(256,256),{oval,path:P,g}=a;oval(128,128,126,126,'#12151c');for(let i=0;i<12;i++){const t=i*PI/6;P(`M${128+92*cos(t)} ${128+92*sin(t)} L${128+112*cos(t)} ${128+112*sin(t)}`,null,i%3?5:9,'#f4e9cc')}oval(128,128,13,13,'#ffc247');return store[e]=a.tex}
function Pencil({tip,dir}:any){const q=useMemo(()=>new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(...(dir as [number,number,number])).normalize()),[]);return <group position={tip} quaternion={q}><Part m="gloss" make={k=>{k.cyl([0,.03,0],.030,.002,.06,'#d41525',[0,0,0],20);k.cyl([0,.10,0],.042,.026,.08,'#e9c48a',[0,0,0],20);k.cyl([0,.52,0],.042,.042,.76,'#c8202c',[0,0,0],6);k.cyl([0,.93,0],.044,.044,.07,'#d9dde6',[0,0,0],20)}}/></group>}
// ---- the scarf between his neck and the tree. keys: [frame, x, y, z]
export function Loose({keys,f,turn=null}:any){if(f<keys[0][0]||f>=keys.at(-1)[0])return null;const p=path(keys,f),n=path(keys,min(keys.at(-1)[0],f+1)),d=[n[0]-p[0],n[1]-p[1],n[2]-p[2]],t=f-keys[0][0],w=turn===null?1:1-ease((f-keys.at(-1)[0]+9)/8),yaw=turn===null?PI/2+.30*sin(t*.23):Math.atan2(d[2],-d[0])+.35*sin(t*.23)
 return <group position={p as any} rotation={[.5*w*sin(t*.31),yaw*w+(turn??0)*(1-w),.55*w*sin(t*.27+1)]}><Ribbon f={f*1.9} hang={.12} wind={1.5}/></group>}
// ---- leaves at the edges of the picture. The lens stands inside something.
export function Veil({eye,aim,f,open=1}:any){const g=useMemo(()=>new T.Object3D(),[]);g.position.set(...(eye as [number,number,number]));g.up.set(0,1,0);g.lookAt(...(eye.map((v,i)=>2*v-aim[i]) as [number,number,number]));g.updateMatrix();const leaves=useMemo(()=><Ballast kind="broad" count={150} seed={91} gloss={.5} cols={['#2c7f3d','#1f6b38','#3f9e42','#174f33']} place={r=>{const a=r()*2*PI,k=.40+.30*r(),d=.92+.5*r();return [k*.70*cos(a)*d*1.02,-d,.145*(.8+.5*r()),k*1.18*sin(a)*d-.12]}}/>,[])
 return <group position={g.position} rotation={g.rotation}><group position={[.012*sin(f*.09),.010*sin(f*.07),0]} scale={[open,open,1]}>{leaves}</group></group>}

// Worn round the neck, streaming back along the aircraft
export function Streamer({plane,f}:any){return <group position={[plane[0],plane[1],plane[2]]} rotation={[plane[4],plane[3],plane[5],'YXZ']}><group position={NECK as any} rotation={[0,PI/2+.10*sin(f*.21),.10]}><Ribbon f={f*1.7} hang={.02} wind={1.5}/></group></group>}
