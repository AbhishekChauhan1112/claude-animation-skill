import React from 'react'
import {AbsoluteFill,Audio,staticFile,useCurrentFrame} from 'remotion'
import {ThreeCanvas} from '@remotion/three'
import * as T from 'three'
import {useThree} from '@react-three/fiber'
import {lens,actorScale,pose} from './motion.mjs'
import {Actor} from './Actor'
import {Boat,Reeds,Harbor,Shadow} from './Harbor'
import {Auger} from './Tool'
import {Lens} from './Lens'
import scene from './scene.json'
import words from './words.json'
function Set({s,f}){
 const camera=useThree(o=>o.camera) as T.PerspectiveCamera
 const l=lens(s,f)
 camera.position.set(...l.eye);camera.lookAt(...l.aim);camera.fov=l.fov;camera.updateProjectionMatrix();camera.updateMatrixWorld()
 camera.userData.focus=l.focus;camera.userData.aperture=l.aperture
 const person=(i,opt={})=><Actor cast={scene.cast[s.actors[i]]} s={s} f={f} i={i} {...opt}/>
 return <>
 <Harbor s={s} f={f}/>
 {s.set==='boat'?<group rotation-z={.009*Math.sin(f*.082)}><Boat/>{person(0,{seated:true})}<Auger s={s} f={f}/></group>:
 s.set==='quay'?<><Boat dock/>{s.actors.map((id,i)=><group key={id} position={[(i-(s.actors.length-1)/2)*1.17,0,.04-i*.21]}><Shadow p={[pose(s,f,i).walk?(f-s.start)*pose(s,f,i).speed:0,.01,0]} w={.97} d={.68}/>{person(i,{scale:actorScale(s,i)})}</group>)}</>:
 <><group position={[.68,.35,-3.8]}><Boat/><Actor cast={scene.cast[s.actors[1]]} s={{...s,action:'drill',expression:'focused'}} f={f-s.start} seated/><Auger s={{...s,action:'drill'}} f={f-s.start}/></group>
 <group position={[0,-.17,0]}><mesh position={[0,-.18,0]} scale={[2.4,.19,.92]}><sphereGeometry args={[1,32,14]}/><meshStandardMaterial color="#32583c"/></mesh><Reeds f={f}/>{person(0,{scale:actorScale(s,0),position:[-.38,0,0]})}</group></>}
 </>
}
export function Episode({preview}:any){
 const i=useCurrentFrame(),f=preview?preview[i]:i,s=scene.shots.filter(s=>s.start<=f).at(-1)!
 const w=words.filter(c=>Number(c[1])<=f).at(-1)
 if(f>=scene.frames)throw Error('Outside compiled scene')
 return <AbsoluteFill style={{background:'#171229'}}>
 <style>{'@font-face {font-family:Lato;font-weight:900;src:url("'+staticFile('Lato-Black.ttf')+'")}'}</style>
 <Audio src={staticFile('voice.wav')}/><Audio src={staticFile('foley.wav')} volume={.8}/>
 <ThreeCanvas width={1080} height={1920} gl={{antialias:false,alpha:false,toneMapping:T.NoToneMapping,preserveDrawingBuffer:true}} camera={{fov:46,near:.04,far:65}}>
 <Set s={s} f={f}/><Lens f={f}/>
 </ThreeCanvas>
 {w&&f<Number(w[2])+5&&<div style={{position:'absolute',top:s.caption,width:'100%',textAlign:'center',fontFamily:'Lato',fontWeight:900,fontSize:79,color:'white',WebkitTextStroke:'14px #120d16',paintOrder:'stroke fill',textShadow:'2px 6px 0 #130e13',transform:'scale('+(1+.07*Math.exp(-.55*(f-Number(w[1]))))+')'}}>{w[0]}</div>}
 </AbsoluteFill>
}
