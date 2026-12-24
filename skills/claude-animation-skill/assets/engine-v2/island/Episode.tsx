import React from 'react'
import {AbsoluteFill,Audio,staticFile,useCurrentFrame} from 'remotion'
import {ThreeCanvas} from '@remotion/three'
import * as T from 'three'
import {useThree} from '@react-three/fiber'
import {lens,staged,planeAt,shipAt,ISLES} from './rig.mjs'
import {Figure} from './Cast'
import {Sea,Sky,TIME,FAR,NEAR} from './Sea'
import {Ship,Cay,Ribbon} from './Island'
import {Plane} from './Plane'
import {Air} from './matter'
import {Glow} from './kit'
import {Lens} from './Lens'
import {Light as Beacon,Pier,Harbour,Stage,Field,Wash,Drips,Falling,Eyes} from './Places'
import {Lap,Loose,Veil,Streamer} from './Props'
import scene from './scene.json'
import words from './words.json'
// The sun follows the action: state.shadow is the middle and half size of the lit stage
function Light({time,at,sun=null,haze=null}:any){const c={...TIME[time],...(sun?{sun}:{})},[x,y,z,r]=at,l=Math.hypot(...(c.sun as [number,number,number])),d=c.sun.map(v=>v/l),target=React.useMemo(()=>new T.Object3D(),[]);target.position.set(x,y,z)
 return <><Air kind={time==='night'?'night':'day'} power={c.env} fog={[c.fog,(haze||c.haze)[0],(haze||c.haze)[1]]}/><hemisphereLight args={c.fill as any}/><primitive object={target}/>
  <directionalLight key={r} target={target} position={[x+d[0]*60,y+d[1]*60,z+d[2]*60]} intensity={c.power} color={c.key} castShadow shadow-mapSize={[4096,4096]} shadow-bias={-.0005} shadow-normalBias={.03} shadow-radius={2.5} shadow-camera-left={-r} shadow-camera-right={r} shadow-camera-top={r} shadow-camera-bottom={-r} shadow-camera-near={1} shadow-camera-far={130}/></>}
