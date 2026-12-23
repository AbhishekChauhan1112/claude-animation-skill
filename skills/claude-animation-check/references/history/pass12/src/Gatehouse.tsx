import {Lens} from './Lens';
import {pose} from './Acting';
import {Workshop} from './Workshop';
import React from 'react';
import {AbsoluteFill,Audio,staticFile,useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as T from 'three';
import {World,Box,Sign,Rod} from './World';
import {Grains,Barrow,Sand,Magnet,Shade,Sieve} from './Props';
import {Person} from './Art';
import words from './words.json';
const ramp=(a,b,f)=>Math.min(1,Math.max(0,(f-a)/(b-a)));
const smooth=(a,b,f)=>{const t=ramp(a,b,f);return t*t*(3-2*t)};
function Camera({f,pass,wx,gx,bx}:any){
 const camera=useThree(s=>s.camera) as T.PerspectiveCamera;
 const q=(a,b)=>smooth(a,b,f);
 let X=0,Y=1.15,D=4.3,pan=.28,up=.44,roll=0,Z=0;
 // Ease into holds before each gesture. Travel is set independently from the focus distance.
 if(f<48){X=gx-.05+.06*q(7,25);Y=1.24+.14*q(5,25);D=3.29-.59*q(2,35)+.095*q(35,47);pan=-.33+.14*q(0,41);up=.17-.15*q(0,28)}
 else if(f<99){X=-.01;D=5.99+1.19*q(48,69);Y=1.09;pan=1.5-2.73*q(48,98);up=1.13-1.41*q(48,98)}
 else if(f<150){X=wx+.67-.06*q(108,127)+.13*q(131,149);D=5.39-1.03*q(103,148);pan=-1.1+2.18*q(102,149);up=.48-.99*q(102,149);Y=1.04}
 else if(f<197){X=wx+1.32-.1*q(150,176);Y=.47+.19*q(159,195);D=2.28+.15*q(162,190);up=.13+.84*q(160,196);pan=-.35+.23*q(164,195)}
 else if(f<250){X=.01;Y=1.31-.13*q(212,238);D=3.02-.29*q(197,224)+.04*q(225,249);up=1.08+.54*q(203,230);pan=-.48+.31*q(198,227)}
 else if(f<284){X=gx-.025;Y=1.41;D=2.59-.37*q(250,264)+.11*q(266,283);up=.07;roll=-.01*q(251,264)+.01*q(267,283)}
 else if(f<353){X=.01+.038*q(315,349);Y=1.29-.08*q(295,321)+.04*q(337,352);D=3.65-.69*q(314,352);up=.74+.28*q(316,351);pan=.26-.58*q(316,352)}
 else if(f<383){X=gx;Y=1.43;D=2.38+.22*q(353,374);up=.04+.07*q(359,381);pan=-.08+.08*q(354,380)}
 else if(f<416){X=.03;Y=1.11;D=6.59-.24*q(393,413);pan=.97-.21*q(390,415);up=.38+.37*q(383,412)}
 else if(f<462){X=.61+.49*q(416,448);Y=1.16-.69*q(418,451);D=3.75-1.01*q(417,450)+.13*q(444,461);pan=.78-.55*q(416,458);up=.54+1.22*q(416,452)}
 else if(f<500){X=.15-.14*q(470,498);Y=1.06+.09*q(475,496);D=4.46-1.09*q(464,498);pan=1.03-.91*q(462,499);up=-.22+.18*q(463,496)}
 else if(f<557){X=bx-.027+.052*q(530,541);Y=1.39;D=3.47-.41*q(505,523)+.26*q(525,543);pan=.36-.58*q(501,555);up=.03}
 else {X=-.35-.34*q(583,610);Y=1.03+.27*q(586,612);D=5.97+.27*q(557,576)-2.04*q(577,611);pan=-.17+.36*q(557,608);up=2.35+.14*q(557,579)-1.16*q(577,611)}
 const focusZ=f<48?-.15:f<150?0:f<197?.31:f<250?.31-.4*q(227,249):f<284?-.12:f<353?.34-.47*q(338,352):f<383?-.15:f<462?.18:f<500?-2.35+2.35*q(462,499):.08;
 camera.userData.focus=Math.hypot(pan,up,D-focusZ);
 camera.userData.aperture=f<48?3.5:f<99?1.3:f<150?2.3:f<197?3.7:f<250?2.6+2*q(225,244):f<284?6.8:f<353?2.4+2*q(326,351):f<383?6:f<416?1.5:f<462?3.7:f<500?2:f<557?4.8:1.5+4.7*q(581,611);
 camera.position.set(X+pan,Y+up,D);camera.lookAt(X,Y,Z);camera.rotateZ(roll);camera.updateMatrixWorld();
 return null
}
function Cast({f,pass}:any){
 const tip=(smooth(401,429,f)-smooth(444,465,f))*1.14,load=1-smooth(418,441,f);
 const wx=f<99?-1.11:f<197?-1.78+.024*(f-99):f<557?-1.09:-.72;
 const gx=f<48?.64:f<99?1.02:f<383?.14:1.15;
 const bx=f<500?.01525*(500-f):0,zboss=f<500?-2.35+2.35*smooth(462,499,f):0;
 const guardAct=f<99?'suspect':f<250?'sift':f<284?'shock':f<353?'magnet':f<383?'shock':'suspect';
 const cart=f<197?wx+1.19:.1;
 const anchor=(s:number,worker:boolean)=>{
 const walk=worker&&f>=99&&f<197,tilting=worker&&f>=401&&f<462;
 const {bob,lean}=pose(f,worker?'worker':'guard',worker?(walk?'walk':tilting?'tip':'hold'):guardAct);
 const sign=worker?1:-1,dx=122*s*sign,dy=-478;
 return [(worker?wx:gx)+sign*(dx*Math.cos(lean)-dy*Math.sin(lean)-5)*.002,1.08+(550-1047-bob+80-dx*Math.sin(lean)-dy*Math.cos(lean))*.002,worker?.058:-.202]
 };
 const grip=(a:number[],b:number[],s:number)=>{
  const elbow=[a[0]*.59+b[0]*.41+s*.123,(a[1]+b[1])*.5-.119,a[2]+.16];
  return <group key={s}><Rod a={a} b={elbow} r={.019}/><Rod a={elbow} b={b} r={.019}/>{[a,elbow,b].map((pt,k)=><mesh key={k} position={pt as any}><sphereGeometry args={[[.026,.021,.071][k],12,10]}/><meshBasicMaterial color="#241629"/></mesh>)}<Rod a={[b[0]-.023,b[1]+.02,b[2]+.069]} b={[b[0]+.012,b[1]+.03,b[2]+.069]} r={.006} color="#dc9c76"/>
  <group position={b as any} rotation={[0,0,s*.25]}>
  {[-1,0,1].map(i=><group key={i} position={[i*.034,.009,.049]}><mesh><sphereGeometry args={[.029,12,10]}/><meshBasicMaterial color="#231931"/></mesh><mesh position={[0,.005,.006]}><sphereGeometry args={[.025,12,10]}/><meshStandardMaterial color="#ffdda1"/></mesh></group>)}
  <mesh position={[-s*.046,.041,.036]}><sphereGeometry args={[.032,12,9]}/><meshStandardMaterial color="#ffe9bc"/></mesh></group></group>;
 };
 const mx=-.29+.67*smooth(303,340,f),my=1.37-.196*smooth(285,308,f)+.19*smooth(339,352,f);
 const push=f>=48&&f<197||f>=383&&f<462;
 return <>
 <Camera {...{f,pass,wx,gx,bx}}/>{f<99&&<Box p={[1.56,.465,-.65]} s={[.153,.93,.15]} c="#254574"/>}
  {f>=197&&f<383?<><Workshop/><color attach="background" args={['#153347']}/><hemisphereLight args={['#edfaff','#e2b6a7',1.38]}/><directionalLight position={[-4,6,3]} color="#fff1d5" intensity={2.46} castShadow shadow-normalBias={.015} shadow-mapSize={[1536,1536]}/></>:f<557?<World pass={pass} f={f}/>:<Hideout/>}
 {push&&[-1,1].map(s=>grip(anchor(s,true),[cart+.39-(1.34+s*.076)*Math.cos(tip)+(.399+s*.023)*Math.sin(tip),.238+(1.34+s*.076)*Math.sin(tip)+(.399+s*.023)*Math.cos(tip),.18+.19*s],s))}
 {f>=284&&f<353&&[-1,1].map(s=>grip(anchor(s,false),[mx+s*.165,my-.034*s,.35],s))}
 {f>=197&&f<250&&[-1,1].map(s=>grip(anchor(s,false),[-.08+.062*Math.sin(f*.55)+s*.263,1.21,.37],s))}
 {f<99&&<group position={[1.56,.91,-.65]} rotation={[0,0,-1.54*smooth(30,58,f)]}>
 <Box p={[-1.39,0,0]} s={[2.78,.107,.09]} c="#ffebae"/>
 {Array.from({length:9},(_,i)=><Box key={i} p={[-.15-i*.305,0,.049]} s={[.145,.11,.008]} c="#e82b1a"/>)}</group>}
 {f>=48&&f<462&&<Barrow x={cart} z={.18} tilt={tip} spin={-Math.min(97,Math.max(0,f-99))*.024/.238} load={f>=197&&f<284?.32:load}/>}
 {f>=197&&f<250&&<><Sieve f={f}/><Sand f={f} fall={false}/></>}
 {f>=284&&f<353&&<Magnet x={mx} y={my} z={.35}/>}
 {f>=418&&f<451&&<Sand f={f} fall/>}
 {f>=427&&f<462&&<mesh position={[1.24,.01,.18]} scale={[.48*smooth(426,450,f),.219*smooth(426,450,f),.39*smooth(426,450,f)]}><sphereGeometry args={[1,18,10]}/><Grains/></mesh>}
 {(push||f>=557)&&<><Person who="worker" x={wx} z={0} f={f} act={f>=99&&f<197?'walk':f>=401&&f<462?'tip':f>=557?'stand':'hold'} pass={pass}/><Shade x={wx} z={0} w={.87} d={.33}/></>}
 {(f<99||f>=197&&f<416)&&<><Person who="guard" x={gx} z={-.26} f={f} act={guardAct} pass={pass} flip/><Shade x={gx} z={-.26} w={.85} d={.34}/></>}
 {f>=462&&f<557&&<><Person who="boss" x={bx} z={zboss} f={f} act={f<500?'run':'yell'} pass={pass}/><Shade x={bx} z={zboss} w={.78} d={.37}/></>}
 {f>=557&&[[.64,.11,-.09],[-.85,1.17,.14],[.88,1.46,-.26],[.31,-1.11,.25],[-1.48,-1.22,.1]].map(([x,z,r],j)=><group key={j} position={[x,0,z]} rotation={[0,r,0]}><Barrow x={0} z={0} load={0}/></group>)}
 </>
}
function Hideout(){return <>
 <color attach="background" args={['#142743']}/><hemisphereLight args={['#ffe9da','#7769a5',1.61]}/>
 <directionalLight position={[-3,6,3]} intensity={3.03} color="#ffe2a8" castShadow shadow-mapSize={[1024,1024]}/>
 <Workshop shed/>
 <Box p={[0,2.87,-1.91]} s={[5.8,.15,.15]} c="#713420"/>
 {[-1,1].map(s=><Box key={s} p={[s*1.42,2.51,-1.87]} s={[1.21,.14,.13]} c="#77341d" r={[0,0,-s*.7]}/>)}
 <mesh position={[0,2.41,-1.24]}><sphereGeometry args={[.27,24,15]}/><meshBasicMaterial color="#ffca53"/></mesh>
 {[-2,-1,0,1,2].map(i=><mesh key={i} position={[0,2.41+i*.083,-1.24]} rotation={[Math.PI/2,0,0]}><torusGeometry args={[Math.sqrt(.27**2-(i*.083)**2),.011,6,32]}/><meshStandardMaterial color="#802e10"/></mesh>)}
 <Rod a={[0,2.6,-1.24]} b={[0,4.1,-1.24]} r={.021}/>
 <pointLight position={[0,2.15,-1.36]} intensity={4} color="#ff9a37" distance={3}/>
 
 </>}
export function Gatehouse({pass}:any){
 const f=useCurrentFrame(),word=words.filter(w=>Number(w[1])<=f).at(-1);
 return <AbsoluteFill style={{background:'#347ed1'}}>
 <style>{'@font-face {font-family:Lato; font-weight:900; src:url("'+staticFile('Lato-Black.ttf')+'")}'}</style>
 <Audio src={staticFile('voice.wav')}/><Audio src={staticFile('foley.wav')}/>
 <ThreeCanvas width={1080} height={1920} shadows gl={{antialias:true,alpha:false,toneMapping:T.NoToneMapping,preserveDrawingBuffer:true}} camera={{fov:49,near:.04,far:65}}>
 <Cast f={f} pass={pass}/><Lens f={f}/></ThreeCanvas>
 {word && f<Number(word[2])+5&&<div style={{position:'absolute',top:f>=197&&f<383?1530:f>=500?1420:f>=416&&f<462?1480:1320,width:'100%',textAlign:'center',fontFamily:'Lato',fontWeight:900,fontSize:79,color:'white',WebkitTextStroke:'14px #120d16',paintOrder:'stroke fill',textShadow:'2px 6px 0 #130e13',transform:'scale('+(1+.07*Math.exp(-.55*(f-Number(word[1]))))+')'}}>{word[0]}</div>}
 </AbsoluteFill>
}
