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
// Replace with original blocking and shot-relative performance before review.
function Cast({f,pass}:any){
 const camera=useThree(s=>s.camera) as T.PerspectiveCamera;
 const t=Math.min(1,f/35),d=3.29-.59*t*t*(3-2*t);
 camera.position.set(-.19,1.24,d);camera.lookAt(0,1.24,0);
 camera.userData.focus=camera.position.length()-0.25;
 camera.userData.aperture=3.5;camera.updateMatrixWorld();
 return <><World pass={pass} f={f}/><Person who="guard" f={f} act="suspect" pass={pass} x={0} z={0}/></>
}
export function Episode({pass}:any){
 const f=useCurrentFrame(),word=words.filter(w=>Number(w[1])<=f).at(-1);
 return <AbsoluteFill style={{background:'#347ed1'}}>
 <style>{'@font-face {font-family:Lato; font-weight:900; src:url("'+staticFile('Lato-Black.ttf')+'")}'}</style>
 <Audio src={staticFile('voice.wav')}/>
 <ThreeCanvas width={1080} height={1920} shadows gl={{antialias:true,alpha:false,toneMapping:T.NoToneMapping,preserveDrawingBuffer:true}} camera={{fov:49,near:.04,far:65}}>
 <Cast f={f} pass={pass}/><Lens f={f}/></ThreeCanvas>
 {word && f<Number(word[2])+5&&<div style={{position:'absolute',top:1320,width:'100%',textAlign:'center',fontFamily:'Lato',fontWeight:900,fontSize:79,color:'white',WebkitTextStroke:'14px #120d16',paintOrder:'stroke fill',textShadow:'2px 6px 0 #130e13',transform:'scale('+(1+.07*Math.exp(-.55*(f-Number(word[1]))))+')'}}>{word[0]}</div>}
 </AbsoluteFill>
}
