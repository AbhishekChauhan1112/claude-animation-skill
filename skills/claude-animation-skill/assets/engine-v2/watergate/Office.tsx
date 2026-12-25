// Democratic headquarters on the sixth floor: low glass partition, steel desks, typewriters, files pulled out, campaign posters.
import React,{useMemo} from 'react'
import * as T from 'three'
import {Part,stoneMat,once,carpet,tilesUp,plane,random,Air,field,fbm,noise} from './matter'
import {art} from './paint'
import {sign} from './Paper'
import {Phone} from './Lobby'
import {Glow,Motes} from './kit'
import {Torch,Glove} from './Effects'
import {PART,over,track} from './rig.mjs'
const {PI,sin,cos}=Math
const Z0=-4.2,H=2.75
const poster=(key,bg,big,sub,c)=>once('pst'+key,()=>{const a=art(700,1000,31+key.length),{g,path}=a;g.fillStyle=bg;g.fillRect(0,0,700,1000);if(key==='star'){for(let i=0;i<7;i++){g.fillStyle=i%2?'#f6f1e2':'#d8322c';g.fillRect(0,560+i*64,700,64)}}const star=(x,y,r,q)=>{let d='';for(let i=0;i<10;i++){const t=-PI/2+i*PI/5,k=i%2?r*.42:r;d+=(i?'L':'M')+(x+k*cos(t))+' '+(y+k*sin(t))}path(d+'Z',q,0)};if(key==='star')star(350,300,210,'#f6f1e2');else{for(let i=0;i<5;i++)star(130+i*110,120,44,c);for(let i=0;i<24;i++){g.fillStyle='#ffffff22';g.beginPath();g.moveTo(350,560);const t=i*PI/12;g.lineTo(350+900*cos(t),560+900*sin(t));g.lineTo(350+900*cos(t+.13),560+900*sin(t+.13));g.fill()}}
 g.textAlign='center';g.textBaseline='middle';g.fillStyle=key==='star'?'#1f3f8a':c;g.font='900 190px Lato';g.fillText(big,350,key==='star'?318:470);g.font='900 84px Lato';g.fillStyle=key==='star'?'#1f3f8a':'#ffffff';sub.forEach((t,i)=>{if(key==='star'){g.fillStyle='#f6f1e2';g.fillRect(40,690+i*110-52,620,104);g.fillStyle='#1f3f8a'}g.fillText(t,350,690+i*110,600)});a.tex.anisotropy=8;return a.tex})
// pebbled glass
const pebble=()=>once('pebble',()=>field(512,(u,v,o)=>{const a=noise(u*46,v*46,46,3),b=noise(u*90,v*90,90,5);o[0]=a*.8+b*.4;o[1]=o[2]=o[3]=255;o[4]=.25},6))
export function Desk({p,ry=0,c='#5f8a86',mess=1,seed=1,phone=1}:any){return <group position={p} rotation-y={ry}>
 <Part m="paint" scale={.6} share={'dsk'+c} make={k=>{for(const e of [-1,1]){k.soft([e*.52,.32,0],[.40,.60,.62],c,.012);for(let i=0;i<3;i++)k.soft([e*.52,.13+i*.19,.318],[.36,.17,.02],c,.008)}k.soft([0,.42,-.28],[.70,.38,.03],c,.006)}}/><Part m="gloss" share="dsktop" make={k=>{k.soft([0,.66,0],[1.52,.045,.74],'#e2d2b0',.012);k.soft([0,.66,0],[1.54,.030,.76],'#b9c0cc',.008)}}/><Part m="chrome" share="dskpull" make={k=>{for(const e of [-1,1])for(let i=0;i<3;i++)k.soft([e*.52,.16+i*.19,.334],[.13,.018,.016],'#f2f5fa',.005)}}/>
 {/* typewriter */}
 <group position={[-.30,.685,.02]}><Part m="plastic" share="typer" make={k=>{const c='#2f6f9a';const s=new T.Shape();s.moveTo(-.17,0);s.lineTo(.18,0);s.lineTo(.18,.035);s.lineTo(.03,.085);s.lineTo(.0,.13);s.lineTo(-.15,.135);s.quadraticCurveTo(-.18,.08,-.17,0);k.add(new T.ExtrudeGeometry(s,{depth:.38,bevelEnabled:true,bevelSize:.012,bevelThickness:.014,bevelSegments:3}),[.19,.012,0],c,[0,-PI/2,0]);k.cyl([0,.145,-.10],.022,.022,.44,'#1c1e28',[0,0,PI/2],20);for(let r=0;r<4;r++)for(let i=0;i<11;i++)k.soft([-.145+i*.029+r*.005,.052+r*.0145+.012,.150-r*.032],[.020,.012,.020],'#20222c',.004)}}/><Part m="paper" share="typedsheet" make={k=>k.box([0,.25,-.115],[.26,.24,.002],'#fffdf4',[-.18,0,0])}/></group>
 {phone>0&&<Phone p={[.52,.685,-.10]} ry={-.3} c={seed%2?'#22242e':'#c8322c'}/>}
 <Part m="paper" share={'mess'+seed+mess} make={k=>{const r=random(seed*77+3);for(let i=0;i<9*mess;i++)k.box([.02+r()*.62,.686+i*.0016,.04+r()*.26],[.19,.0012,.25],['#fffdf4','#fff6d8','#f4f8ff','#ffe9a0'][Math.floor(r()*4)],[0,(r()-.5)*1.4,0]);for(let i=0;i<8;i++)k.soft([.70-.02*r(),.69+i*.012,.22],[.24,.010,.30],['#e2b45a','#d99a4a','#e8c47a'][i%3],.003,[0,(r()-.5)*.12,0])}}/></group>}
