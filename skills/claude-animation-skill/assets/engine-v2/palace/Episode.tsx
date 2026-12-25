import React from 'react'
import {AbsoluteFill,Audio,staticFile,useCurrentFrame} from 'remotion'
import {ThreeCanvas} from '@remotion/three'
import * as T from 'three'
import {useThree} from '@react-three/fiber'
import {lens,staged} from './rig.mjs'
import {Figure} from './Cast'
import {Hall} from './Hall'
import {Table,Throne} from './Feast'
import {Cell} from './Cell'
import {Lens} from './Lens'
import scene from './scene.json'
import words from './words.json'
function Room({f,s}:any){return s.set==='cell'?<Cell f={f} s={s}/>:<><Hall f={f} s={s}/><Table f={f} s={s}/><Throne/></>}
function Set({s,f}){
 const camera=useThree(o=>o.camera) as T.PerspectiveCamera,l=lens(s,f)
 camera.position.set(...(l.eye as [number,number,number]));camera.lookAt(...(l.aim as [number,number,number]));camera.fov=l.fov;camera.updateProjectionMatrix();camera.updateMatrixWorld()
 camera.userData.focus=l.focus;camera.userData.aperture=l.aperture
 const {list}=staged(s,f,l.eye),cast=s.staging.map((st,i)=>({st,p:list[i]})).sort((a,b)=>a.p.pos[2]-b.p.pos[2])
 return <><Room key={s.set+s.light} f={f} s={s}/>{cast.map(({st,p})=><Figure key={st.id} p={{...p,tick:f}} eye={l.eye} k={st.k} tint={s.set==='cell'?'#eef0ff':'#fff8ee'}/>)}<Lens f={f} rich={s.set==='cell'?1.18:1.10} lift={s.set==='cell'?1.15:1.10}/></>
}
const q_=s=>s.state
// speed above 1 plays the same scene faster, sampled between frames so motion stays smooth
// A scene may keep a second opening after its last frame: state.cutin = [first frame of it, how many film frames it fills, where the film goes on]
const CUTIN=(scene.shots as any[]).find(s=>s.state.cutin)?.state.cutin
// state.warp re-times the film: for every output frame, the (fractional) film frame to draw. Captions stay in output frames.
const WARP=(scene.shots as any[]).find(s=>s.state.warp)?.state.warp
export function Episode({preview,speed=1,bare=false}:any){
 const i=useCurrentFrame(),m=preview?preview[i]:i*speed,n=WARP?WARP[Math.min(WARP.length-1,Math.floor(m))]:m,f=CUTIN?(n<CUTIN[1]?CUTIN[0]+n:n-CUTIN[1]+CUTIN[2]):n,s=scene.shots.filter(s=>s.start<=f).at(-1)! as any
 const w=words.filter(c=>Number(c[1])<=m).at(-1)
 if(f>=scene.frames)throw Error('Outside compiled scene')
 return <AbsoluteFill style={{background:'#171229'}}>
 <style>{'@font-face {font-family:Lato;font-weight:900;src:url("'+staticFile('Lato-Black.ttf')+'")}'}</style>
 <Audio src={staticFile('voice.wav')}/><Audio src={staticFile('foley.wav')} volume={.8}/>
 <ThreeCanvas width={1080} height={1920} shadows gl={{antialias:false,alpha:false,toneMapping:T.NoToneMapping,preserveDrawingBuffer:true}} camera={{fov:46,near:.04,far:65}}>
 <Set s={s} f={f}/>
 </ThreeCanvas>
 {q_(s).dark&&f>=q_(s).dark&&<div style={{position:'absolute',inset:0,background:'#000'}}/>}
 {w&&!bare&&m<Number(w[2])+4&&<div style={{position:'absolute',top:s.caption,width:'100%',textAlign:'center',fontFamily:'Lato',fontWeight:900,fontSize:79,color:'white',WebkitTextStroke:'14px #120d16',paintOrder:'stroke fill',textShadow:'2px 6px 0 #130e13',transform:'scale('+(1+.07*Math.exp(-.55*(m-Number(w[1]))))+')'}}>{w[0]}</div>}
 </AbsoluteFill>
}
