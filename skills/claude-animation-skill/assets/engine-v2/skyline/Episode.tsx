import React from 'react'
import {AbsoluteFill,Audio,staticFile,useCurrentFrame,delayRender,continueRender} from 'remotion'
import {ThreeCanvas} from '@remotion/three'
import * as T from 'three'
import {useThree} from '@react-three/fiber'
import {lens,staged,over,lidAt,riseAt,screen,PEAK,LID,NEAR_BANK,FAR_BANK,CLEAR,NEEDLE} from './rig.mjs'
import {Figure} from './Cast'
import {City} from './City'
import {Crown} from './Crown'
import {Bank,Terrace,Dome} from './Places'
import {Race} from './Race'
import {Office} from './Office'
import {Airship} from './Airship'
import {Street} from './Street'
import {Birds,Spark,Cork,Paper,Rollers} from './Extras'
import {Sky,Light,FAR,NEAR} from './Sky'
import {Air} from './matter'
import {Lens} from './Lens'
import {Glow,Steam} from './kit'
import scene from './scene.json'
import words from './words.json'
// Sets: air (the whole tower from outside), ledge (beside the eagles), terrace (the rival's roof), dome (inside the crown)
function Place({f,s,hands}:any){const q=s.state,time=s.light,rise=riseAt(s,f),open=lidAt(s,f)??over(q.open,f,rise===null?0:1)
 if(s.set==='dome')return <><color attach="background" args={['#120e1c']}/><Air kind={time==='night'?'night':'dawn'} power={time==='night'?.30:.42} fog={['#5a4a5a',14,60]}/><hemisphereLight args={time==='night'?['#5a6ab8','#4a3040',.5]:['#ffe6c4','#6a4a4a',.75]}/><directionalLight position={[-6,9,5]} intensity={time==='night'?.5:1.5} color={time==='night'?'#8fa8ff':'#ffd9a0'}/><Dome f={f} s={s}/></>
 if(s.set==='terrace'){const o=NEAR_BANK.map(v=>-v);return <><Sky time={time} f={f} seed={q.seed??2.1}/><Light time={time} at={q.stage||[0,2,-9,9]}/><City f={f} time={time} at={o} clear={CLEAR}/><Crown s={s} f={f} pos={o} spire={rise} open={open}/><Terrace f={f} s={s}/>{q.cork&&<Cork q={q.cork} f={f}/>}</>}
 if(s.set==='street')return <><Sky time={time} f={f} seed={q.seed??1.9}/><Light time={time} at={q.stage||[0,2,0,14]}/><Street f={f} s={s}/></>
 if(s.set==='paper')return <><color attach="background" args={['#2a1a14']}/><Air kind="dawn" power={.55}/><hemisphereLight args={['#fff0d8','#7a5a44',.9]}/><directionalLight position={[-2.4,4,1.6]} intensity={2.4} color="#ffe6c0" castShadow shadow-mapSize={[2048,2048]} shadow-bias={-.0008} shadow-camera-left={-2.5} shadow-camera-right={2.5} shadow-camera-top={2.5} shadow-camera-bottom={-2.5}/><Paper f={f} s={s}/></>
 if(s.set==='race')return <><Sky time={time} f={f} seed={q.seed??3.4}/><Light time={time} at={q.stage||[0,2,-2,14]}/><City f={f} time={time} at={[-22,-15,-60]} clear={[[22,60,46]]}/><Race f={f} s={s}/></>
 if(s.set==='office')return <><Sky time={time} f={f} seed={q.seed??1.2}/><Light time={time} at={[0,1.4,0,4.2]}/><City f={f} time={time} at={[0,70,0]} clear={CLEAR}/><Office f={f} s={s} hands={hands}/></>
 return <><Sky time={time} f={f} seed={q.seed??.6}/><Light time={time} at={q.stage||(s.set==='ledge'?[0,3,-14,16]:[0,30,0,62])}/><City f={f} time={time} clear={CLEAR}/>{!q.hide&&<><Crown s={s} f={f} spire={rise} open={open}/><Bank pos={FAR_BANK} f={f} party={q.party}/></>}{q.birds&&<Birds q={q.birds} f={f}/>}{q.spark&&<Spark q={q.spark} f={f}/>}{rise!==null&&s.set!=='dome'&&!q.hide&&<Rollers rise={rise} f={f}/>}{q.airship&&<Airship p={q.airship} f={f-s.start}/>}</>}
