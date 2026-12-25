// The palace prison: rough blocks, wet joints, straw, a barred window with the moon in it.
import React,{useMemo} from 'react'
import * as T from 'three'
import {Glow,Motes} from './kit'
import {Air,Part,Blocks,masonry,rock,relief,stoneMat,metal,random,tools,project} from './matter'
import {art} from './paint'
import {BARS,DOOR,doorAt,ease} from './rig.mjs'
const {PI,sin,cos}=Math
const WALL=()=>masonry('cell',{rows:6,wide:2.0,cols:['#6b6a80','#7b768c','#5a5c76','#857f8e','#6f6478'],joint:'#24233a',wet:1,rough:.84,seed:19})
export const WIN=[.42,2.02]
export function Cell({f=0,s}:any){const q=s.state,D=s.light==='dawn'?1:q.dawn?ease((f-q.dawn[0])/(q.dawn[1]-q.dawn[0])):0,mx=(a,b)=>a+(b-a)*D,cx=(a,b)=>new T.Color(a).lerp(new T.Color(b),D)
 const shaft=useMemo(()=>{const q=new T.BufferGeometry(),y=WIN[1];q.setAttribute('position',new T.Float32BufferAttribute([WIN[0]-.30,y+.2,-1.5,WIN[0]+.30,y+.2,-1.5,-.95,.05,.25,.10,.05,.25],3));q.setAttribute('uv',new T.Float32BufferAttribute([.2,1,.8,1,.05,0,.95,0],2));q.setIndex([0,2,1,1,2,3]);return q},[])
 const g=useMemo(()=>{const w=WALL(),r=random(733),k=tools(),fl=masonry('cellfloor',{rows:4,wide:1.3,cols:['#5f5a6c','#6c6676','#544f62','#746b78'],joint:'#22202e',wet:.7,rough:.86,seed:27,bevel:.07,chip:.8})
  for(let i=0;i<2600;i++){const a=r()*6.283,q=Math.pow(r(),.6),x=-.15+q*1.45*cos(a),z=-.75+q*.85*sin(a),l=.10+.18*r(),h=.012+.085*(1-q)*r();k.add(new T.BoxGeometry(l,.0045,.0065),[x,h,z],['#d9b25a','#c4963f','#ecd07e','#a87a30','#e0bd68'][Math.floor(r()*5)],[(r()-.5)*.3,r()*6.283,(r()-.5)*.45])}
  const b=art(512,512,2);const v=b.g.createLinearGradient(0,0,0,512);v.addColorStop(0,'#ffffffb0');v.addColorStop(1,'#ffffff00');for(let i=0;i<4;i++){b.g.fillStyle=v;b.g.beginPath();b.g.moveTo(130+i*68,0);b.g.lineTo(176+i*68,0);b.g.lineTo(120+i*92,512);b.g.lineTo(40+i*92,512);b.g.fill()}
  return {w:relief(-2.6,2.6,3.6,w,.48,.10,null),side:relief(-3.2,4.4,3.6,w,.48,.10,null),m:stoneMat(w,{n:1.5,envMapIntensity:.7}),straw:k.done(),sm:new T.MeshStandardMaterial({vertexColors:true,roughness:.62,envMapIntensity:.5}),fl:(()=>{const q=stoneMat(fl,{n:1.1,envMapIntensity:.7});for(const k of ['map','normalMap','roughnessMap']){q[k]=q[k].clone();q[k].repeat.set(2.4,5.3);q[k].needsUpdate=true}return q})(),beam:b.tex,sill:metal('wood')}},[])
 const sky=new T.Color(.34,.52,1.25).lerp(new T.Color(2.1,1.5,.9),D),key=cx('#a9c2ff','#ffd08a')
 return <group><color attach="background" args={['#100f20']}/><Air kind="night" power={mx(.55,.80)} fog={['#'+cx('#2a3166','#8a6a70').getHexString(),5,15]}/><hemisphereLight color={cx('#7f95ea','#ffdcb8')} groundColor={cx('#3a2c44','#6a5060')} intensity={mx(1.75,1.0)}/>
  <directionalLight position={[2.1,3.6,3.4]} intensity={mx(2.1,1.0)} color={cx('#93abff','#ffe2c0')}/>
  {/* Moonbeam through the window. Bars cast their own shadows */}
  <spotLight position={[WIN[0]+mx(1.05,.62),WIN[1]+mx(1.62,1.18),-3.65]} target-position={[mx(-.42,-.36),mx(.55,.70),mx(-.15,.05)]} color={key} intensity={mx(150,170)} angle={.36} penumbra={.25} distance={14} decay={1.4} castShadow shadow-mapSize={[2048,2048]} shadow-bias={-.0006} shadow-normalBias={.01}/>
  <pointLight position={[-1.45,1.75,1.25]} color="#ff9a3a" intensity={mx(15,2.8)*(1+.07*sin(f*.9)+.05*sin(f*1.7))} distance={5} decay={1.5}/>
  {/* Back wall in four pieces around the window */}
  <Back g={g}/>
  <mesh geometry={g.side} material={g.m} position={[-1.75,0,-.2]} rotation-y={PI/2} receiveShadow castShadow/><mesh geometry={g.side} material={g.m} position={[1.75,0,-.2]} rotation-y={-PI/2} receiveShadow castShadow/>
  <mesh rotation-x={-PI/2} position={[0,0,0]} material={g.fl} receiveShadow><planeGeometry args={[6,13.3]}/></mesh>
  <mesh geometry={g.straw} material={g.sm} castShadow receiveShadow/>
  <mesh position={[WIN[0],WIN[1],-2.6]}><planeGeometry args={[3.2,2.6]}/><meshBasicMaterial color={sky} fog={false} toneMapped={false}/></mesh>
  <Glow p={[WIN[0],WIN[1],-1.5]} w={1.9} c={D>.5?'#ffcf8a':'#7f9cff'} o={.40*Math.abs(1-2*D)+.06}/>
  <Part m="iron" make={k=>{for(let i=0;i<4;i++)k.cyl([WIN[0]-.24+i*.16,WIN[1],-1.78],.022,.022,.78,'#4a4c5e');k.cyl([WIN[0],WIN[1]+.02,-1.78],.016,.016,.78,'#4a4c5e',[0,0,PI/2]);
   // Ring and hanging chain
   k.hoop([-1.05,1.45,-1.56],.075,.016,'#5a5c70');for(let i=0;i<9;i++)k.add(new T.TorusGeometry(.034,.0095,8,18).scale(.72,1.25,1),[-1.05,1.33-i*.070,-1.56],'#5a5c70',[0,i%2?PI/2:0,0])}}/>
  {q.bars&&<Bars a={doorAt(s,f)}/>}
  <Blocks mat={g.sill} list={Array.from({length:5},(_,i)=>[[0,3.42,-1.3+i*1.35],[3.7,.24,.26],[0,0,0],'#8a6a58'])}/>
  <Part m="china" make={k=>{k.turn([[0,.012],[.07,.02],[.105,.075],[.112,.075],[.08,.008],[.05,0]],[.95,0,.35],'#9a6a4a')}}/>
  {/* Slanting light with dust in it */}
  {[-.12,0,.12].map((o,i)=><mesh key={i} geometry={shaft} position={[o,0,0]}><meshBasicMaterial map={g.beam} color={cx('#7f9cff','#ffc070')} transparent opacity={mx(.15,.24)} depthWrite={false} side={T.DoubleSide} blending={T.AdditiveBlending} fog={false} toneMapped={false}/></mesh>)}
  <Motes box={[-.1,.2,-.6,1.7,1.9,1.6]} f={f} n={54} c={D>.5?'#ffe2a0':'#b9ccff'} s={.016} o={.85}/>
 </group>}
