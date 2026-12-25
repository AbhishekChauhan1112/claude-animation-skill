import React from 'react'
import {AbsoluteFill,Audio,staticFile,useCurrentFrame,delayRender,continueRender} from 'remotion'
import {ThreeCanvas} from '@remotion/three'
import * as T from 'three'
import {useThree} from '@react-three/fiber'
import {lens,staged,people,grasp,track,over} from './rig.mjs'
import {Figure} from './Cast'
import {Garage} from './Garage'
import {Lobby} from './Lobby'
import {Motel} from './Motel'
import {Avenue} from './Avenue'
import {Diner} from './Diner'
import {Stairs} from './Stairs'
import {Burger,Crumbs} from './Burger'
import {Office} from './Office'
import {Table} from './Table'
import {Lawn,HouseNight} from './Lawn'
import {Oval} from './Oval'
import {Field} from './Plane'
import {FAR,NEAR} from './Sky'
import {Lens} from './Lens'
import scene from './scene.json'
import words from './words.json'
const SETS:any={garage:Garage,lobby:Lobby,motel:Motel,diner:Diner,stairs:Stairs,avenue:Avenue,office:Office,table:Table,lawn:Lawn,house:HouseNight,oval:Oval,field:Field}
// How the drawn people take the light of each place, and how the lens finishes it
const LOOK:any={garage:['#fbfff4',1.12,1.06],lobby:['#fff3e0',1.10,1.05],stairs:['#e9efff',1.10,1.08],diner:['#fff4e4',1.12,1.05],motel:['#ffe9dc',1.12,1.05],avenue:['#eceaff',1.12,1.08],office:['#fffaf0',1.12,1.04],table:['#ffffff',1.08,1.0],lawn:['#fffdf8',1.14,1.0],house:['#eceaff',1.12,1.05],oval:['#fffaf0',1.12,1.03],field:['#fffdf8',1.12,1.0]}
function Set({s,f}){
 const camera=useThree(o=>o.camera) as T.PerspectiveCamera,l=lens(s,f),Place=SETS[s.set],[tint,rich,lift]=LOOK[s.set]
 camera.position.set(...(l.eye as [number,number,number]));camera.lookAt(...(l.aim as [number,number,number]));camera.fov=l.fov;camera.near=NEAR;camera.far=FAR;camera.updateProjectionMatrix();camera.updateMatrixWorld()
 camera.userData.focus=l.focus;camera.userData.aperture=l.aperture
 const {list}=staged(s,f,l.eye),far=p=>Math.hypot(...p.pos.map((v,i)=>v-l.eye[i])),cast=people(s).map((st,i)=>({st,p:list[i]})).sort((a,b)=>far(b.p)-far(a.p))
 // The hand that holds the loose end of the tape, a little in front of the drawn card
 const h=s.state.tape?.hand,hand=h?grasp(s,f,list,h):s.state.tape?.at&&track(s.state.tape.at,f)
 const B=s.state.burger,held=(who,g)=>{const a=who.handWorld(0),b=who.handWorld(1),m=a.map((v,i)=>(v+b[i])/2+(i===1?(B.up??.01):0));return m.map((v,i)=>l.eye[i]+(v-l.eye[i])*.875)},who=B&&people(s).findIndex(p=>p.id===B.id),food=B&&{p:held(list[who],f),size:(B.size??.115)*.875,n:(B.bites||[]).filter(b=>f>=b).length,ry:over(B.turn,f,.5),rx:.20}
 // crumbs start where the burger was at the bite
 const drops=B?.bites?.map(b=>held(staged(s,b,l.eye).list[who],b))
 const lamp=s.state.beam?.id?grasp(s,f,list,[s.state.beam.id,s.state.beam.hand??1]):undefined
 return <><Place f={f} s={s} hand={hand} lamp={lamp} where={(id,h)=>grasp(s,f,list,[id,h])}/>{food&&<Burger {...food}/>}{food&&drops&&<Crumbs from={drops} size={food.size} bites={B.bites} floor={.30} f={f}/>}{cast.map(({st,p})=><Figure key={st.id} p={{...p,tick:f}} eye={l.eye} k={st.k} tint={s.state.dim?'#'+new T.Color(tint).multiplyScalar(over(s.state.dim,f,1)).getHexString():s.state.tint||tint}/>)}<Lens f={f} rich={rich} lift={lift} gloom={['lawn','field'].includes(s.set)?.24:.36}/></>
}
const WARP=(scene.shots as any[]).find(s=>s.state.warp)?.state.warp
// Nothing is drawn before the typefaces are there, or signs would keep the wrong letters
export function Episode({preview,speed=1,bare=false}:any){
 const [ready,setReady]=React.useState(false),[wait]=React.useState(()=>delayRender('typeface'));React.useEffect(()=>{const t=new FontFace('Lato','url('+staticFile('Lato-Black.ttf')+')',{weight:'900'});const pic=new Image();pic.src=staticFile('anchor.jpg');(window as any).anchorPicture=pic;Promise.all([pic.decode().catch(()=>{throw Error('public/anchor.jpg is missing')}),t.load().then(()=>document.fonts.add(t)),document.fonts.load('700 40px "Liberation Serif"','A'),document.fonts.load('700 40px "Liberation Mono"','A')]).then(()=>{setReady(true);continueRender(wait)})},[])
 const i=useCurrentFrame(),m=preview?preview[i]:i*speed,f=WARP?WARP[Math.min(WARP.length-1,Math.floor(m))]:m,s=scene.shots.filter(s=>s.start<=f).at(-1)! as any
 const w=words.filter(c=>Number(c[1])<=m).at(-1)
 if(f>=scene.frames)throw Error('Outside compiled scene')
 return <AbsoluteFill style={{background:'#171229'}}>
 <style>{'@font-face {font-family:Lato;font-weight:900;src:url("'+staticFile('Lato-Black.ttf')+'")}'}</style>
 <Audio src={staticFile('voice.wav')}/><Audio src={staticFile('foley.wav')} volume={.8}/>
 {ready&&
 <ThreeCanvas width={1080} height={1920} shadows gl={{antialias:false,alpha:false,toneMapping:T.NoToneMapping,preserveDrawingBuffer:true}} camera={{fov:46,near:NEAR,far:FAR}}>
 <Set key={s.set+s.light} s={s} f={f}/>
 </ThreeCanvas>}
 {w&&!bare&&m<Number(w[2])+4&&<div style={{position:'absolute',top:s.caption,width:'100%',textAlign:'center',fontFamily:'Lato',fontWeight:900,fontSize:79,color:'white',WebkitTextStroke:'14px #120d16',paintOrder:'stroke fill',textShadow:'2px 6px 0 #130e13',transform:'scale('+(1+.07*Math.exp(-.55*(m-Number(w[1]))))+')'}}>{w[0]}</div>}
 </AbsoluteFill>
}
