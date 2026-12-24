import React from 'react'
import {AbsoluteFill,Audio,staticFile,useCurrentFrame} from 'remotion'
import {ThreeCanvas} from '@remotion/three'
import * as T from 'three'
import {useThree} from '@react-three/fiber'
import {lens,staged,trainAt,TYRE} from './rig.mjs'
import {Figure,flameTip} from './Cast'
import {Fork,Bore,Lantern} from './Tunnel'
import {Mouth} from './Mouth'
import {Vale} from './Vale'
import {Car} from './Car'
import {Train,Trail} from './Engine'
import {Glow} from './kit'
import {Lens} from './Lens'
import scene from './scene.json'
import words from './words.json'
const sets:any={fork:Fork,bore:Bore,mouth:Mouth,vale:Vale,car:Car}
// The light a carried lamp or match throws on the scenery
function Carried({p,prop}){if(prop==='match'&&p.lit<.05||!['kit','lantern','greenlamp','match'].includes(prop))return null
 const h=p.hands[1],q=prop==='match'?flameTip(h,p.lean):[h[0]-(p.sling||0)*110,h[1]+(prop==='greenlamp'?80:125)],a=p.world(q),n=p.n,green=prop==='greenlamp',c=green?'#8dffb0':'#ffab55'
 return <><Glow p={a.map((v,i)=>v+n[i]*.46)} w={prop==='match'?.9*(.5+.5*p.lit):green?.5:.95} c={green?'#6bff9a':'#ffb347'} o={green?.24:prop==='match'?.20*p.lit:.26}/><pointLight position={a.map((v,i)=>v+n[i]*.28) as any} color={c} intensity={green?.16:prop==='match'?3.4*p.lit:4.6} distance={5} decay={1.5}/></>}
function Set({s,f}){
 const camera=useThree(o=>o.camera) as T.PerspectiveCamera,l=lens(s,f)
 camera.position.set(...(l.eye as [number,number,number]));camera.lookAt(...(l.aim as [number,number,number]));camera.fov=l.fov;camera.updateProjectionMatrix();camera.updateMatrixWorld()
 camera.userData.focus=l.focus;camera.userData.aperture=l.aperture
 const Room=sets[s.set],{list}=staged(s,f,l.eye),z=trainAt(s,f),dir=s.set==='bore'?1:-1,q=s.state
 const cast=s.staging.map((st,i)=>({st,p:list[i]})).sort((a,b)=>a.p.pos[2]-b.p.pos[2])
 return <><Room key={s.set+(q.out?'o':'')+(q.far?'f':'')+(q.soot??1)} f={f} s={s}/>{z!==null&&<><Train z={z} dir={dir} roll={dir*z/TYRE} f={f}/><Trail f={f} from={t=>[0,2.72,trainAt(s,t)-dir*.8]} ceil={s.set==='bore'?2.92:99} c={s.set==='bore'?'#e6e0ee':'#fffaf2'} n={s.set==='bore'?46:34} w={s.set==='bore'?1.7:.62} o={s.set==='bore'?.95:.62}/></>}
  {q.wisp&&<Trail f={f} from={()=>[0,2.1,-3.2]} ceil={3.35} n={22} every={3} c="#d9d4e0" o={.34} w={.8} drift={.2}/>}{q.lantern&&<Lantern p={q.lantern} f={f}/>}{q.torch&&<pointLight position={[l.eye[0]+.3,l.eye[1]+.5,l.eye[2]-1.3]} color="#ffc27a" intensity={5} distance={8} decay={1.0}/>}
  {cast.map(({st,p})=><React.Fragment key={st.id}><Figure p={{...p,tick:f}} eye={l.eye} k={st.k} tint={s.set==='mouth'?'#fffdf8':'#f6f1ff'}/><Carried p={p} prop={st.prop}/></React.Fragment>)}<Lens f={f} rich={s.set==='mouth'?1.18:z!==null?1.12:s.set==='fork'||s.set==='car'?1.12:s.set==='vale'?1.02:1.30} lift={s.set==='mouth'?1.03:s.set==='fork'?1.07:s.set==='car'?1.05:s.set==='vale'?1.13:1.16}/></>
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
