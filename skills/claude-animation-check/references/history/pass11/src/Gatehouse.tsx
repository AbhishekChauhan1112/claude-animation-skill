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
 if(f<48){X=gx-.09+.11*q(8,22);Y=1.24+.14*q(5,25);D=3.22-.61*q(5,25)+.08*q(29,46);pan=-.49+.32*q(1,41);up=.17-.15*q(0,28)}
 else if(f<99){X=-.01;D=6.06+.94*q(48,66);Y=1.09;pan=1.22-1.91*q(48,97);up=.74-.51*q(48,93)}
 else if(f<150){X=wx+.68-.14*q(109,124)+.21*q(133,149);D=5.27-.77*q(99,141);pan=-.89+1.11*q(99,149);up=.27-.44*q(99,141);Y=1.04}
 else if(f<197){X=wx+1.25;Y=.47+.23*q(164,190);D=2.28+.15*q(162,190);up=.09+.85*q(164,193);pan=-.41+.32*q(150,196)}
 else if(f<250){X=.01;Y=1.31-.13*q(212,238);D=3.16-.38*q(201,227);up=1.01+.65*q(205,229);pan=-.44+.34*q(197,239)}
 else if(f<284){X=gx-.061;Y=1.41;D=2.37-.36*q(251,261)+.08*q(265,281);up=.07;roll=-.016*q(250,263)+.016*q(265,283)}
 else if(f<353){X=.02-.042*q(295,305)+.095*q(312,345);Y=1.29-.08*q(295,321)+.04*q(337,352);D=3.61-.41*q(306,341)+.12*q(342,352);up=.66+.22*q(303,332);pan=.27-.47*q(308,350)}
 else if(f<383){X=gx;Y=1.43;D=2.2+.23*q(353,367);up=.04+.07*q(359,381);pan=-.1+.1*q(355,378)}
 else if(f<416){X=.03;Y=1.11;D=6.77-.41*q(383,408);pan=1.03-.46*q(383,415);up=.38+.37*q(383,412)}
 else if(f<462){X=.77+.17*q(416,444);Y=.92-.37*q(416,444);D=3.32-.6*q(417,446)+.13*q(449,461);pan=.78-.55*q(416,458);up=.96+.69*q(416,445)}
 else if(f<500){X=.06;Y=1.06+.09*q(475,496);D=4.09-.57*q(471,497);pan=.72-.47*q(462,493);up=-.22+.18*q(463,496)}
 else if(f<557){X=bx-.027+.052*q(530,541);Y=1.39;D=3.09-.28*q(506,522)+.24*q(526,540)-.13*q(544,556);pan=.24-.21*q(500,551);up=.03}
 else {X=-.35-.34*q(583,610);Y=1.03+.27*q(586,612);D=5.83+.44*q(557,577)-2.42*q(581,611);pan=-.21+.42*q(557,592)-.12*q(593,614);up=2.38+.25*q(557,578)-1.54*q(581,611)}
 // Ease into holds before each gesture. Travel is set independently from the focus distance.
 if(f<48){pan=-.33+.14*q(0,41);X=gx-.05+.06*q(7,25);D=3.32-.69*q(3,31)+.06*q(33,46)}
 else if(f<99){D=5.82+1.29*q(48,75);pan=1.37-2.18*q(48,98);up=1.09-1.01*q(50,97)}
 else if(f<150){X=wx+.67-.06*q(108,127)+.13*q(131,149);pan=-1.1+1.67*q(99,147);D=5.39-1.03*q(103,148)}
 else if(f<197){pan=-.35+.23*q(164,195);up=.14+.92*q(166,196);Y=.48+.17*q(168,196)}
 else if(f<250){pan=-.48+.31*q(198,227);D=3.15-.48*q(197,224)+.04*q(225,249)}
 else if(f<284){D=2.55-.42*q(250,264)+.11*q(266,283);roll=-.01*q(251,264)+.01*q(267,283)}
 else if(f<353){D=3.65-.67*q(314,349);pan=.18-.4*q(316,352);X=.01+.038*q(315,349);up=.74+.28*q(316,351)}
 else if(f<383){D=2.21+.22*q(353,374);pan=-.08+.08*q(354,380)}
 else if(f<416){pan=.97-.21*q(390,415);D=6.59-.24*q(393,413)}
 else if(f<462){Y=.98-.51*q(420,443);D=3.49-.86*q(421,443)+.13*q(444,461);up=.69+1.05*q(417,445)}
 else if(f<500){D=4.27-.82*q(465,494);X=.15-.14*q(470,498)}
 else if(f<557){pan=.15-.14*q(506,552);D=3.2-.32*q(506,523)+.18*q(529,543)}
 else {D=5.97+.27*q(557,576)-2.35*q(579,614);pan=-.17+.36*q(557,608);up=2.35+.14*q(557,579)-1.33*q(580,612)}
 const focusZ=f<48?-.15:f<150?0:f<197?.31:f<250?.31-.4*q(227,249):f<284?-.12:f<353?.34-.47*q(338,352):f<383?-.15:f<462?.18:f<500?-2.35+2.35*q(462,499):.08;
 camera.userData.focus=Math.hypot(pan,up,D-focusZ);
 camera.userData.aperture=f<48?6.2:f<99?2.4:f<150?4.8:f<197?6:f<250?5.4:f<284?8:f<353?4.8:f<383?8:f<416?3:f<462?5.4:f<500?3.8:f<557?7.4:2+5*q(581,611);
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