function Set({s,f}){
 const camera=useThree(o=>o.camera) as T.PerspectiveCamera,l=lens(s,f)
 camera.position.set(...(l.eye as [number,number,number]));camera.lookAt(...(l.aim as [number,number,number]));camera.fov=l.fov;camera.near=NEAR;camera.far=FAR;camera.updateProjectionMatrix();camera.updateMatrixWorld()
 camera.userData.focus=l.focus;camera.userData.aperture=l.aperture
 const q=s.state,isles=q.isles==='all'?ISLES:q.isles||[],time=s.light,{list}=staged(s,f,l.eye),plane=planeAt(s,f),ship=shipAt(s,f),at=(v,d)=>Array.isArray(v)?v[1]+(v[3]-v[1])*Math.min(1,Math.max(0,(f-v[0])/(v[2]-v[0]))):v??d
 const cast=s.staging.map((st,i)=>({st,p:list[i]})).sort((a,b)=>Math.hypot(...b.p.pos.map((v,i)=>v-l.eye[i]))-Math.hypot(...a.p.pos.map((v,i)=>v-l.eye[i])))
 return <><Sky sun={q.sun} time={time} f={f} seed={q.seed||0}/><Light haze={q.haze||null} sun={q.sun} time={time} at={q.shadow||[0,3,0,17]}/>
  {!q.lap&&<Sea sun={q.sun} haze={q.haze||null} f={f} time={time} isles={isles} ship={ship} speed={at(q.speed,0)} swell={q.swell??.06} drift={[0,at(q.speed,0)*(q.under?f*.10:0)]}/>}
  {q.lap&&<Lap f={f} isles={ISLES} lap={q.lap}/>}{q.loose&&<Loose keys={q.loose} f={f} turn={q.palm??null}/>}{q.veil&&<Veil eye={l.eye} aim={l.aim} f={f} open={at(q.veil,1)}/>}
  {isles.map((p,i)=><Cay key={s.start+'/'+i} p={p} seed={p[3]??1} f={f} leaves={q.far?.45:1}/>)}
  {ship&&<Ship key={s.start} f={f} pose={ship} rocky={q.rocky??.62} steel={q.steel??true} shake={at(q.shake,0)} bare={q.bare||null} patch={q.patch||null} scarf={q.palm!==undefined&&f>=(q.palmAt??-1)?q.palm:null} chain={q.chain===undefined?null:at(q.chain,0)} ports={q.ports||0} gun={q.gun===undefined?[0,.12]:q.gun&&[at(q.gun[0],0),at(q.gun[1],.12)]} dense={q.dense??1}/>}
  {plane&&(q.ride||[]).includes(q.scarf)&&f<(q.unwrap??1e9)&&<Streamer plane={plane} f={f}/>}
  {plane&&<Plane p={plane} f={f} spin={at(q.spin,1)} angle={Array.isArray(q.spin)?(()=>{const T=q.spin[2]-q.spin[0],t=Math.min(T,Math.max(0,f-q.spin[0]));return .9*(t-t*t/(2*T))+(f<q.spin[0]?0:0)})():.35}/>}
  {s.set==='pier'&&<Pier f={f}/>}{s.set==='harbour'&&<Harbour f={f}/>}{q.beacon&&<Beacon p={q.beacon} f={f}/>}{q.plank&&<Stage z={q.plank[0]} h={q.plank[1]}/>}{q.field&&<Field f={f}/>}{q.wash&&plane&&<Wash s={s} f={f}/>}{q.drips&&<Drips at={q.drips} f={f}/>}{q.falling&&<Falling box={q.falling.slice(1)} from={q.falling[0]} f={f}/>}{q.eyes&&<Eyes list={q.eyes.slice(1)} from={q.eyes[0]} f={f} eye={l.eye}/>}
  {(q.wing||[]).map(([x,y,z],i)=>plane&&<Plane key={'w'+i} p={[plane[0]+x*Math.cos(plane[3])+z*Math.sin(plane[3]),plane[1]+y+.12*Math.sin(f*.07+i*2),plane[2]-x*Math.sin(plane[3])+z*Math.cos(plane[3]),plane[3],plane[4],plane[5]+.05*Math.sin(f*.05+i*3)]} f={f+i*7}/>)}
  {(q.moored||[]).map((p,i)=><Plane key={'m'+i} p={[p[0],p[1]+.03*Math.sin(f*.05),p[2],p[3],0,.02*Math.sin(f*.045)]} f={f} spin={0}/>)}
  {(q.lamps||[]).map(([x,y,z,c,k,d],i)=><React.Fragment key={i}><pointLight position={[x,y,z]} color={c} intensity={k} distance={d} decay={1.5}/></React.Fragment>)}
  {cast.map(({st,p})=><Figure key={st.id} p={{...p,tick:f,crew:s.set==='deck'||s.set==='pier'||s.set==='harbour',scarf:q.scarf===st.id&&f<(q.unwrap??1e9),blow:q.blow||0,marks:q.marks,hat:q.hat&&f>=q.hat&&st.role==='pilot',bare:st.prop==='none'&&q.tidy}} eye={l.eye} k={st.k} tint={time==='night'?(s.set==='deck'?'#eef0ff':'#d3dbf6'):time==='dusk'?'#ffe6d2':time==='dawn'?'#fff6ea':'#fffdf8'}/>)}
  {cast.map(({st,p})=>q.scarf===st.id&&!p.riding&&<group key={'s'+st.id} position={[p.pos[0]+.13*st.k,p.pos[1]+.965*st.k,p.pos[2]-.02]} rotation={[0,.16+.05*Math.sin(f*.09),.04*Math.sin(f*.13)]}><Ribbon f={f*.8} length={1.75} hang={.34} wind={1.1}/></group>)}
  <Lens f={f} gloom={time==='night'?.42:.30} rich={time==='night'?1.12:1.07} lift={time==='night'?1.10:1.02}/></>
}
const WARP=(scene.shots as any[]).find(s=>s.state.warp)?.state.warp
export function Episode({preview,speed=1,bare=false}:any){
 const i=useCurrentFrame(),m=preview?preview[i]:i*speed,f=WARP?WARP[Math.min(WARP.length-1,Math.floor(m))]:m,s=scene.shots.filter(s=>s.start<=f).at(-1)! as any
 const w=words.filter(c=>Number(c[1])<=m).at(-1)
 if(f>=scene.frames)throw Error('Outside compiled scene')
 return <AbsoluteFill style={{background:'#0b1330'}}>
 <style>{'@font-face {font-family:Lato;font-weight:900;src:url("'+staticFile('Lato-Black.ttf')+'")}'}</style>
 <Audio src={staticFile('voice.wav')}/><Audio src={staticFile('foley.wav')} volume={.8}/>
 <ThreeCanvas width={1080} height={1920} shadows gl={{antialias:false,alpha:false,toneMapping:T.NoToneMapping,preserveDrawingBuffer:true}} camera={{fov:46,near:.1,far:400}}>
 <Set s={s} f={f}/>
 </ThreeCanvas>
 {s.state.dark&&f>=s.state.dark&&<div style={{position:'absolute',inset:0,background:'#000'}}/>}
 {w&&!bare&&m<Number(w[2])+4&&<div style={{position:'absolute',top:s.caption,width:'100%',textAlign:'center',fontFamily:'Lato',fontWeight:900,fontSize:79,color:'white',WebkitTextStroke:'14px #120d16',paintOrder:'stroke fill',textShadow:'2px 6px 0 #130e13',transform:'scale('+(1+.07*Math.exp(-.55*(m-Number(w[1]))))+')'}}>{w[0]}</div>}
 </AbsoluteFill>
}