// Flash powder: one white burst, then a small cloud. state.pop = [frame, x, y, z]
function Pop({q,f}:any){const t=f-q[0],p=q.slice(1,4),z=q[4]||1;if(t<0||t>40)return null;const k=Math.exp(-t*.38);return <>{k>.02&&<><Glow p={p} w={(1.7*k+.4)*z} c="#fff4d8" o={Math.min(1,k*1.5)}/><Glow p={p} w={(.8*k+.1)*z} c="#ffffff" o={Math.min(1,k*2)}/><pointLight position={p} intensity={16*k} distance={6} color="#fff0d0"/></>}<Steam p={p} f={t+20} n={z>1?0:5} rise={.7} w={.42} life={46} o={.5*Math.max(0,1-t/40)} spread={.06} drift={.1}/></>}
function Set({s,f}){
 const camera=useThree(o=>o.camera) as T.PerspectiveCamera,l=lens(s,f)
 camera.position.set(...(l.eye as [number,number,number]));camera.lookAt(...(l.aim as [number,number,number]));camera.fov=l.fov;camera.near=NEAR;camera.far=FAR;camera.updateProjectionMatrix();camera.updateMatrixWorld()
 camera.userData.focus=l.focus;camera.userData.aperture=l.aperture
 const {list}=staged(s,f,l.eye),cast=s.staging.map((st,i)=>({st,p:list[i]})).sort((a,b)=>a.p.pos[2]-b.p.pos[2])
 return <><Place key={s.set+s.light} f={f} s={s} hands={Object.fromEntries(list.map(p=>[p.id,[p.handWorld(0),p.handWorld(1)]]))}/>{cast.map(({st,p})=><Figure key={st.id} shade={st.role!=='driver'} p={{...p,tick:f}} eye={l.eye} k={st.k} tint={s.light==='night'?'#e9ecff':'#fffaf2'}/>)}{s.state.pop&&<Pop q={s.state.pop} f={f}/>}<Lens f={f} rich={1.27} lift={.95}/></>
}
// A measuring line from William's lid to the tip of the rival's pole
function Rule({s,f}:any){const l=lens(s,f),a=screen([0,LID+.25,0],l),b=screen([FAR_BANK[0],FAR_BANK[1]+PEAK.pole,PEAK.z+FAR_BANK[2]],l),t=Math.min(1,Math.max(0,(f-s.state.rule)/7)),x0=a[0]*1080,y0=a[1]*1920,x1=b[0]*1080,y1=b[1]*1920,e=Math.sign(x1-x0),X=x0+(x1-x0-e*50)*t,p=Math.max(0,f-s.state.rule-7),k=p<=0?0:1-Math.exp(-p*.75)*Math.cos(p*.7)
 return <svg width={1080} height={1920} style={{position:'absolute',inset:0}}><g strokeLinecap="round" fill="none"><path d={`M${x0} ${y0}H${X}`} stroke="#120d16" strokeWidth={17} strokeDasharray="34 26"/><path d={`M${x0} ${y0}H${X}`} stroke="#fff" strokeWidth={8} strokeDasharray="34 26"/></g>
  {k>0&&<g transform={`translate(${x1} ${y1-92}) scale(${k})`} textAnchor="middle" fontFamily="Lato" fontWeight={900} fontSize={92} fill="#ffd24a" stroke="#120d16" strokeWidth={16} paintOrder="stroke fill"><text>+2 ft</text></g>}</svg>}
// state.cutin and state.warp work as in the other packs
const CUTIN=(scene.shots as any[]).find(s=>s.state.cutin)?.state.cutin
const WARP=(scene.shots as any[]).find(s=>s.state.warp)?.state.warp
// Nothing is drawn before the typeface is there, or signs and banners would keep the wrong letters
export function Episode({preview,speed=1,bare=false}:any){
 const [ready,setReady]=React.useState(false),[wait]=React.useState(()=>delayRender('typeface'));React.useEffect(()=>{const t=new FontFace('Lato','url('+staticFile('Lato-Black.ttf')+')',{weight:'900'});t.load().then(()=>{document.fonts.add(t);setReady(true);continueRender(wait)})},[])
 const i=useCurrentFrame(),m=preview?preview[i]:i*speed,n=WARP?WARP[Math.min(WARP.length-1,Math.floor(m))]:m,f=CUTIN?(n<CUTIN[1]?CUTIN[0]+n:n-CUTIN[1]+CUTIN[2]):n,s=scene.shots.filter(s=>s.start<=f).at(-1)! as any
 const w=words.filter(c=>Number(c[1])<=m).at(-1)
 if(f>=scene.frames)throw Error('Outside compiled scene')
 return <AbsoluteFill style={{background:'#171229'}}>
 <style>{'@font-face {font-family:Lato;font-weight:900;src:url("'+staticFile('Lato-Black.ttf')+'")}'}</style>
 <Audio src={staticFile('voice.wav')}/><Audio src={staticFile('foley.wav')} volume={.8}/>
 {ready&&
 <ThreeCanvas width={1080} height={1920} shadows gl={{antialias:false,alpha:false,toneMapping:T.NoToneMapping,preserveDrawingBuffer:true}} camera={{fov:46,near:NEAR,far:FAR}}>
 <Set s={s} f={f}/>
 </ThreeCanvas>}
 {s.state.scope&&<svg width={1080} height={1920} style={{position:'absolute',inset:0}}><defs><mask id="sc"><rect width={1080} height={1920} fill="#fff"/><circle cx={330} cy={860} r={430} fill="#000"/><circle cx={750} cy={860} r={430} fill="#000"/></mask><radialGradient id="sg"><stop offset="78%" stopColor="#000" stopOpacity={0}/><stop offset="100%" stopColor="#000" stopOpacity={.75}/></radialGradient></defs><rect width={1080} height={1920} fill="#0b0810" mask="url(#sc)"/><g stroke="#ffffffb0" strokeWidth={4}><path d="M540 700V1020M380 860H700"/><path d="M440 845V875M490 845V875M590 845V875M640 845V875"/></g></svg>}
 {s.state.white&&f>=s.state.white&&<div style={{position:'absolute',inset:0,background:'#fffdf4',opacity:Math.exp(-(f-s.state.white)*.42)}}/>}
 {s.state.rule!==undefined&&f>=s.state.rule&&<Rule s={s} f={f}/>}
 {w&&!bare&&m<Number(w[2])+4&&<div style={{position:'absolute',top:s.caption,width:'100%',textAlign:'center',fontFamily:'Lato',fontWeight:900,fontSize:79,color:'white',WebkitTextStroke:'14px #120d16',paintOrder:'stroke fill',textShadow:'2px 6px 0 #130e13',transform:'scale('+(1+.07*Math.exp(-.55*(m-Number(w[1]))))+')'}}>{w[0]}</div>}
 </AbsoluteFill>
}