// Wall with a square window, built from the same stone picture so every joint runs through
function Back({g}:any){const h=useMemo(()=>{const w=WALL(),make=(a,b,y0,y1)=>{const q=relief(a,b,y1-y0,{at:(u,v)=>w.at(u,v+y0*.48)} as any,.48,.10,null),u=q.attributes.uv;for(let i=0;i<u.count;i++)u.setY(i,u.getY(i)+y0*.48);q.translate(0,y0,0);return q};const [x,y]=WIN,a=.36,b=.36;return [make(-2.6,x-a,0,3.6),make(x+a,2.6,0,3.6),make(x-a,x+a,0,y-b),make(x-a,x+a,y+b,3.6)]},[]),lime=useMemo(()=>stoneMat(rock('sill','#8f8a98',.3),{vertexColors:true}),[]),[x,y]=WIN
 return <group position={[0,0,-1.65]}>{h.map((q,i)=><mesh key={i} geometry={q} material={g.m} castShadow receiveShadow/>)}<Blocks mat={lime} list={[[[x,y-.42,0],[.94,.14,.36]],[[x,y+.43,0],[.98,.16,.34]],[[x-.43,y,-.02],[.15,.72,.32]],[[x+.43,y,-.02],[.15,.72,.32]]]}/></group>}

// Iron bars across the passage. The door turns on its left hinge and carries a heavy lock.
function Bars({a}:any){const C='#4a4a50',B='#62616a'
 return <group position={[0,0,BARS]}><Part m="iron" make={k=>{for(const e of [-1,1])for(let i=0;i<7;i++)k.cyl([e*(DOOR+.10+i*.19),1.35,0],.021,.021,2.7,C,[0,0,0],14);for(const e of [-1,1]){k.soft([e*(DOOR+.03),1.35,0],[.075,2.7,.075],B,.012);for(const y of [.10,1.02,2.10])k.soft([e*(DOOR+.70),y,0],[1.3,.055,.045],B,.012);for(const y of [.10,1.02,2.10])for(let i=0;i<7;i++)k.add(new T.SphereGeometry(.020,10,8),[e*(DOOR+.10+i*.19),y,.026],'#a3a9c4')}k.soft([0,2.62,0],[3.6,.09,.09],B,.015);k.soft([0,2.18,0],[.96,.08,.08],B,.015);for(let i=0;i<4;i++)k.cyl([-.285+i*.19,2.4,0],.021,.021,.4,C,[0,0,0],14)}}/>
  <group position={[-DOOR+.02,0,0]} rotation-y={-a}><Part m="iron" make={k=>{const W=2*DOOR-.04;for(let i=0;i<4;i++)k.cyl([.15+i*.185,1.09,0],.021,.021,2.06,C,[0,0,0],14);for(const x of [.03,W-.03])k.soft([x,1.09,0],[.055,2.08,.05],B,.012);for(const y of [.08,1.02,2.10])k.soft([W/2,y,0],[W,.06,.05],B,.012);for(const y of [.35,1.85])k.cyl([-.005,y,.02],.034,.034,.16,B);k.soft([W-.10,1.02,.035],[.19,.25,.075],'#6a5a4a',.02);for(const [x,y] of [[-.07,.09],[.07,.09],[-.07,-.09],[.07,-.09]])k.add(new T.SphereGeometry(.013,8,6),[W-.10+x,1.02+y,.075],'#c0c6da')}}/><Part m="brass" make={k=>{const x=2*DOOR-.14;k.cyl([x,1.03,.078],.030,.030,.012,'#ffc247',[PI/2,0,0],24);k.soft([x,1.00,.080],[.012,.045,.012],'#2a1a14',.003);k.hoop([x,.93,.085],.028,.007,'#ffc247')}}/></group></group>}
