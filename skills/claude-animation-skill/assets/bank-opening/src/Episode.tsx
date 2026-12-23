import {Lens} from './Lens';
import {pose} from './Acting';
import React from 'react';
import {AbsoluteFill,Audio,staticFile,useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as T from 'three';
import words from './words.json';
import {Cast} from './Bank'
export function Episode({pass}:any){
 const f=useCurrentFrame(),word=words.filter(w=>Number(w[1])<=f).at(-1);
 return <AbsoluteFill style={{background:'#347ed1'}}>
 <style>{'@font-face {font-family:Lato; font-weight:900; src:url("'+staticFile('Lato-Black.ttf')+'")}'}</style>
 <Audio src={staticFile('voice.wav')}/><Audio src={staticFile('foley.wav')}/>
 <ThreeCanvas width={1080} height={1920} shadows gl={{antialias:true,alpha:false,toneMapping:T.NoToneMapping,preserveDrawingBuffer:true}} camera={{fov:49,near:.04,far:65}}>
 <Cast f={f} pass={pass}/><Lens f={f}/></ThreeCanvas>
 {word && f<Number(word[2])+5&&<div style={{position:'absolute',top:f>=87?1440:f>=47?1485:1360,width:'100%',textAlign:'center',fontFamily:'Lato',fontWeight:900,fontSize:79,color:'white',WebkitTextStroke:'14px #120d16',paintOrder:'stroke fill',textShadow:'2px 6px 0 #130e13',transform:'scale('+(1+.07*Math.exp(-.55*(f-Number(word[1]))))+')'}}>{word[0]}</div>}
 </AbsoluteFill>
}