function Files({p,out=[],n=3}:any){return <group position={p}><Part m="paint" scale={.6} share={'files'+n+out} make={k=>{const c='#8a9060';for(let j=0;j<n;j++){k.soft([j*.47,.68,0],[.45,1.36,.56],c,.01);for(let i=0;i<4;i++){const o=out.includes(j*4+i)?.30:0,y=.20+i*.33;k.soft([j*.47,y,.285+o],[.41,.30,.02],'#9aa06e',.006);if(o){for(const e of [-1,1])k.box([j*.47+e*.19,y-.03,.285+o/2],[.01,.20,o],c);k.box([j*.47,y-.13,.285+o/2],[.38,.01,o],c)}}}}}/><Part m="paper" share={'folders'+out} make={k=>{for(const q of out){const j=Math.floor(q/4),i=q%4;for(let t=0;t<9;t++)k.box([j*.47+(t%3-1)*.01,.24+i*.33,.31+t*.028],[.34,.25,.008],['#e8c47a','#f0d490','#d9ae5c'][t%3],[-.10+.03*(t%4),0,0])}}}/><Part m="chrome" share={'pulls'+n+out} make={k=>{for(let j=0;j<n;j++)for(let i=0;i<4;i++){const o=out.includes(j*4+i)?.30:0,y=.20+i*.33;k.soft([j*.47,y+.03,.305+o],[.13,.02,.02],'#f2f5fa',.006);k.box([j*.47,y+.09,.298+o],[.10,.045,.004],'#fff8e4')}}}/></group>}
export function Office({f,s,where}:any){const q=s.state,m=useMemo(()=>({c:stoneMat(carpet('dnc','#b0762c','#5e3414'),{n:1.0}),t:stoneMat(tilesUp(),{n:.5,envMapIntensity:.6}),w:new T.MeshStandardMaterial({color:'#e6d3a8',roughness:.9})}),[]),on=q.dark?over(q.dark,f,0):1,{z,top,x0,x1}=PART
 return <group><Air kind="office" power={.10+.40*on} fog={['#6a4a34',10,34]}/><hemisphereLight args={['#fff0d0','#8a5a34',.10+.42*on]}/>
  <directionalLight position={[2.0,5.0,4.2]} intensity={.12+1.15*on} color="#fff4dc" castShadow shadow-mapSize={[4096,4096]} shadow-bias={-.0004} shadow-normalBias={.012} shadow-radius={5} shadow-camera-left={-4.5} shadow-camera-right={4.5} shadow-camera-top={4.5} shadow-camera-bottom={-4.5} shadow-camera-near={.1} shadow-camera-far={15}/>
  <pointLight position={[-1.6,2.3,-2.3]} color="#ffe8c0" intensity={6*on} distance={6} decay={1.5}/><pointLight position={[1.8,2.3,.6]} color="#fff2dc" intensity={5*on} distance={6} decay={1.5}/>
  <mesh rotation-x={-PI/2} position={[0,0,0]} geometry={plane(12,10,.55)} material={m.c} receiveShadow/><mesh rotation-x={PI/2} position={[0,H,0]} geometry={plane(12,10,.55)} material={m.t}/>
  <mesh position={[0,H/2,Z0]} geometry={plane(12,H)} material={m.w} receiveShadow/><mesh position={[-3.4,H/2,0]} rotation-y={PI/2} geometry={plane(10,H)} material={m.w} receiveShadow/><mesh position={[3.6,H/2,0]} rotation-y={-PI/2} geometry={plane(10,H)} material={m.w} receiveShadow/>
  <Part m="walnut" scale={.5} share="skirting" make={k=>{k.soft([0,.07,Z0+.02],[12,.14,.03],'#8a5230',.008);k.soft([0,.84,Z0+.02],[12,.05,.03],'#8a5230',.008);for(let i=-9;i<9;i++)k.soft([i*.62+.3,.45,Z0+.012],[.56,.70,.02],'#e0a878',.01)}}/>
  {[-1.6,1.2].flatMap(x=>[-2.6,.4].map(zz=><group key={x+'/'+zz} position={[x,H-.004,zz]}><mesh rotation-x={PI/2}><planeGeometry args={[.55,1.2]}/><meshBasicMaterial color={[.25+2.2*on,.24+2.1*on,.24+1.75*on] as any} toneMapped={false}/></mesh>{on>.3&&<Glow p={[0,-.05,0]} w={1.9} h={.7} c="#fff0c8" o={.28*on}/>}</group>))}
  {/* wall: name of the committee, posters, clock */}
  <mesh position={[.10,2.34,Z0+.03]}><planeGeometry args={[3.5,.40]}/><meshStandardMaterial map={sign('dnc',1750,200,'#1f3f8a',[['DEMOCRATIC NATIONAL COMMITTEE',875,104,98,'#fffaf0']],{edge:'#fffaf0',worn:.1})} roughness={.5}/></mesh>
  {[['star','#1f3f8a','72',["VOTE '72",'DEMOCRATS'],'#fff',-1.5],['rays','#d8322c','WIN',['IN','NOVEMBER'],'#ffd25a',.42],['star','#1f3f8a','72',["VOTE '72",'DEMOCRATS'],'#fff',1.62]].map(([k,bg,b,t,c,x]:any,i)=><mesh key={i} position={[x,1.52,Z0+.02]} rotation-z={[-.012,.018,-.02][i]} receiveShadow><planeGeometry args={[.72,1.03]}/><meshStandardMaterial map={poster(k,bg,b,t,c)} roughness={.8}/></mesh>)}
  {/* the partition: teak rail, aluminium posts, pebbled glass */}
  <Part m="walnut" scale={.5} share="partwood" make={k=>{k.soft([(x0+x1)/2,top,z],[x1-x0+.08,.05,.09],'#e8b080',.012);k.soft([(x0+x1)/2,.20,z],[x1-x0,.40,.05],'#d89c6c',.01);k.soft([(x0+x1)/2,.42,z],[x1-x0+.04,.04,.07],'#e8b080',.01);const n=4;for(let i=0;i<=n;i++)k.soft([x0+(x1-x0)*i/n,top/2,z],[.05,top,.075],'#e8b080',.01)}}/>
  <mesh position={[(x0+x1)/2,(top+.42)/2,z]}><planeGeometry args={[x1-x0,top-.44]}/><meshPhysicalMaterial color="#cfe6dc" transparent opacity={.34+.16*over(q.frost,f,0)} roughness={.28} normalMap={pebble().normalMap} normalScale={new T.Vector2(.5,.5)} side={T.DoubleSide} depthWrite={false} envMapIntensity={1.2}/></mesh>
  <Files p={[-2.75,0,Z0+.32]} out={[2,7]}/><Files p={[2.1,0,Z0+.32]} out={[3]}/>
  <Desk p={[-1.45,0,.55]} ry={.10} seed={1}/><Desk p={[1.75,0,.35]} ry={-.14} c="#c87a3a" seed={2}/>
  <Part m="paper" share="floorpaper" make={k=>{const r=random(19);for(let i=0;i<16;i++)k.box([-.9+r()*2.2,.006+i*.0004,.2+r()*2.2],[.19,.0012,.25],['#fffdf4','#fff6d8','#f4f8ff'][i%3],[0,r()*6,0])}}/>
  {(q.lamps||[]).map(([id,to]:any)=>{const from=Array.isArray(id)?id:where(id,1);return <Torch key={String(id)} from={from} to={track(to,f)} o={over(q.lampPower,f,.5)}/>})}
  {q.palm&&<Glove at={track(q.palm.at,f)} from={q.palm.from} turn={over(q.palm.turn,f,1.2)} size={.23}/>}
  {/* a lifted ceiling tile and the hole for a microphone */}
  {q.peek&&<group position={[.55,H,-2.0]}><mesh rotation-x={PI/2} position={[0,-.002,0]}><planeGeometry args={[.46,.46]}/><meshBasicMaterial color="#120c12"/></mesh><mesh position={[.24,-.05,.05]} rotation={[1.32,.12,.2]} castShadow><boxGeometry args={[.45,.45,.02]}/><meshStandardMaterial color="#efe6d2" roughness={.9}/></mesh></group>}
  <Part m="paint" share="plantpot" make={k=>k.turn([[0,0],[.15,0],[.20,.34],[.17,.34],[.14,.28],[0,.28]],[-2.95,0,-.6],'#e8e0d0')}/>
  <Motes box={[0,.3,.4,5,2.2,4]} f={f} n={30} c="#fff0cc" s={.018} o={.45} rise={.001}/>
 </group>}
