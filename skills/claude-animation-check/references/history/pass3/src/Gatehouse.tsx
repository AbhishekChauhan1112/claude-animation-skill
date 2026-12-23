import React,{useLayoutEffect} from 'react';
import {AbsoluteFill,Audio,staticFile,useCurrentFrame,interpolate} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as T from 'three';
import {World,Box,Sign,Rod} from './World';
import {Barrow,Sand,Magnet,Shade,Sieve} from './Props';
import {Person} from './Art';
import grades from './grade.json';
import words from './words.json';
const ramp=(a,b,f)=>Math.min(1,Math.max(0,(f-a)/(b-a)));
const smooth=(a,b,f)=>{const t=ramp(a,b,f);return t*t*(3-2*t)};
function Camera({f,pass,wx,gx,bx}:any){
 const camera=useThree(s=>s.camera) as T.PerspectiveCamera;
 const a=pass===1?1:pass===2?1.02:1.02;
 let X=0,Y=1.15,D=4.3,pan=.28,up=.44,roll=0;
 if(f<89){X=wx+.72;D=5.58-.58*smooth(0,88,f);pan=-.91+1.63*ramp(0,88,f);up=.46-.65*ramp(0,88,f);Y=1.23-.25*ramp(0,88,f)}
 else if(f<129){X=-.06;D=5.03+1.63*smooth(89,129,f);Y=1.02;up=.81;pan=1.23}
 else if(f<187){X=gx;Y=1.48;D=2.41-.78*smooth(129,185,f);pan=-.42+.68*smooth(129,186,f);up=-.03;roll=.025*Math.sin(f*.11)}
 else if(f<246){X=-.14;D=2.68-.54*ramp(187,246,f);Y=1.25;up=1.63;pan=-.95+1.1*smooth(187,245,f)}
 else if(f<275){X=gx;Y=1.51;D=1.77+.18*ramp(246,275,f);up=.07}
 else if(f<314){X=.03;D=2.81-.43*ramp(275,314,f);up=.23;Y=1.24;pan=.81-.72*ramp(275,314,f)}
 else if(f<395){X=-.07;Y=1.22-.62*smooth(341,384,f);D=5.18-.57*smooth(326,380,f);pan=.95;up=.35+.67*smooth(337,377,f);roll=-.04*Math.sin(Math.PI*smooth(342,380,f))}
 else if(f<468){X=bx;Y=1.17;D=4.98-1.44*smooth(395,467,f);pan=.25;up=-.23}
 else if(f<508){X=bx;Y=1.54;D=2.13-.36*smooth(468,503,f);pan=.11;up=-.18}
 else {X=-.08;Y=1.29;D=4.65+2.22*smooth(508,549,f);pan=-1.1;up=.43+1.37*smooth(508,549,f)}
 camera.position.set(X+pan,Y+up,D*a);camera.lookAt(X,Y,0);camera.rotateZ(roll);camera.updateMatrixWorld();
 return null
}
function Cast({f,pass}:any){
 const tip=smooth(332,359,f)*1.21,load=1-smooth(346,373,f);
 const walkUp=.70*(1-Math.cos(tip))+.025*Math.sin(tip);
 const wx=f<89?-1.38+f*.013:f<395?-1.06+walkUp:f<508?-3.6:-1.28;
 const gx=f<89?1.66:f<129?.94:f<187?.15:f<314?.18:f<395?1.03:f<508?2.83:1.16;
 const bx=f<395?5:f<468?1.19-1.19*smooth(395,459,f):0;
 const run=smooth(395,460,f);
 const zboss=f<468?-2.12+run*2.08:0;
 const guardAct=f<129?'stand':f<187?'suspect':f<246?'sift':f<275?'shock':f<314?'magnet':f<508?'suspect':'shock';
 const cart=wx+1.29-walkUp;
 const grip=(a:number[],b:number[],s:number)=>{
  let elbow=[a[0]*.33+b[0]*.67+s*.07,Math.min(a[1],b[1])-.115,a[2]+.08];
  return <group key={s}><Rod a={a} b={elbow} r={.023}/><Rod a={elbow} b={b} r={.023}/><mesh position={b as any}><sphereGeometry args={[.072,16,12]}/><meshBasicMaterial color="#261c28"/></mesh></group>;
 };
 return <>
 {(f<129||f>=314&&f<395)&&[-1,1].map(s=>grip([wx+s*.234+(f>=332?.04:0),1.07,.01],[cart+.39-1.37*Math.cos(tip)+.41*Math.sin(tip),.238+1.37*Math.sin(tip)+.41*Math.cos(tip),.22+.19*s],s))}
 {f>=275&&f<314&&[-1,1].map(s=>grip([gx+s*.24,1.08,-.24],[-.15+.144*Math.sin(f*.17)+s*.168,1.43+.035*Math.sin(f*.33)-.034*s,.27],s))}
 {f>=187&&f<246&&[-1,1].map(s=>grip([gx+s*.22-.13,1.08,-.24],[-.19+.057*Math.sin(f*.56)+s*.251,1.275,.31],s))}
 <Camera {...{f,pass,wx,gx,bx}}/>
 <World pass={pass} f={f}/>
 {f<395&&<Barrow x={cart} z={.22} tilt={tip} spin={-Math.min(f,89)*.054} load={load}/>}
 {f>=187&&f<246&&<><Sieve f={f}/><Sand f={f} fall={false}/></>}
 {f>=275&&f<314&&<Magnet x={-.15+.144*Math.sin(f*.17)} y={1.43+.035*Math.sin(f*.33)} z={.27}/>}
 {f>=349&&f<377&&<Sand f={f} fall/>}
 {f>=345&&f<395&&<mesh position={[.73,.01,.3]} scale={[.61*(1-load),.22*(1-load),.46*(1-load)]}><sphereGeometry args={[1,18,10]}/><meshStandardMaterial color="#ecb655" flatShading/></mesh>}
 {f<395&&f>=89&&f<129&&<Sign p={[-1.59,2.16,-.6]} w={.82} h={.54} text={f<101?'MON':f<115?'TUE':'WED'} size={245} bg="#9c3727"/>}
 {(f<129||f>=314&&f<395||f>=508)&&<><Person who="worker" x={wx} z={0} f={f} act={f<89?'walk':f>=332&&f<395?'tip':f>=508?'stand':'hold'} pass={pass}/><Shade x={wx+.11} z={0} w={1.12} d={.51}/></>}
 {(f<395||f>=508)&&<><Person who="guard" x={gx} z={-.25} f={f} act={guardAct} pass={pass} flip/><Shade x={gx} z={-.24} w={1.15} d={.51}/></>}
 {f>=395&&<><Person who="boss" x={bx} z={zboss} f={f} act={f<462?'run':f<550?'yell':'shock'} pass={pass}/><Shade x={bx} z={zboss} w={1.22} d={.57}/></>}
 {f>=508&&<>{[-1,0,1].map(j=><Barrow key={j} x={j*1.48+.15} z={1.21} load={0}/>)}</>}
 </>
}
export function Gatehouse({pass}:any){
 const f=useCurrentFrame();
 const [,l,sat]=grades.find(v=>v[0]>f)!;
 const word=words.filter(w=>Number(w[1])<=f).at(-1);
 return <AbsoluteFill style={{background:'#87c6f5'}}>
 <style>{'@font-face {font-family:Lato; font-weight:900; src:url("'+staticFile('Lato-Black.ttf')+'")}'}</style>
 <Audio src={staticFile('voice.wav')}/>
 <Audio src={staticFile('foley.wav')}/>
 <AbsoluteFill style={{filter:'brightness('+Math.pow(l,.82)+') saturate('+Math.pow(sat,.56)+')'}}>
 <ThreeCanvas width={1080} height={1920} shadows gl={{antialias:true,alpha:false,toneMapping:T.NoToneMapping,preserveDrawingBuffer:true}} camera={{fov:49,near:.04,far:65}}>
 <Cast f={f} pass={pass}/>
 </ThreeCanvas></AbsoluteFill>
 {word && f<Number(word[2])+7&&<div style={{position:'absolute',top:1300,width:'100%',textAlign:'center',fontFamily:'Lato',fontWeight:900,fontSize:77,color:'white',WebkitTextStroke:'15px #120d16',paintOrder:'stroke fill',textShadow:'2px 7px 0 #130e13',transform:'scale('+(1+.08*Math.exp(-.55*(f-Number(word[1]))))+')'}}>{word[0]}</div>}
 </AbsoluteFill>
}
